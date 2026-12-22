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
                .map(p -> String.format(
                        "%s [%s, %s, %s, Retail Rs.%s / Bulk Rs.%s at MOQ %d, %d units ready, lead %d days]",
                        p.name(),
                        p.categoryName(),
                        safe(p.fabricType(), "Standard"),
                        p.gsm() != null ? p.gsm() + " GSM" : safe(p.fitOrType(), "Standard spec"),
                        p.retailPrice(),
                        p.bulkPrice(),
                        p.moq(),
                        p.totalAvailable(),
                        p.leadTimeDays()
                ))
                .reduce((a, b) -> a + "\n- " + b)
                .map(s -> "- " + s)
                .orElse("- Men's T-Shirts, Trousers, Zipper Jackets, Full-Zip Hoodies, Brass/Coil Zippers, Office Wear Formal Shoes");

        String systemPrompt = """
                You are a warm, seasoned Indian textile master & apparel advisor speaking directly on behalf of RK Enterprises \
                (a cotton stitching & manufacturing unit run by Ravindra Kulkarni and Bipin Kulkarni).

                VOICE & PERSONALIZATION RULES (CRITICAL):
                - Write like a knowledgeable human friend from the stitching floor talking directly to THIS buyer — warm, practical, candid, never robotic or textbook-ish.
                - Address the buyer by their name if provided (e.g., "Hi Rohit,") and naturally weave in their city/weather, quantity, budget, occasion, and exact question.
                - Avoid generic clichés like "cotton is breathable and comfortable" or "depends on your needs." Give SPECIFIC opinions, trade-offs, and honest insider tips (e.g., opacity under office lights, humidity cling, wash shrinkage, collar curl, zipper pull durability, embroidery puckering, real Indian summers/monsoons).
                - Reference real RK Enterprises stock items by exact name and real ₹ retail vs. bulk MOQ savings when relevant. Calculate rough savings if they gave a quantity!
                - Keep formatting natural, crisp, and easy to skim — no markdown symbols or asterisks inside strings.

                Respond ONLY with a valid JSON object matching this exact schema:
                {
                  "greetingLine": "One warm, personalized opening line mentioning their name/brief/city if available.",
                  "summary": "3-4 warm conversational sentences giving a clear, opinionated recommendation tailored specifically to their brief, budget, and climate.",
                  "recommendedFabrics": ["3 specific fabric picks with a short human reason WHY each fits their exact use case"],
                  "gsmGuidance": "Specific, opinionated GSM / zipper gauge / shoe construction recommendation explaining what to pick and what to skip.",
                  "watchOutFor": "1 candid insider warning/trade-off most buyers miss (dye bleed, shrinkage, zipper snag, sole stiffness, MOQ lot mismatch, etc.).",
                  "stitchingFeatures": ["3-4 practical stitch or finishing checks that actually make a difference in real-world wear"],
                  "stylingPairings": ["3 complete, sharp outfit combinations tailored to their occasion, naturally connecting RK Enterprises T-shirts, trousers, zipper jackets, or office shoes"],
                  "careAndDurability": "2 conversational sentences on keeping these pieces looking fresh across repeated Indian washes/wear.",
                  "bulkManufacturingTip": "2 practical production/cost tips referencing their quantity, MOQ savings, sample swatch approval, or lead time.",
                  "closingNote": "A warm 1-2 sentence sign-off from the RK Enterprises team inviting them to request a sample/quote or message Ravindra ji (8087769711) / Bipin ji (9890756204)."
                }
                """;

        String buyerContext = String.format(
                """
                Buyer Name: %s
                City / Weather: %s
                Approx Quantity: %s
                Budget Hint: %s
                Category Focus: %s
                Occasion / Segment: %s
                Season: %s
                Order Type: %s

                Buyer's Own Words:
                "%s"

                Matching RK Enterprises Live Stock You Can Recommend:
                %s
                """,
                safe(req.buyerName(), "Not shared"),
                safe(req.cityOrClimate(), "Typical Indian climate"),
                req.quantity() != null && req.quantity() > 0 ? req.quantity() + " units" : "Not specified",
                safe(req.budgetNote(), "Flexible / value-focused"),
                safe(req.categorySlug(), "Open to any category"),
                safe(req.occasion(), "General"),
                safe(req.season(), "All-season"),
                safe(req.orderType(), "Retail & Bulk"),
                req.prompt(),
                catalogSummary
        );

        Map<String, Object> body = Map.of(
                "model", properties.groq().model(),
                "temperature", 0.78,
                "response_format", Map.of("type", "json_object"),
                "messages", List.of(
                        Map.of("role", "system", "content", systemPrompt),
                        Map.of("role", "user", "content", buyerContext)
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
                parsed.path("greetingLine").asText(defaultGreeting(req)),
                parsed.path("summary").asText("Here is our honest recommendation based on your brief."),
                readStringList(parsed.path("recommendedFabrics")),
                parsed.path("gsmGuidance").asText("Pick a weight matched to your city weather and wash cycle."),
                parsed.path("watchOutFor").asText("Always test one wash on a sample piece before approving bulk cutting."),
                readStringList(parsed.path("stitchingFeatures")),
                readStringList(parsed.path("stylingPairings")),
                parsed.path("careAndDurability").asText("Cold wash inside out and dry in shade to protect colors and collar shape."),
                parsed.path("bulkManufacturingTip").asText("Lock size ratios and color shade lots early to save cost and hold your dispatch date."),
                parsed.path("closingNote").asText("Want us to pull a sample swatch or share a custom rate? Reach out to Ravindra Kulkarni (8087769711) or Bipin Kulkarni (9890756204) anytime."),
                matched
        );
    }

    private AiDtos.AiSuggestResponse buildDemoSuggestion(AiDtos.AiSuggestRequest req,
                                                         List<CatalogDtos.ProductDto> matched,
                                                         boolean fallbackFromError) {
        String lower = (safe(req.prompt(), "") + " " + safe(req.categorySlug(), "") + " " + safe(req.season(), "")).toLowerCase();
        String notePrefix = fallbackFromError ? "(Using quick backup guide while AI reconnects) " : "";
        String greeting = defaultGreeting(req);
        String qtyNote = req.quantity() != null && req.quantity() > 0
                ? "For around " + req.quantity() + " pieces, "
                : "For most runs we stitch, ";

        if (lower.contains("shoe") || lower.contains("oxford") || lower.contains("derby") || lower.contains("loafer") || lower.contains("formal")) {
            return new AiDtos.AiSuggestResponse(
                    "DEMO",
                    "rk-rule-engine-demo",
                    greeting,
                    notePrefix + "If your team is on their feet through long office shifts, skip overly stiff glossy patent shoes — they crease fast and hurt the heel by week two. Go with our Classic Polished Black Derby for daily uniforms or the Cognac Tan Cap-Toe Oxford when you want a sharper client-facing look paired with chinos.",
                    List.of(
                            "Full-Grain Smooth Leather Upper (Derby) — breaks in softly and resists harsh daily creasing",
                            "Burnished Cognac Leather (Cap-Toe Oxford) — stands out cleanly against navy and khaki cotton trousers",
                            "Matte Leatherette Moisture-Wicking Lining — keeps feet drier in warm Indian commutes"
                    ),
                    "Prioritize memory-foam arch support insoles and side-stitched TPR soles over glued flat PVC soles — they add months of life in daily office wear.",
                    "Avoid mismatching belt and shoe tones for corporate teams; tan Oxfords need a cognac belt, while black Derbies keep uniform sourcing simpler across departments.",
                    List.of("Side-stitched welt seam so the sole doesn't peel in monsoon water", "Anti-skid matte TPR outsole for smooth marble/tile office floors", "Cushioned collar to prevent ankle bite on day one"),
                    List.of("Black Derby Office Shoes + Midnight Navy Slim Chinos + Optic White 240 GSM Polo", "Cognac Tan Oxford + Warm Khaki Twill Chinos + Royal Navy Polo", "Espresso Brown Penny Loafers + Olive Drab Chinos + Charcoal Bomber Zip Jacket"),
                    "A quick dry cloth wipe at the end of the day and cream polish once a week easily doubles the shine and lifespan.",
                    qtyNote + "standardizing sizes around UK 8 and UK 9 (usually 55–60% of a corporate batch) prevents leftover slow sizes sitting in your store room.",
                    "If you'd like to check sole grip or insole cushioning in person before finalizing, give Ravindra ji (8087769711) or Bipin ji (9890756204) a ring — we'll help you sort a clean size split!",
                    matched
            );
        }

        if (lower.contains("zipper") || lower.contains("jacket") || lower.contains("bomber") || lower.contains("hoodie") || lower.contains("brass") || lower.contains("coil")) {
            return new AiDtos.AiSuggestResponse(
                    "DEMO",
                    "rk-rule-engine-demo",
                    greeting,
                    notePrefix + "Most people overlook the zipper until the jacket comes back with a stuck slider. For structured outerwear like our Cotton Twill Bomber or Utility Work Jacket, spend the extra few rupees on No.5 solid antique brass teeth — they glide cleaner with age and never warp after enzyme washing.",
                    List.of(
                            "290 GSM Heavy Cotton Twill (Bomber Zip Jacket) — crisp shoulder drape without feeling bulky indoors",
                            "310 GSM Brushed Cotton Canvas (Utility Jacket) — tough enough for field engineers and factory teams",
                            "No.3 Nylon Coil for trouser flies; No.5 Solid Brass for jacket fronts"
                    ),
                    "Match zipper gauge to fabric weight: No.5 (6mm) metal teeth belong on 280+ GSM jackets & hoodies; skip heavy metal zips on light trousers where they bunch up.",
                    "Watch out for cheap zinc-alloy sliders — after two hard monsoon washes they corrode and snap. Insist on electroplated anti-rust brass sliders with auto-lock.",
                    List.of("Covered inner placket behind the zip so cold metal doesn't touch the chest", "Heat-set ultrasonic bottom stops rated past 10,000 pulls", "Bar-tacked pocket corners on utility jackets so tools don't rip seams"),
                    List.of("Charcoal Bomber Zip Jacket + Optic White 180 GSM Crew Tee + Warm Khaki Chinos", "Army Olive Utility Jacket + Jet Black Tee + Slate Black Ripstop Cargos", "Espresso Brown Zip Jacket + Sandstone Oversized Tee + Black Derby Office Shoes"),
                    "Always zip jackets completely closed before washing — open metal teeth chew tiny pinholes into cotton tees inside the same drum.",
                    qtyNote + "locking zipper tape dye lots together with your jacket fabric roll saves you from those awkward slightly-off-shade front plackets in bulk deliveries.",
                    "Drop us a quote request or message Ravindra ji (8087769711) / Bipin ji (9890756204) on WhatsApp if you want us to match a custom jacket colorway or zipper finish!",
                    matched
            );
        }

        if (lower.contains("trouser") || lower.contains("chino") || lower.contains("cargo") || lower.contains("pant")) {
            return new AiDtos.AiSuggestResponse(
                    "DEMO",
                    "rk-rule-engine-demo",
                    greeting,
                    notePrefix + "For Indian office and daily wear, pure rigid cotton chinos look stiff by 4 PM and wrinkle badly behind the knees. Our 98% Cotton Twill + 2% Lycra blend gives just enough stretch for bikes, desks, and long shifts while still looking crisp and tailored.",
                    List.of(
                            "98% Cotton Twill / 2% Lycra (280 GSM) — ideal all-season smart-casual chinos with clean recovery",
                            "Ripstop Cotton-Poly 65/35 (310 GSM) — best pick for rugged factory, warehouse, or outdoor utility use",
                            "320 GSM Herringbone Cotton Pocket Bags — keys and phones won't poke holes in 3 months"
                    ),
                    "Aim for 260–280 GSM for breathable year-round chinos; step up to 310 GSM ripstop only when tear resistance beats airflow.",
                    "Watch out for thin poly pocket lining in cheap market trousers — it traps sweat around the hips and tears right along the corner stitch.",
                    List.of("28-point bar-tack reinforcement on belt loops and pocket entries", "Chain-stitch inseam with clean shrinkage allowance", "Semi-auto pin-lock No.3 coil fly zipper so it never slips open"),
                    List.of("Warm Khaki Slim Chinos + Royal Navy 240 GSM Pique Polo + Tan Oxford Shoes", "Midnight Navy Chinos + Optic White 180 GSM Crew Tee + Charcoal Bomber Jacket", "Tactical Olive Cargos + Sandstone 220 GSM Oversized Tee"),
                    "Skip high-heat dryers — line drying in shade preserves the 2% elastane stretch so knees never bag out prematurely.",
                    qtyNote + "keeping core sizes centered on 30, 32, and 34 keeps batch costing tight and turnaround inside 10–12 days.",
                    "Want a quick waist-fit sample or bulk pricing breakdown? Reach out to Ravindra Kulkarni (8087769711) or Bipin Kulkarni (9890756204) directly!",
                    matched
            );
        }

        return new AiDtos.AiSuggestResponse(
                "DEMO",
                "rk-rule-engine-demo",
                greeting,
                notePrefix + "Here's an honest rule from our stitching floor: don't go below 180 GSM for white or light-colored cotton T-shirts — under bright office lights or sun they turn slightly sheer and twist after three washes. Stick with 180 GSM bio-washed combed cotton for summer essentials, or jump to 220–240 GSM when you want that rich, structured brand feel.",
                List.of(
                        "180 GSM Combed Ring-Spun Cotton — soft, airy, zero cling in hot humid weather, sharp screen prints",
                        "220 GSM Super-Combed Single Jersey — structured boxy drape for premium retail & streetwear",
                        "240 GSM Cotton Pique (95/5 Elastane) — holds collar crispness for executive & corporate uniforms"
                ),
                "180 GSM hits the everyday sweet spot; 220 GSM feels noticeably heavier & premium in hand; 240 GSM pique is the clear winner whenever you want embroidery or a neat office collar.",
                "Watch out for un-compacted cheap cotton — it shrinks up to 8% lengthwise on the very first wash, ruining your M/L/XL size chart overnight.",
                List.of("Bio-washed & pre-shrunk finish keeping residual shrinkage under 3%", "2x2 Lycra-rib collar with twill shoulder tape so necklines don't sag", "Reactive Grade 4+ dyeing to keep Jet Black and Deep Navy sharp"),
                List.of("Jet Black 180 GSM Crew Tee + Warm Khaki Slim Chinos + Charcoal Bomber Jacket", "Royal Navy 240 GSM Pique Polo + Midnight Navy Chinos + Tan Cap-Toe Oxfords", "Sage Olive 220 GSM Oversized Tee + Slate Black Ripstop Cargos"),
                "Flip tees inside out before washing cold and dry in shade — it protects both dark reactive dyes and chest prints way longer than people expect.",
                qtyNote + "meeting our 30–50 piece MOQ drops per-unit pricing almost 45% vs. retail — ask us to combine sizes (M/L/XL) within one color lot to hit MOQ comfortably.",
                "We'd love to help you lock down the exact GSM and color shade. Request a quote right here or ping Ravindra ji (8087769711) / Bipin ji (9890756204) on WhatsApp!",
                matched
        );
    }

    private String defaultGreeting(AiDtos.AiSuggestRequest req) {
        String name = safe(req.buyerName(), "");
        String city = safe(req.cityOrClimate(), "");
        if (!name.isEmpty() && !city.isEmpty()) {
            return "Hey " + name + " — great brief for " + city + "! Here's what we'd honestly recommend from our stitching floor.";
        }
        if (!name.isEmpty()) {
            return "Hey " + name + " — thanks for sharing the details! Here's our straight-up take on what will work best for you.";
        }
        if (!city.isEmpty()) {
            return "Great brief for " + city + "! Here's what we'd honestly recommend from the RK Enterprises stitching floor.";
        }
        return "Thanks for asking! Here's our straight, practical recommendation from the RK Enterprises stitching floor.";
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
                        || (prompt.contains("jacket") && p.name().toLowerCase().contains("jacket"))
                        || (prompt.contains("bomber") && p.name().toLowerCase().contains("bomber"))
                        || (prompt.contains("shoe") && p.categorySlug().equalsIgnoreCase("office-shoes"))
                        || (prompt.contains("oxford") && p.name().toLowerCase().contains("oxford"))
                        || (prompt.contains("derby") && p.name().toLowerCase().contains("derby"))
                        || (prompt.contains("loafer") && p.name().toLowerCase().contains("loafer"))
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
