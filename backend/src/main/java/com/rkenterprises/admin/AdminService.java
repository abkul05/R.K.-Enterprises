package com.rkenterprises.admin;

import com.rkenterprises.catalog.*;
import com.rkenterprises.order.CustomQuoteRequestRepository;
import com.rkenterprises.order.Order;
import com.rkenterprises.order.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;

@Service
public class AdminService {
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final StockMovementRepository stockMovementRepository;
    private final OrderRepository orderRepository;
    private final CustomQuoteRequestRepository quoteRepository;

    public AdminService(CategoryRepository categoryRepository,
                        ProductRepository productRepository,
                        StockMovementRepository stockMovementRepository,
                        OrderRepository orderRepository,
                        CustomQuoteRequestRepository quoteRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.stockMovementRepository = stockMovementRepository;
        this.orderRepository = orderRepository;
        this.quoteRepository = quoteRepository;
    }

    @Transactional(readOnly = true)
    public AdminDtos.DashboardStatsDto getDashboardStats() {
        List<Category> categories = categoryRepository.findAllByOrderByDisplayOrderAsc();
        List<Product> products = productRepository.findAllByOrderByCreatedAtDesc();
        List<Order> orders = orderRepository.findAllByOrderByCreatedAtDesc();
        long openQuotes = quoteRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(q -> "OPEN".equalsIgnoreCase(q.getStatus()))
                .count();

        int totalStock = 0;
        int totalAvailable = 0;
        List<AdminDtos.LowStockItemDto> lowStockAlerts = new ArrayList<>();
        Map<String, int[]> catTotals = new HashMap<>(); // [productCount, stock, available]

        for (Product p : products) {
            if (!"ACTIVE".equalsIgnoreCase(p.getStatus())) continue;
            int[] bucket = catTotals.computeIfAbsent(p.getCategory().getSlug(), k -> new int[3]);
            bucket[0] += 1;
            for (ProductVariant v : p.getVariants()) {
                totalStock += v.getStockQuantity();
                totalAvailable += v.getAvailableQuantity();
                bucket[1] += v.getStockQuantity();
                bucket[2] += v.getAvailableQuantity();
                if (v.isLowStock()) {
                    lowStockAlerts.add(new AdminDtos.LowStockItemDto(
                            p.getId(), p.getName(), v.getId(), v.getVariantSku(),
                            v.getSize(), v.getColor(), v.getAvailableQuantity(), v.getLowStockThreshold()
                    ));
                }
            }
        }

        lowStockAlerts.sort(Comparator.comparingInt(AdminDtos.LowStockItemDto::availableQuantity));

        List<AdminDtos.CategoryStockDto> stockByCategory = categories.stream()
                .map(c -> {
                    int[] bucket = catTotals.getOrDefault(c.getSlug(), new int[3]);
                    return new AdminDtos.CategoryStockDto(c.getSlug(), c.getName(), bucket[0], bucket[1], bucket[2]);
                })
                .toList();

        Set<String> revenueStatuses = Set.of("CONFIRMED", "IN_PRODUCTION", "QUALITY_CHECK", "SHIPPED", "DELIVERED");
        BigDecimal confirmedRevenue = orders.stream()
                .filter(o -> revenueStatuses.contains(o.getStatus()))
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long pendingProduction = orders.stream()
                .filter(o -> Set.of("CONFIRMED", "IN_PRODUCTION", "QUALITY_CHECK").contains(o.getStatus()))
                .count();

        List<AdminDtos.StockMovementDto> movements = stockMovementRepository.findTop20ByOrderByCreatedAtDesc().stream()
                .map(m -> new AdminDtos.StockMovementDto(
                        m.getId(), m.getVariant().getVariantSku(), m.getVariant().getProduct().getName(),
                        m.getDelta(), m.getReason(), m.getReferenceId(), m.getNotes(), m.getCreatedAt()
                ))
                .toList();

        long activeCount = products.stream().filter(p -> "ACTIVE".equalsIgnoreCase(p.getStatus())).count();

        return new AdminDtos.DashboardStatsDto(
                products.size(), activeCount, totalStock, totalAvailable,
                lowStockAlerts.size(), orders.size(), pendingProduction, openQuotes,
                confirmedRevenue, stockByCategory, lowStockAlerts, movements
        );
    }
}
