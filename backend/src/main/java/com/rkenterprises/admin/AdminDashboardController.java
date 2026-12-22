package com.rkenterprises.admin;

import com.rkenterprises.catalog.CatalogDtos;
import com.rkenterprises.catalog.CatalogService;
import com.rkenterprises.order.OrderDtos;
import com.rkenterprises.order.OrderService;
import com.rkenterprises.security.UserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
public class AdminDashboardController {
    private final AdminService adminService;
    private final CatalogService catalogService;
    private final OrderService orderService;

    public AdminDashboardController(AdminService adminService,
                                    CatalogService catalogService,
                                    OrderService orderService) {
        this.adminService = adminService;
        this.catalogService = catalogService;
        this.orderService = orderService;
    }

    @GetMapping("/dashboard")
    public AdminDtos.DashboardStatsDto dashboard() {
        return adminService.getDashboardStats();
    }

    @GetMapping("/products")
    public List<CatalogDtos.ProductDto> allProducts(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search) {
        return catalogService.listProducts(category, search, null, null, null, false, true);
    }

    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    public CatalogDtos.ProductDto createProduct(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CatalogDtos.ProductUpsertRequest request) {
        return catalogService.createProduct(request, principal.getId());
    }

    @PutMapping("/products/{id}")
    public CatalogDtos.ProductDto updateProduct(
            @PathVariable UUID id,
            @Valid @RequestBody CatalogDtos.ProductUpsertRequest request) {
        return catalogService.updateProduct(id, request);
    }

    @DeleteMapping("/products/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void discontinueProduct(@PathVariable UUID id) {
        catalogService.deleteProduct(id);
    }

    @PostMapping("/products/{id}/variants")
    @ResponseStatus(HttpStatus.CREATED)
    public CatalogDtos.VariantDto addVariant(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CatalogDtos.VariantInput request) {
        return catalogService.addVariant(id, request, principal.getId());
    }

    @PatchMapping("/variants/{variantId}/stock")
    public CatalogDtos.VariantDto adjustStock(
            @PathVariable UUID variantId,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CatalogDtos.StockAdjustRequest request) {
        return catalogService.adjustStock(variantId, request, principal.getId());
    }

    @GetMapping("/orders")
    public List<OrderDtos.OrderDto> allOrders() {
        return orderService.listAllOrders();
    }

    @PatchMapping("/orders/{id}/status")
    public OrderDtos.OrderDto updateOrderStatus(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody OrderDtos.UpdateOrderStatusRequest request) {
        return orderService.updateOrderStatus(id, request.status(), principal.getId());
    }

    @GetMapping("/quotes")
    public List<OrderDtos.QuoteDto> allQuotes() {
        return orderService.listAllQuotes();
    }

    @PatchMapping("/quotes/{id}")
    public OrderDtos.QuoteDto respondQuote(
            @PathVariable UUID id,
            @Valid @RequestBody OrderDtos.QuoteRespondRequest request) {
        return orderService.respondToQuote(id, request);
    }

    @PostMapping(value = "/quotes/{id}/attachment", consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    public OrderDtos.QuoteDto uploadQuoteAttachment(
            @PathVariable UUID id,
            @RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        return orderService.attachFileToQuote(id, file);
    }
}
