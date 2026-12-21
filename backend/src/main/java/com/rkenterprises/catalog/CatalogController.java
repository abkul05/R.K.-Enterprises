package com.rkenterprises.catalog;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/catalog")
public class CatalogController {
    private final CatalogService catalogService;

    public CatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping("/categories")
    public List<CatalogDtos.CategoryDto> categories() {
        return catalogService.listCategories();
    }

    @GetMapping("/products")
    public List<CatalogDtos.ProductDto> products(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String fabric,
            @RequestParam(required = false) Integer minGsm,
            @RequestParam(required = false) Integer maxGsm,
            @RequestParam(defaultValue = "false") boolean inStockOnly
    ) {
        return catalogService.listProducts(category, search, fabric, minGsm, maxGsm, inStockOnly, false);
    }

    @GetMapping("/products/{id}")
    public CatalogDtos.ProductDto product(@PathVariable UUID id) {
        return catalogService.getProduct(id);
    }
}
