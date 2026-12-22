package com.rkenterprises.order;

import com.rkenterprises.catalog.*;
import com.rkenterprises.common.ApiException;
import com.rkenterprises.payment.PaymentRecord;
import com.rkenterprises.payment.PaymentRecordRepository;
import com.rkenterprises.user.Role;
import com.rkenterprises.user.User;
import com.rkenterprises.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.Year;
import java.util.*;

@Service
public class OrderService {
    private static final BigDecimal GST_THRESHOLD = BigDecimal.valueOf(1000);
    private static final BigDecimal GST_RATE_LOW = new BigDecimal("0.05");
    private static final BigDecimal GST_RATE_HIGH = new BigDecimal("0.12");
    private static final Set<String> VALID_ORDER_STATUSES = Set.of(
            "PENDING", "CONFIRMED", "IN_PRODUCTION", "QUALITY_CHECK", "SHIPPED", "DELIVERED", "CANCELLED"
    );
    private static final Set<String> VALID_QUOTE_STATUSES = Set.of("OPEN", "QUOTED", "APPROVED", "REJECTED");

    private final OrderRepository orderRepository;
    private final CustomQuoteRequestRepository quoteRepository;
    private final ProductVariantRepository variantRepository;
    private final ProductRepository productRepository;
    private final StockMovementRepository stockMovementRepository;
    private final PaymentRecordRepository paymentRepository;
    private final UserRepository userRepository;

    public OrderService(OrderRepository orderRepository,
                        CustomQuoteRequestRepository quoteRepository,
                        ProductVariantRepository variantRepository,
                        ProductRepository productRepository,
                        StockMovementRepository stockMovementRepository,
                        PaymentRecordRepository paymentRepository,
                        UserRepository userRepository) {
        this.orderRepository = orderRepository;
        this.quoteRepository = quoteRepository;
        this.variantRepository = variantRepository;
        this.productRepository = productRepository;
        this.stockMovementRepository = stockMovementRepository;
        this.paymentRepository = paymentRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public OrderDtos.OrderDto createOrder(UUID userId, OrderDtos.CreateOrderRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> ApiException.notFound("User not found"));

        // Lock variants in deterministic UUID order to prevent deadlocks
        List<OrderDtos.OrderItemInput> sortedInputs = req.items().stream()
                .sorted(Comparator.comparing(OrderDtos.OrderItemInput::variantId))
                .toList();

        // Merge duplicate variant IDs if sent twice
        Map<UUID, Integer> qtyByVariant = new LinkedHashMap<>();
        for (OrderDtos.OrderItemInput item : sortedInputs) {
            qtyByVariant.merge(item.variantId(), item.quantity(), Integer::sum);
        }

        // First load variants with lock and aggregate quantities per product to check MOQ
        Map<UUID, ProductVariant> lockedVariants = new LinkedHashMap<>();
        Map<UUID, Integer> qtyByProduct = new HashMap<>();
        for (Map.Entry<UUID, Integer> entry : qtyByVariant.entrySet()) {
            ProductVariant variant = variantRepository.findByIdForUpdate(entry.getKey())
                    .orElseThrow(() -> ApiException.notFound("Product variant not found: " + entry.getKey()));
            if (variant.getAvailableQuantity() < entry.getValue()) {
                throw ApiException.conflict(
                        "Insufficient stock for " + variant.getProduct().getName()
                                + " (" + variant.getSize() + " / " + variant.getColor()
                                + "). Available: " + variant.getAvailableQuantity()
                );
            }
            lockedVariants.put(entry.getKey(), variant);
            qtyByProduct.merge(variant.getProduct().getId(), entry.getValue(), Integer::sum);
        }

        Order order = new Order();
        order.setUser(user);
        order.setOrderNumber("RK-" + Year.now().getValue() + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        order.setStatus("PENDING");
        order.setCompanyName(blankToNull(req.companyName()) != null ? req.companyName().trim() : user.getCompanyName());
        order.setGstNumber(blankToNull(req.gstNumber()) != null ? req.gstNumber().trim() : user.getGstNumber());
        order.setShippingAddress(req.shippingAddress().trim());
        order.setNotes(blankToNull(req.notes()));

        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal gstTotal = BigDecimal.ZERO;
        boolean anyBulkApplied = false;

        for (Map.Entry<UUID, Integer> entry : qtyByVariant.entrySet()) {
            ProductVariant variant = lockedVariants.get(entry.getKey());
            Product product = variant.getProduct();
            int qty = entry.getValue();
            int totalProductQty = qtyByProduct.getOrDefault(product.getId(), qty);

            boolean bulkApplied = totalProductQty >= product.getMoq();
            if (bulkApplied) {
                anyBulkApplied = true;
            }

            BigDecimal baseUnitPrice = variant.getPriceOverride() != null ? variant.getPriceOverride() : product.getRetailPrice();
            BigDecimal unitPrice = bulkApplied ? product.getBulkPrice() : baseUnitPrice;
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(qty)).setScale(2, RoundingMode.HALF_UP);
            BigDecimal gstRate = unitPrice.compareTo(GST_THRESHOLD) <= 0 ? GST_RATE_LOW : GST_RATE_HIGH;
            BigDecimal lineGst = lineTotal.multiply(gstRate).setScale(2, RoundingMode.HALF_UP);

            subtotal = subtotal.add(lineTotal);
            gstTotal = gstTotal.add(lineGst);

            // Reserve stock immediately
            variant.setReservedQuantity(variant.getReservedQuantity() + qty);
            variantRepository.save(variant);

            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setProduct(product);
            oi.setVariant(variant);
            oi.setProductName(product.getName());
            oi.setVariantSku(variant.getVariantSku());
            oi.setSize(variant.getSize());
            oi.setColor(variant.getColor());
            oi.setQuantity(qty);
            oi.setUnitPrice(unitPrice);
            oi.setLineTotal(lineTotal);
            oi.setBulkApplied(bulkApplied);
            order.getItems().add(oi);
        }

        order.setOrderType(anyBulkApplied ? "BULK" : "RETAIL");
        order.setSubtotalAmount(subtotal.setScale(2, RoundingMode.HALF_UP));
        order.setGstAmount(gstTotal.setScale(2, RoundingMode.HALF_UP));
        order.setTotalAmount(subtotal.add(gstTotal).setScale(2, RoundingMode.HALF_UP));

        Order saved = orderRepository.save(order);
        return toOrderDto(saved);
    }

    @Transactional(readOnly = true)
    public List<OrderDtos.OrderDto> listMyOrders(UUID userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toOrderDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<OrderDtos.OrderDto> listAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toOrderDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderDtos.OrderDto getOrder(UUID orderId, UUID requesterId, Role requesterRole) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> ApiException.notFound("Order not found"));
        if (requesterRole != Role.ADMIN && !order.getUser().getId().equals(requesterId)) {
            throw ApiException.forbidden("You do not have access to this order");
        }
        return toOrderDto(order);
    }

    @Transactional
    public OrderDtos.OrderDto updateOrderStatus(UUID orderId, String nextStatus, UUID adminId) {
        String normalized = nextStatus.trim().toUpperCase();
        if (!VALID_ORDER_STATUSES.contains(normalized)) {
            throw ApiException.badRequest("Invalid order status: " + nextStatus);
        }
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> ApiException.notFound("Order not found"));

        if ("CANCELLED".equals(normalized) && !"CANCELLED".equals(order.getStatus())) {
            releaseStockForCancelledOrder(order, adminId);
        }
        order.setStatus(normalized);
        return toOrderDto(orderRepository.save(order));
    }

    @Transactional
    public void confirmOrderAndDeductStock(Order order, UUID actorId) {
        if ("CONFIRMED".equals(order.getStatus()) || "IN_PRODUCTION".equals(order.getStatus())
                || "SHIPPED".equals(order.getStatus()) || "DELIVERED".equals(order.getStatus())) {
            return;
        }
        for (OrderItem item : order.getItems()) {
            ProductVariant variant = variantRepository.findByIdForUpdate(item.getVariant().getId())
                    .orElseThrow(() -> ApiException.notFound("Variant not found"));
            int release = Math.min(variant.getReservedQuantity(), item.getQuantity());
            variant.setReservedQuantity(variant.getReservedQuantity() - release);
            variant.setStockQuantity(Math.max(0, variant.getStockQuantity() - item.getQuantity()));
            variantRepository.save(variant);

            stockMovementRepository.save(new StockMovement(
                    variant, -item.getQuantity(), "ORDER", order.getOrderNumber(),
                    "Confirmed order " + order.getOrderNumber(), actorId
            ));
        }
        order.setStatus("CONFIRMED");
        orderRepository.save(order);
    }

    private void releaseStockForCancelledOrder(Order order, UUID adminId) {
        boolean wasPaidOrConfirmed = Set.of("CONFIRMED", "IN_PRODUCTION", "QUALITY_CHECK", "SHIPPED", "DELIVERED")
                .contains(order.getStatus());
        for (OrderItem item : order.getItems()) {
            ProductVariant variant = variantRepository.findByIdForUpdate(item.getVariant().getId())
                    .orElseThrow(() -> ApiException.notFound("Variant not found"));
            if (wasPaidOrConfirmed) {
                variant.setStockQuantity(variant.getStockQuantity() + item.getQuantity());
                stockMovementRepository.save(new StockMovement(
                        variant, item.getQuantity(), "ORDER_CANCELLED", order.getOrderNumber(),
                        "Restocked cancelled order", adminId
                ));
            } else {
                variant.setReservedQuantity(Math.max(0, variant.getReservedQuantity() - item.getQuantity()));
            }
            variantRepository.save(variant);
        }
    }

    @Transactional
    public OrderDtos.QuoteDto createQuote(UUID userId, OrderDtos.CreateQuoteRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> ApiException.notFound("User not found"));
        CustomQuoteRequest q = new CustomQuoteRequest();
        q.setUser(user);
        if (req.productId() != null) {
            Product p = productRepository.findById(req.productId())
                    .orElseThrow(() -> ApiException.notFound("Referenced product not found"));
            q.setProduct(p);
            q.setCategorySlug(p.getCategory().getSlug());
        } else {
            q.setCategorySlug(req.categorySlug());
        }
        q.setTitle(req.title().trim());
        q.setRequestedQty(req.requestedQty());
        q.setTargetFabric(blankToNull(req.targetFabric()));
        q.setCustomSpecs(blankToNull(req.customSpecs()));
        q.setTargetDeliveryDate(blankToNull(req.targetDeliveryDate()));
        q.setStatus("OPEN");
        return toQuoteDto(quoteRepository.save(q));
    }

    @Transactional(readOnly = true)
    public List<OrderDtos.QuoteDto> listMyQuotes(UUID userId) {
        return quoteRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toQuoteDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<OrderDtos.QuoteDto> listAllQuotes() {
        return quoteRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toQuoteDto)
                .toList();
    }

    @Transactional
    public OrderDtos.QuoteDto respondToQuote(UUID quoteId, OrderDtos.QuoteRespondRequest req) {
        String normalized = req.status().trim().toUpperCase();
        if (!VALID_QUOTE_STATUSES.contains(normalized)) {
            throw ApiException.badRequest("Invalid quote status: " + req.status());
        }
        CustomQuoteRequest q = quoteRepository.findById(quoteId)
                .orElseThrow(() -> ApiException.notFound("Quote request not found"));
        q.setStatus(normalized);
        if (req.quotedUnitPrice() != null) {
            q.setQuotedUnitPrice(req.quotedUnitPrice());
        }
        if (req.adminNotes() != null) {
            q.setAdminNotes(req.adminNotes().trim());
        }
        return toQuoteDto(quoteRepository.save(q));
    }

    public OrderDtos.OrderDto toOrderDto(Order o) {
        List<OrderDtos.OrderItemDto> items = o.getItems().stream()
                .map(i -> new OrderDtos.OrderItemDto(
                        i.getId(), i.getProduct().getId(), i.getVariant().getId(),
                        i.getProductName(), i.getVariantSku(), i.getSize(), i.getColor(),
                        i.getQuantity(), i.getUnitPrice(), i.getLineTotal(), i.isBulkApplied()
                ))
                .toList();
        OrderDtos.PaymentSummaryDto paymentSummary = paymentRepository.findByOrderId(o.getId())
                .map(p -> new OrderDtos.PaymentSummaryDto(
                        p.getProvider(), p.getStatus(), p.getRazorpayOrderId(), p.getRazorpayPaymentId()
                ))
                .orElse(null);

        return new OrderDtos.OrderDto(
                o.getId(), o.getOrderNumber(), o.getUser().getName(), o.getUser().getEmail(),
                o.getOrderType(), o.getStatus(), o.getSubtotalAmount(), o.getGstAmount(),
                o.getTotalAmount(), o.getCompanyName(), o.getGstNumber(), o.getShippingAddress(),
                o.getNotes(), items, paymentSummary, o.getCreatedAt(), o.getUpdatedAt()
        );
    }

    private static final Path QUOTE_UPLOAD_DIR = Paths.get("uploads", "quotes");
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
            ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".png", ".jpg", ".jpeg"
    );

    @Transactional
    public OrderDtos.QuoteDto attachFileToQuote(UUID quoteId, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw ApiException.badRequest("Please choose a file to upload");
        }
        String originalName = file.getOriginalFilename() == null ? "quotation.pdf" : Paths.get(file.getOriginalFilename()).getFileName().toString();
        String lower = originalName.toLowerCase();
        boolean allowed = ALLOWED_EXTENSIONS.stream().anyMatch(lower::endsWith);
        if (!allowed) {
            throw ApiException.badRequest("Unsupported file type. Upload PDF, DOC/DOCX, XLS/XLSX, PNG, or JPG.");
        }

        CustomQuoteRequest q = quoteRepository.findById(quoteId)
                .orElseThrow(() -> ApiException.notFound("Quote request not found"));

        try {
            Files.createDirectories(QUOTE_UPLOAD_DIR);
            // Delete previous uploaded file if replacing
            if (q.getAttachmentPath() != null && !q.getAttachmentPath().isBlank()) {
                Files.deleteIfExists(Paths.get(q.getAttachmentPath()));
            }
            String safeName = originalName.replaceAll("[^a-zA-Z0-9._-]", "_");
            Path target = QUOTE_UPLOAD_DIR.resolve(quoteId + "-" + safeName).normalize();
            if (!target.startsWith(QUOTE_UPLOAD_DIR.normalize())) {
                throw ApiException.badRequest("Invalid file path");
            }
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

            q.setAttachmentFilename(originalName);
            q.setAttachmentContentType(file.getContentType() != null ? file.getContentType() : "application/octet-stream");
            q.setAttachmentPath(target.toString());
            if ("OPEN".equalsIgnoreCase(q.getStatus())) {
                q.setStatus("QUOTED");
            }
            return toQuoteDto(quoteRepository.save(q));
        } catch (IOException ex) {
            throw new RuntimeException("Failed to save uploaded quotation file: " + ex.getMessage(), ex);
        }
    }

    @Transactional(readOnly = true)
    public QuoteAttachment loadQuoteAttachment(UUID quoteId, UUID requesterId, Role requesterRole) {
        CustomQuoteRequest q = quoteRepository.findById(quoteId)
                .orElseThrow(() -> ApiException.notFound("Quote request not found"));
        if (requesterRole != Role.ADMIN && !q.getUser().getId().equals(requesterId)) {
            throw ApiException.forbidden("You do not have permission to download this file");
        }
        if (q.getAttachmentPath() == null || q.getAttachmentPath().isBlank()) {
            throw ApiException.notFound("No file has been uploaded for this quotation yet");
        }
        Path path = Paths.get(q.getAttachmentPath());
        if (!Files.exists(path)) {
            throw ApiException.notFound("Uploaded quotation file was not found on server");
        }
        try {
            return new QuoteAttachment(
                    q.getAttachmentFilename() != null ? q.getAttachmentFilename() : "quotation.pdf",
                    q.getAttachmentContentType() != null ? q.getAttachmentContentType() : "application/octet-stream",
                    Files.readAllBytes(path)
            );
        } catch (IOException ex) {
            throw new RuntimeException("Failed to read uploaded quotation file: " + ex.getMessage(), ex);
        }
    }

    public record QuoteAttachment(String filename, String contentType, byte[] bytes) {}

    public OrderDtos.QuoteDto toQuoteDto(CustomQuoteRequest q) {
        boolean hasAttachment = q.getAttachmentPath() != null && !q.getAttachmentPath().isBlank();
        return new OrderDtos.QuoteDto(
                q.getId(), q.getUser().getName(), q.getUser().getEmail(), q.getUser().getCompanyName(),
                q.getProduct() != null ? q.getProduct().getId() : null,
                q.getProduct() != null ? q.getProduct().getName() : null,
                q.getCategorySlug(), q.getTitle(), q.getRequestedQty(), q.getTargetFabric(),
                q.getCustomSpecs(), q.getTargetDeliveryDate(), q.getQuotedUnitPrice(),
                q.getAdminNotes(), q.getAttachmentFilename(), hasAttachment,
                q.getStatus(), q.getCreatedAt(), q.getUpdatedAt()
        );
    }

    private String blankToNull(String s) {
        if (s == null) return null;
        String t = s.trim();
        return t.isEmpty() ? null : t;
    }
}
