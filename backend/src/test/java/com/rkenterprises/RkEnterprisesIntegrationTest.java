package com.rkenterprises;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.rkenterprises.catalog.Category;
import com.rkenterprises.catalog.CategoryRepository;
import com.rkenterprises.payment.RazorpayService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class RkEnterprisesIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private RazorpayService razorpayService;

    @BeforeEach
    void ensureCategories() {
        if (categoryRepository.findBySlugIgnoreCase("t-shirts").isEmpty()) {
            Category c = new Category();
            c.setSlug("t-shirts");
            c.setName("Men's T-Shirts");
            c.setDisplayOrder(1);
            categoryRepository.save(c);
        }
    }

    @Test
    void fullFlow_adminCreatesProduct_customerOrdersBulkWithDemoPayment_andUsesAiAdvisor() throws Exception {
        // 1. Login as bootstrapped admin
        String adminToken = loginAndGetToken("admin@rkenterprises.in", "Admin@12345");

        // 2. Create a Men's T-Shirt product with MOQ 10
        String productPayload = """
                {
                  "categorySlug": "t-shirts",
                  "sku": "RK-TEST-180",
                  "name": "Test 180 GSM Crew Tee",
                  "description": "Bio-washed test tee",
                  "fabricType": "100% Combed Cotton",
                  "gsm": 180,
                  "fitOrType": "Regular Fit",
                  "stitchType": "Double-Needle",
                  "retailPrice": 400.00,
                  "bulkPrice": 220.00,
                  "moq": 10,
                  "leadTimeDays": 5,
                  "features": [{"label": "Wash", "value": "Bio-washed"}],
                  "variants": [{"variantSku": "RK-TEST-180-L-BLK", "size": "L", "color": "Black", "stockQuantity": 50, "lowStockThreshold": 10}]
                }
                """;

        MvcResult createRes = mockMvc.perform(post("/api/admin/products")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(productPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalAvailable").value(50))
                .andReturn();

        JsonNode created = objectMapper.readTree(createRes.getResponse().getContentAsString());
        String variantId = created.path("variants").path(0).path("id").asText();

        // 3. Register a customer
        String regRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Rohan Traders",
                                  "email": "buyer@rohantraders.in",
                                  "password": "Password@123",
                                  "companyName": "Rohan Traders Pvt Ltd",
                                  "gstNumber": "27ABCDE1234F1Z5"
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String customerToken = objectMapper.readTree(regRes).path("token").asText();

        // 4. Customer places bulk order of 12 units (>= MOQ 10 -> bulk price 220 + 5% GST)
        String orderRes = mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "items", new Object[]{Map.of("variantId", variantId, "quantity", 12)},
                                "shippingAddress", "14 Textile Market, Surat, Gujarat"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.orderType").value("BULK"))
                .andExpect(jsonPath("$.subtotalAmount").value(2640.00))
                .andExpect(jsonPath("$.gstAmount").value(132.00))
                .andExpect(jsonPath("$.totalAmount").value(2772.00))
                .andReturn().getResponse().getContentAsString();
        String orderId = objectMapper.readTree(orderRes).path("id").asText();

        // 5. Create demo Razorpay payment order
        String payOrderRes = mockMvc.perform(post("/api/payments/razorpay/create-order")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("orderId", orderId))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mode").value("DEMO"))
                .andReturn().getResponse().getContentAsString();
        String rzpOrderId = objectMapper.readTree(payOrderRes).path("razorpayOrderId").asText();

        // 6. Verify payment in demo mode -> confirms order & deducts stock to 38
        mockMvc.perform(post("/api/payments/razorpay/verify")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "orderId", orderId,
                                "razorpayOrderId", rzpOrderId,
                                "razorpayPaymentId", "demo_pay_001",
                                "razorpaySignature", "DEMO_VERIFIED_001"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderStatus").value("CONFIRMED"))
                .andExpect(jsonPath("$.paymentStatus").value("PAID"));

        // 7. Verify stock dropped from 50 to 38
        mockMvc.perform(get("/api/catalog/products/" + created.path("id").asText()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalStock").value(38))
                .andExpect(jsonPath("$.totalAvailable").value(38));

        // 8. Verify customer cannot access admin endpoint
        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden());

        // 9. Verify Groq AI Advisor demo fallback returns structured guidance
        mockMvc.perform(post("/api/ai/suggest")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "prompt": "Best summer fabric for bulk men's T-shirts",
                                  "categorySlug": "t-shirts",
                                  "season": "Summer"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mode").value("DEMO"))
                .andExpect(jsonPath("$.recommendedFabrics").isArray())
                .andExpect(jsonPath("$.matchedProducts").isArray());
    }

    @Test
    void razorpayHmacVerification_acceptsValidSignatureAndRejectsTampered() throws Exception {
        String secret = "test_rzp_secret_key";
        String payload = "order_123|pay_456";
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        String validSig = HexFormat.of().formatHex(mac.doFinal(payload.getBytes(StandardCharsets.UTF_8)));

        assertThat(razorpayService.verifyHmacSha256(payload, validSig, secret)).isTrue();
        assertThat(razorpayService.verifyHmacSha256(payload, "tampered_sig", secret)).isFalse();
    }

    @Test
    void quotationPdfFlow_adminQuotes_ownerAndAdminDownloadPdf_otherCustomerBlocked() throws Exception {
        String adminToken = loginAndGetToken("admin@rkenterprises.in", "Admin@12345");

        // Register Owner Customer
        String ownerRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Ravi Textiles",
                                  "email": "ravi@textiles.in",
                                  "password": "Password@123",
                                  "companyName": "Ravi Textiles Pvt Ltd",
                                  "gstNumber": "27AAACR1234A1Z5"
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String ownerToken = objectMapper.readTree(ownerRes).path("token").asText();

        // Register Another Customer
        String otherRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Other Buyer",
                                  "email": "other@buyer.in",
                                  "password": "Password@123"
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String otherToken = objectMapper.readTree(otherRes).path("token").asText();

        // Customer submits quote inquiry
        String quoteRes = mockMvc.perform(post("/api/quotes")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "categorySlug": "t-shirts",
                                  "title": "250 Custom Cotton Polo T-Shirts",
                                  "requestedQty": 250,
                                  "targetFabric": "240 GSM Cotton Pique",
                                  "customSpecs": "Chest embroidery logo, sizes M-XL"
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String quoteId = objectMapper.readTree(quoteRes).path("id").asText();

        // Admin responds with unit rate and notes
        mockMvc.perform(patch("/api/admin/quotes/" + quoteId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "status": "QUOTED",
                                  "quotedUnitPrice": 410.00,
                                  "adminNotes": "Lead time 10 days. 50% advance on confirmation."
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("QUOTED"));

        // Owner downloads valid PDF
        byte[] ownerPdf = mockMvc.perform(get("/api/quotes/" + quoteId + "/pdf")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", MediaType.APPLICATION_PDF_VALUE))
                .andReturn().getResponse().getContentAsByteArray();
        assertThat(new String(ownerPdf, 0, 5, StandardCharsets.US_ASCII)).isEqualTo("%PDF-");

        // Admin downloads valid PDF
        byte[] adminPdf = mockMvc.perform(get("/api/quotes/" + quoteId + "/pdf")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsByteArray();
        assertThat(adminPdf.length).isGreaterThan(1000);

        // Other customer blocked with 403
        mockMvc.perform(get("/api/quotes/" + quoteId + "/pdf")
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isForbidden());

        // Admin uploads their own quotation PDF from device
        org.springframework.mock.web.MockMultipartFile uploadFile =
                new org.springframework.mock.web.MockMultipartFile(
                        "file",
                        "RK-Custom-Quote.pdf",
                        MediaType.APPLICATION_PDF_VALUE,
                        ownerPdf
                );

        mockMvc.perform(multipart("/api/admin/quotes/" + quoteId + "/attachment")
                        .file(uploadFile)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.hasAttachment").value(true))
                .andExpect(jsonPath("$.attachmentFilename").value("RK-Custom-Quote.pdf"));

        // Owner downloads the exact uploaded file
        byte[] downloaded = mockMvc.perform(get("/api/quotes/" + quoteId + "/attachment")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", MediaType.APPLICATION_PDF_VALUE))
                .andReturn().getResponse().getContentAsByteArray();
        assertThat(downloaded).isEqualTo(ownerPdf);

        // Other customer cannot download the uploaded file
        mockMvc.perform(get("/api/quotes/" + quoteId + "/attachment")
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isForbidden());
    }

    private String loginAndGetToken(String email, String password) throws Exception {
        String body = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", email, "password", password))))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(body).path("token").asText();
    }
}
