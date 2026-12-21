package com.rkenterprises.admin;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class AdminDtos {
    private AdminDtos() {}

    public record CategoryStockDto(
            String categorySlug,
            String categoryName,
            long productCount,
            int totalStock,
            int totalAvailable
    ) {}

    public record LowStockItemDto(
            UUID productId,
            String productName,
            UUID variantId,
            String variantSku,
            String size,
            String color,
            int availableQuantity,
            int lowStockThreshold
    ) {}

    public record StockMovementDto(
            UUID id,
            String variantSku,
            String productName,
            int delta,
            String reason,
            String referenceId,
            String notes,
            Instant createdAt
    ) {}

    public record DashboardStatsDto(
            long totalProducts,
            long activeProducts,
            int totalStockUnits,
            int totalAvailableUnits,
            long lowStockVariantCount,
            long totalOrders,
            long pendingProductionOrders,
            long openQuoteRequests,
            BigDecimal confirmedRevenue,
            List<CategoryStockDto> stockByCategory,
            List<LowStockItemDto> lowStockAlerts,
            List<StockMovementDto> recentMovements
    ) {}
}
