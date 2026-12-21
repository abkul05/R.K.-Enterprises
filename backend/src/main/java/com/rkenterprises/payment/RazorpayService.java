package com.rkenterprises.payment;

import com.razorpay.RazorpayClient;
import com.rkenterprises.common.ApiException;
import com.rkenterprises.config.AppProperties;
import com.rkenterprises.order.Order;
import com.rkenterprises.order.OrderRepository;
import com.rkenterprises.order.OrderService;
import com.rkenterprises.user.Role;
import org.json.JSONObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.UUID;

@Service
public class RazorpayService {
    private static final Logger log = LoggerFactory.getLogger(RazorpayService.class);

    private final AppProperties properties;
    private final OrderRepository orderRepository;
    private final PaymentRecordRepository paymentRepository;
    private final OrderService orderService;

    public RazorpayService(AppProperties properties,
                           OrderRepository orderRepository,
                           PaymentRecordRepository paymentRepository,
                           OrderService orderService) {
        this.properties = properties;
        this.orderRepository = orderRepository;
        this.paymentRepository = paymentRepository;
        this.orderService = orderService;
    }

    public PaymentDtos.PaymentStatusResponse getStatus() {
        boolean live = properties.razorpay().isConfigured();
        return new PaymentDtos.PaymentStatusResponse(live, live ? "LIVE" : "DEMO");
    }

    @Transactional
    public PaymentDtos.CreateRazorpayOrderResponse createPaymentOrder(UUID orderId, UUID userId, Role role) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> ApiException.notFound("Order not found"));
        if (role != Role.ADMIN && !order.getUser().getId().equals(userId)) {
            throw ApiException.forbidden("You do not have access to pay for this order");
        }
        if ("CANCELLED".equals(order.getStatus())) {
            throw ApiException.badRequest("Cannot pay for a cancelled order");
        }

        long amountPaise = order.getTotalAmount().multiply(BigDecimal.valueOf(100)).longValueExact();
        boolean live = properties.razorpay().isConfigured();
        String provider = live ? "RAZORPAY" : "DEMO";
        String razorpayOrderId;
        String keyId;

        if (live) {
            try {
                RazorpayClient client = new RazorpayClient(properties.razorpay().keyId(), properties.razorpay().keySecret());
                JSONObject options = new JSONObject();
                options.put("amount", amountPaise);
                options.put("currency", "INR");
                options.put("receipt", order.getOrderNumber());
                com.razorpay.Order rzpOrder = client.orders.create(options);
                razorpayOrderId = rzpOrder.get("id");
                keyId = properties.razorpay().keyId();
            } catch (Exception ex) {
                log.error("Failed to create Razorpay order for {}", order.getOrderNumber(), ex);
                throw ApiException.badRequest("Could not initialize Razorpay order: " + ex.getMessage());
            }
        } else {
            razorpayOrderId = "demo_order_" + UUID.randomUUID().toString().replace("-", "").substring(0, 14);
            keyId = "demo_key_not_configured";
        }

        PaymentRecord record = paymentRepository.findByOrderId(order.getId()).orElseGet(PaymentRecord::new);
        record.setOrder(order);
        record.setProvider(provider);
        record.setRazorpayOrderId(razorpayOrderId);
        record.setCurrency("INR");
        record.setAmount(order.getTotalAmount());
        record.setStatus("CREATED");
        paymentRepository.save(record);

        return new PaymentDtos.CreateRazorpayOrderResponse(
                order.getId(), order.getOrderNumber(), live ? "LIVE" : "DEMO",
                keyId, razorpayOrderId, amountPaise, order.getTotalAmount(), "INR", "RK Enterprises"
        );
    }

    @Transactional
    public PaymentDtos.VerifyPaymentResponse verifyPayment(PaymentDtos.VerifyPaymentRequest req, UUID userId, Role role) {
        Order order = orderRepository.findById(req.orderId())
                .orElseThrow(() -> ApiException.notFound("Order not found"));
        if (role != Role.ADMIN && !order.getUser().getId().equals(userId)) {
            throw ApiException.forbidden("You do not have access to this order");
        }
        PaymentRecord record = paymentRepository.findByOrderId(order.getId())
                .orElseThrow(() -> ApiException.notFound("Payment session not found for order"));

        if (!record.getRazorpayOrderId().equals(req.razorpayOrderId())) {
            throw ApiException.badRequest("Payment order ID mismatch");
        }

        boolean verified;
        if ("RAZORPAY".equals(record.getProvider())) {
            verified = verifyHmacSha256(
                    req.razorpayOrderId() + "|" + req.razorpayPaymentId(),
                    req.razorpaySignature(),
                    properties.razorpay().keySecret()
            );
        } else {
            verified = req.razorpaySignature().startsWith("DEMO_VERIFIED");
        }

        if (!verified) {
            record.setStatus("FAILED");
            paymentRepository.save(record);
            throw ApiException.badRequest("Payment signature verification failed");
        }

        record.setRazorpayPaymentId(req.razorpayPaymentId());
        record.setRazorpaySignature(req.razorpaySignature());
        record.setStatus("PAID");
        paymentRepository.save(record);

        orderService.confirmOrderAndDeductStock(order, userId);

        return new PaymentDtos.VerifyPaymentResponse(
                order.getId(), order.getOrderNumber(), order.getStatus(),
                record.getStatus(), record.getProvider(), record.getRazorpayPaymentId()
        );
    }

    @Transactional
    public void handleWebhook(String rawPayload, String signatureHeader) {
        String webhookSecret = properties.razorpay().webhookSecret();
        if (webhookSecret == null || webhookSecret.isBlank()) {
            log.info("Ignoring Razorpay webhook: webhook secret not configured");
            return;
        }
        if (signatureHeader == null || !verifyHmacSha256(rawPayload, signatureHeader, webhookSecret)) {
            throw ApiException.badRequest("Invalid Razorpay webhook signature");
        }
        JSONObject payload = new JSONObject(rawPayload);
        String event = payload.optString("event");
        if ("payment.captured".equals(event)) {
            JSONObject entity = payload.getJSONObject("payload").getJSONObject("payment").getJSONObject("entity");
            String rzpOrderId = entity.optString("order_id");
            String rzpPaymentId = entity.optString("id");
            paymentRepository.findByRazorpayOrderId(rzpOrderId).ifPresent(record -> {
                if (!"PAID".equals(record.getStatus())) {
                    record.setRazorpayPaymentId(rzpPaymentId);
                    record.setStatus("PAID");
                    paymentRepository.save(record);
                    orderService.confirmOrderAndDeductStock(record.getOrder(), null);
                }
            });
        }
    }

    public boolean verifyHmacSha256(String data, String expectedSignature, String secret) {
        if (data == null || expectedSignature == null || secret == null || secret.isBlank()) {
            return false;
        }
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] digest = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            String computed = HexFormat.of().formatHex(digest);
            return MessageDigest.isEqual(
                    computed.getBytes(StandardCharsets.UTF_8),
                    expectedSignature.trim().toLowerCase().getBytes(StandardCharsets.UTF_8)
            );
        } catch (Exception ex) {
            return false;
        }
    }
}
