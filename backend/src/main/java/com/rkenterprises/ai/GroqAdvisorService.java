package com.rkenterprises.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.rkenterprises.catalog.CatalogDtos;
import com.rkenterprises.catalog.CatalogService;
import com.rkenterprises.config.AppProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.*;

@Service
public class GroqAdvisorService {
    private static final Logger log = LoggerFactory.getLogger(GroqAdvisorService.class);

    private final AppProperties properties;
    private final CatalogService catalogService;
    private final AiSuggestionLogRepository logRepository;
    private final ObjectMapper objectMapper;
    private final RestClient restClient;

    public GroqAdvisorService(AppProperties properties,
                              CatalogService catalogService,
                              AiSuggestionLogRepository logRepository,
                              ObjectMapper objectMapper) {
        this.properties = properties;
        this.catalogService = catalogService;
        this.logRepository = logRepository;
        this.objectMapper = objectMapper;
        this.restClient = RestClient.create();
    }

    public AiDtos.AiStatusResponse getStatus() {
        boolean live = properties.groq().isConfigured();
        return new AiDtos.AiStatusResponse(
                live,
                live ? "LIVE" : "DEMO",
                live ? properties.groq().model() : "rk-rule-engine-demo"
        );
    }

    public AiDtos.AiSuggestResponse suggest(AiDtos.AiSuggestRequest req, UUID userId) {
        List<CatalogDtos.ProductDto> matched = matchCatalogProducts(req);
        AiDtos.AiSuggestResponse response;

        if (properties.groq().isConfigured()) {
            try {
                response = callGroq(req, matched);
            } catch (Exception ex) {
                log.warn("Groq API call failed, falling back to demo advisor: {}", ex.getMessage());
                response = buildDemoSuggestion(req, matched, true);
            }
        } else {
            response = buildDemoSuggestion(req, matched, false);
        }

        try {
            AiSuggestionLog entry = new AiSuggestionLog();
            entry.setUserId(userId);
            entry.setCategorySlug(req.categorySlug());
            entry.setPrompt(req.prompt());
            entry.setOccasion(req.occasion());
            entry.setSeason(req.season());
            entry.setOrderType(req.orderType());
            entry.setProviderMode(response.mode());
            entry.setResponseJson(objectMapper.writeValueAsString(response));
            logRepository.save(entry);
        } catch (Exception ex) {
            log.warn("Could not persist AI suggestion log: {}", ex.getMessage());
        }

        return response;
    }

    private AiDtos.AiSuggestResponse callGroq(AiDtos.AiSuggestRequest req, List<CatalogDtos.ProductDto> matched) throws Exception {
        String catalogSummary = matched.stream()
                .map(p -> p.name() + " (" + p.categoryName() + ", " + p.fabricType()
                        + (p.gsm() != null ? ", " + p.gsm() + " GSM" : "") + ", MOQ " + p.moq() + ")")
                .reduce((a, b) -> a + "; " + b)
                .orElse("Men's T-Shirts, Trousers, Zipper Jackets, Full-Zip Hoodies, Brass Metal & Nylon Coil Zippers, and Office Wear Formal Shoes");

        String systemPrompt = """
                You are an expert textile engineer, apparel & footwear merchandiser, and men's styling advisor for RK Enterprises, \
                an Indian cotton stitching and manufacturing unit specializing in men's T-shirts, men's trousers, zipper jackets \
                (bomber & utility full-zip), industrial zippers (brass metal and nylon coil), and men's office wear shoes \
                (derby, oxford, and penny loafers).
                Respond ONLY with a valid JSON object matching this exact schema (no markdown fences):
                {
                  "summary": "2-3 crisp sentences directly answering the user.",
                  "recommendedFabrics": ["3 to 4 concise fabric recommendations"],
                  "gsmGuidance": "Specific GSM / zipper gauge guidance.",
                  "stitchingFeatures": ["3 to 4 stitching or hardware QC features"],
                  "stylingPairings": ["3 concrete color/garment pairings referencing T-shirts, trousers, or zippers"],
                  "careAndDurability": "1-2 sentences on wash/care and lifespan.",
                  "bulkManufacturingTip": "1-2 sentences on MOQ, print/embroidery readiness, or trim matching."
                }
                """;

        String userPrompt = String.format(
                "Query: %s\nCategory: %s\nOccasion: %s\nSeason: %s\nOrder Type: %s\nRelevant RK Enterprises Stock: %s",
                req.prompt(),
                safe(req.categorySlug(), "General"),
                safe(req.occasion(), "Any"),
                safe(req.season(), "All-season"),
                safe(req.orderType(), "Retail & Bulk"),
                catalogSummary
        );

        Map<String, Object> body = Map.of(
                "model", properties.groq().model(),
                "temperature", 0.5,
                "response_format", Map.of("type", "json_object"),
                "messages", List.of(
                        Map.of("role", "system", "content", systemPrompt),
                        Map.of("role", "user", "content", userPrompt)
                )
        );

        String raw = restClient.post()
                .uri(properties.groq().apiUrl())
                .header("Authorization", "Bearer " + properties.groq().apiKey())
                .contentType(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .body(String.class);

        JsonNode root = objectMapper.readTree(raw);
        String content = root.path("choices").path(0).path("message").path("content").asText();
        JsonNode parsed = objectMapper.readTree(content);

        return new AiDtos.AiSuggestResponse(
                "LIVE",
                properties.groq().model(),
                parsed.path("summary").asText("Tailored recommendation from RK Enterprises AI Advisor."),
                readStringList(parsed.path("recommendedFabrics")),
                parsed.path("gsmGuidance").asText("Select GSM matched to climate and silhouette."),
                readStringList(parsed.path("stitchingFeatures")),
                readStringList(parsed.path("stylingPairings")),
                parsed.path("careAndDurability").asText("Wash cold inside out and avoid harsh bleaching."),
                parsed.path("bulkManufacturingTip").asText("Confirm pre-production swatch and zipper shade matching before bulk cutting."),
                matched
        );
    }

    private AiDtos.AiSuggestResponse buildDemoSuggestion(AiDtos.AiSuggestRequest req,
                                                         List<CatalogDtos.ProductDto> matched,
                                                         boolean fallbackFromError) {
        String lower = (safe(req.prompt(), "") + " " + safe(req.categorySlug(), "") + " " + safe(req.season(), "")).toLowerCase();
        String notePrefix = fallbackFromError ? "[Demo Fallback] " : "";

        if (lower.contains("zipper") || lower.contains("hoodie") || lower.contains("jacket") || lower.contains("brass") || lower.contains("coil")) {
            return new AiDtos.AiSuggestResponse(
                    "DEMO",
                    "rk-rule-engine-demo",
                    notePrefix + "For outerwear and zip-up garments, pair heavy-duty No.5 antique brass separating zippers with brushed fleece or twill shells. For men's trouser flies, choose flexible No.3 nylon coil zippers with pin-lock sliders for snag-free daily wear.",
                    List.of("320 GSM Cotton-Poly Brushed Fleece (zip hoodies)", "No.5 Solid Antique Brass Metal Teeth / Polyester Tape", "No.3 Color-Fast Nylon Spiral Coil (trouser flies)"),
                    "Use No.5 (6mm) metal teeth for 280+ GSM outerwear and No.3 flexible coil for 220–300 GSM chinos and formal trousers.",
                    List.of("Auto-lock / pin-lock brass sliders prevent accidental slip", "Ultrasonic heat-set bottom stop for 10,000+ pull cycles", "Anti-rust matte electroplate finish for enzyme-wash survival"),
                    List.of("Charcoal full-zip hoodie + Warm Khaki slim chinos + 180 GSM Optic White inner tee", "Olive jacket with antique brass No.5 zip + Slate Black ripstop cargos", "Midnight Navy chinos using dyed-to-match navy No.3 coil fly zip"),
                    "Always close zippers before washing to protect teeth alignment and surrounding knit jersey surfaces.",
                    "Bundle matching zipper tape dye-lots with garment fabric lots at MOQ 20+ packs to eliminate shade variance across bulk runs.",
                    matched
            );
        }

        if (lower.contains("trouser") || lower.contains("chino") || lower.contains("cargo") || lower.contains("pant") || lower.contains("formal")) {
            return new AiDtos.AiSuggestResponse(
                    "DEMO",
                    "rk-rule-engine-demo",
                    notePrefix + "For men's trousers that balance polish with durability, enzyme-washed cotton-lycra twill excels in smart-casual and office settings, while 310 GSM ripstop cotton-poly blends handle workwear and rugged utility builds.",
                    List.of("98% Cotton Twill / 2% Lycra (280 GSM)", "Ripstop Cotton-Poly 65/35 Blend (310 GSM)", "320 GSM Herringbone Cotton Pocket Bags"),
                    "Target 250–280 GSM for breathable year-round chinos and 300–320 GSM for structured utility cargos.",
                    List.of("28-point bar-tack reinforcement at belt loops and pocket corners", "Chain-stitch inseam with triple-needle outseam for cargos", "Auto-lock No.3 coil or brass fly zipper with double hook closure"),
                    List.of("Warm Khaki slim chinos + Royal Navy 240 GSM pique polo", "Tactical Olive cargos + Sandstone 220 GSM oversized drop-shoulder tee", "Midnight Navy trousers + Optic White 180 GSM bio-washed crew tee"),
                    "Cold wash with similar tones and line dry in shade to preserve twill enzyme softness and elastane recovery.",
                    "For B2B batches (25+ units), standardize waist grading across sizes 30–36 and specify pre-shrunk pocket lining to avoid post-wash puckering.",
                    matched
            );
        }

        boolean summer = lower.contains("summer") || lower.contains("hot") || lower.contains("breathable");
        return new AiDtos.AiSuggestResponse(
                "DEMO",
                "rk-rule-engine-demo",
                notePrefix + (summer
                        ? "For hot Indian climates and high-output bulk runs, 180 GSM bio-washed 100% combed ring-spun cotton delivers optimal airflow, softness, and clean print opacity."
                        : "For versatile men's T-shirts with premium structure, pair 180 GSM combed cotton for core essentials, 220 GSM single jersey for oversized streetwear, and 240 GSM cotton pique for executive polos."),
                List.of("100% Combed Ring-Spun Cotton (180 GSM)", "Super-Combed Single Jersey (220 GSM)", "Cotton Pique 95/5 Elastane (240 GSM)"),
                summer
                        ? "Stick to 170–190 GSM breathable jersey for summer programs; reserve 220–240 GSM for structured polos or AC-office uniforms."
                        : "180 GSM for everyday & promotional runs, 220 GSM for retail streetwear drape, and 240 GSM for anti-curl corporate polos.",
                List.of("Bio-washed & pre-shrunk finish (< 3% residual shrinkage)", "2x2 Lycra-rib collar with shoulder-to-shoulder twill tape", "Double-needle coverstitch hems for high wash durability"),
                List.of("Jet Black 180 GSM Crew Tee + Warm Khaki Twill Chinos", "Sage Olive 220 GSM Oversized Tee + Slate Black Ripstop Cargos", "Royal Navy 240 GSM Polo layered under Charcoal 320 GSM Full-Zip Hoodie"),
                "Wash cold inside out and dry in shade; reactive Grade 4+ dyes keep blacks and navies crisp beyond 40 washes.",
                "Lock in screen-print, DTG, or embroidery placements alongside woven neck labels before bulk cutting (MOQ 30–50 pcs unlocks wholesale pricing).",
                matched
        );
    }

    private List<CatalogDtos.ProductDto> matchCatalogProducts(AiDtos.AiSuggestRequest req) {
        List<CatalogDtos.ProductDto> all = catalogService.listProducts(null, null, null, null, null, false, false);
        if (req.productId() != null) {
            return all.stream()
                    .sorted(Comparator.comparing(p -> !p.id().equals(req.productId())))
                    .limit(4)
                    .toList();
        }
        String category = safe(req.categorySlug(), "").toLowerCase();
        String prompt = safe(req.prompt(), "").toLowerCase();

        List<CatalogDtos.ProductDto> filtered = all.stream()
                .filter(p -> (!category.isEmpty() && !"all".equals(category) && p.categorySlug().equalsIgnoreCase(category))
                        || (prompt.contains("polo") && p.name().toLowerCase().contains("polo"))
                        || (prompt.contains("oversized") && p.name().toLowerCase().contains("oversized"))
                        || (prompt.contains("chino") && p.name().toLowerCase().contains("chino"))
                        || (prompt.contains("cargo") && p.name().toLowerCase().contains("cargo"))
                        || (prompt.contains("hoodie") && p.name().toLowerCase().contains("hoodie"))
                        || (prompt.contains("brass") && p.name().toLowerCase().contains("brass"))
                        || (prompt.contains("coil") && p.name().toLowerCase().contains("coil")))
                .limit(4)
                .toList();

        return filtered.isEmpty() ? all.stream().limit(4).toList() : filtered;
    }

    private List<String> readStringList(JsonNode node) {
        if (!node.isArray()) return List.of();
        List<String> list = new ArrayList<>();
        node.forEach(item -> list.add(item.asText()));
        return list;
    }

    private String safe(String value, String fallback) {
        return (value == null || value.isBlank()) ? fallback : value.trim();
    }
}
