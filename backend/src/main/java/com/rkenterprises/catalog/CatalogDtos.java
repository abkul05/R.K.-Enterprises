package com.rkenterprises.catalog;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class CatalogDtos {
    private CatalogDtos() {}

    public record CategoryDto(
            Long id,
            String slug,
            String name,
            String description,
            String imageUrl,
            long productCount
    ) {}

    public record VariantDto(
            UUID id,
            String variantSku,
            String size,
            String color,
            int stockQuantity,
            int reservedQuantity,
            int availableQuantity,
            int lowStockThreshold,
            boolean lowStock,
            BigDecimal priceOverride
    ) {
        public static VariantDto from(ProductVariant v) {
            return new VariantDto(
                    v.getId(), v.getVariantSku(), v.getSize(), v.getColor(),
                    v.getStockQuantity(), v.getReservedQuantity(), v.getAvailableQuantity(),
                    v.getLowStockThreshold(), v.isLowStock(), v.getPriceOverride()
            );
        }
    }

    public record FeatureDto(Long id, String label, String value) {
        public static FeatureDto from(ProductFeature f) {
            return new FeatureDto(f.getId(), f.getFeatureLabel(), f.getFeatureValue());
        }
    }

    public record ProductDto(
            UUID id,
            String sku,
            String name,
            String description,
            String categorySlug,
            String categoryName,
            String fabricType,
            Integer gsm,
            String fitOrType,
            String stitchType,
            String careInstructions,
            BigDecimal retailPrice,
            BigDecimal bulkPrice,
            int moq,
            int leadTimeDays,
            String imageUrl,
            String status,
            int totalStock,
            int totalAvailable,
            boolean hasLowStock,
            List<FeatureDto> features,
            List<VariantDto> variants,
            Instant updatedAt
    ) {}

    public record FeatureInput(
            @NotBlank @Size(max = 120) String label,
            @NotBlank @Size(max = 255) String value
    ) {}

    public record VariantInput(
            @NotBlank @Size(max = 100) String variantSku,
            @NotBlank @Size(max = 60) String size,
            @NotBlank @Size(max = 60) String color,
            @Min(0) int stockQuantity,
            @Min(0) int lowStockThreshold,
            @DecimalMin("0.0") BigDecimal priceOverride
    ) {}

    public record ProductUpsertRequest(
            @NotBlank String categorySlug,
            @NotBlank @Size(max = 80) String sku,
            @NotBlank @Size(max = 180) String name,
            String description,
            @Size(max = 140) String fabricType,
            @Min(50) @Max(1000) Integer gsm,
            @Size(max = 120) String fitOrType,
            @Size(max = 140) String stitchType,
            @Size(max = 255) String careInstructions,
            @NotNull @DecimalMin("0.01") BigDecimal retailPrice,
            @NotNull @DecimalMin("0.01") BigDecimal bulkPrice,
            @Min(1) int moq,
            @Min(1) int leadTimeDays,
            @Size(max = 500) String imageUrl,
            String status,
            @Valid List<FeatureInput> features,
            @Valid List<VariantInput> variants
    ) {}

    public record StockAdjustRequest(
            int delta,
            @NotBlank @Size(max = 40) String reason,
            @Size(max = 255) String notes
    ) {}
}
