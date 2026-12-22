package com.rkenterprises.ai;

import com.rkenterprises.catalog.CatalogDtos;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;

public final class AiDtos {
    private AiDtos() {}

    public record AiStatusResponse(boolean liveConfigured, String mode, String model) {}

    public record AiSuggestRequest(
            @NotBlank @Size(max = 1000) String prompt,
            UUID productId,
            @Size(max = 80) String categorySlug,
            @Size(max = 80) String occasion,
            @Size(max = 80) String season,
            @Size(max = 30) String orderType,
            @Size(max = 100) String buyerName,
            @Size(max = 100) String cityOrClimate,
            Integer quantity,
            @Size(max = 100) String budgetNote
    ) {}

    public record AiSuggestResponse(
            String mode,
            String model,
            String greetingLine,
            String summary,
            List<String> recommendedFabrics,
            String gsmGuidance,
            String watchOutFor,
            List<String> stitchingFeatures,
            List<String> stylingPairings,
            String careAndDurability,
            String bulkManufacturingTip,
            String closingNote,
            List<CatalogDtos.ProductDto> matchedProducts
    ) {}
}
