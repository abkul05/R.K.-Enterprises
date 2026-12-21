package com.rkenterprises.catalog;

import com.rkenterprises.common.ApiException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class CatalogService {
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final StockMovementRepository stockMovementRepository;

    public CatalogService(CategoryRepository categoryRepository,
                          ProductRepository productRepository,
                          ProductVariantRepository variantRepository,
                          StockMovementRepository stockMovementRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.variantRepository = variantRepository;
        this.stockMovementRepository = stockMovementRepository;
    }

    @Transactional(readOnly = true)
    public List<CatalogDtos.CategoryDto> listCategories() {
        List<Product> activeProducts = productRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(p -> "ACTIVE".equalsIgnoreCase(p.getStatus()))
                .toList();
        return categoryRepository.findAllByOrderByDisplayOrderAsc().stream()
                .map(c -> new CatalogDtos.CategoryDto(
                        c.getId(),
                        c.getSlug(),
                        c.getName(),
                        c.getDescription(),
                        c.getImageUrl(),
                        activeProducts.stream().filter(p -> p.getCategory().getId().equals(c.getId())).count()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CatalogDtos.ProductDto> listProducts(String categorySlug,
                                                     String search,
                                                     String fabric,
                                                     Integer minGsm,
                                                     Integer maxGsm,
                                                     boolean inStockOnly,
                                                     boolean includeAllStatuses) {
        return productRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(p -> includeAllStatuses || "ACTIVE".equalsIgnoreCase(p.getStatus()))
                .filter(p -> isBlank(categorySlug) || "all".equalsIgnoreCase(categorySlug)
                        || p.getCategory().getSlug().equalsIgnoreCase(categorySlug))
                .filter(p -> isBlank(fabric)
                        || (p.getFabricType() != null && p.getFabricType().toLowerCase().contains(fabric.toLowerCase())))
                .filter(p -> minGsm == null || (p.getGsm() != null && p.getGsm() >= minGsm))
                .filter(p -> maxGsm == null || (p.getGsm() != null && p.getGsm() <= maxGsm))
                .filter(p -> matchesSearch(p, search))
                .map(this::toProductDto)
                .filter(dto -> !inStockOnly || dto.totalAvailable() > 0)
                .sorted(Comparator.comparing(CatalogDtos.ProductDto::categorySlug)
                        .thenComparing(CatalogDtos.ProductDto::name))
                .toList();
    }

    @Transactional(readOnly = true)
    public CatalogDtos.ProductDto getProduct(UUID id) {
        Product product = productRepository.findWithCategoryById(id)
                .orElseThrow(() -> ApiException.notFound("Product not found"));
        return toProductDto(product);
    }

    @Transactional
    public CatalogDtos.ProductDto createProduct(CatalogDtos.ProductUpsertRequest req, UUID adminId) {
        if (productRepository.existsBySkuIgnoreCase(req.sku().trim())) {
            throw ApiException.conflict("Product SKU already exists: " + req.sku());
        }
        Category category = categoryRepository.findBySlugIgnoreCase(req.categorySlug().trim())
                .orElseThrow(() -> ApiException.badRequest("Unknown category: " + req.categorySlug()));

        Product p = new Product();
        applyProductFields(p, category, req);

        if (req.features() != null) {
            for (CatalogDtos.FeatureInput fi : req.features()) {
                p.getFeatures().add(new ProductFeature(p, fi.label().trim(), fi.value().trim()));
            }
        }
        if (req.variants() != null) {
            for (CatalogDtos.VariantInput vi : req.variants()) {
                if (variantRepository.existsByVariantSkuIgnoreCase(vi.variantSku().trim())) {
                    throw ApiException.conflict("Variant SKU already exists: " + vi.variantSku());
                }
                ProductVariant v = buildVariant(p, vi);
                p.getVariants().add(v);
            }
        }

        Product saved = productRepository.save(p);
        for (ProductVariant v : saved.getVariants()) {
            if (v.getStockQuantity() > 0) {
                stockMovementRepository.save(new StockMovement(
                        v, v.getStockQuantity(), "PRODUCTION_BATCH", saved.getSku(), "Initial stock on product creation", adminId
                ));
            }
        }
        return toProductDto(saved);
    }

    @Transactional
    public CatalogDtos.ProductDto updateProduct(UUID id, CatalogDtos.ProductUpsertRequest req) {
        Product p = productRepository.findWithCategoryById(id)
                .orElseThrow(() -> ApiException.notFound("Product not found"));
        Category category = categoryRepository.findBySlugIgnoreCase(req.categorySlug().trim())
                .orElseThrow(() -> ApiException.badRequest("Unknown category: " + req.categorySlug()));

        if (!p.getSku().equalsIgnoreCase(req.sku().trim()) && productRepository.existsBySkuIgnoreCase(req.sku().trim())) {
            throw ApiException.conflict("Product SKU already exists: " + req.sku());
        }

        applyProductFields(p, category, req);

        if (req.features() != null) {
            p.getFeatures().clear();
            for (CatalogDtos.FeatureInput fi : req.features()) {
                p.getFeatures().add(new ProductFeature(p, fi.label().trim(), fi.value().trim()));
            }
        }
        return toProductDto(productRepository.save(p));
    }

    @Transactional
    public void deleteProduct(UUID id) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Product not found"));
        p.setStatus("DISCONTINUED");
        productRepository.save(p);
    }

    @Transactional
    public CatalogDtos.VariantDto addVariant(UUID productId, CatalogDtos.VariantInput req, UUID adminId) {
        Product p = productRepository.findById(productId)
                .orElseThrow(() -> ApiException.notFound("Product not found"));
        if (variantRepository.existsByVariantSkuIgnoreCase(req.variantSku().trim())) {
            throw ApiException.conflict("Variant SKU already exists: " + req.variantSku());
        }
        ProductVariant saved = variantRepository.save(buildVariant(p, req));
        if (saved.getStockQuantity() > 0) {
            stockMovementRepository.save(new StockMovement(
                    saved, saved.getStockQuantity(), "PRODUCTION_BATCH", saved.getVariantSku(), "New variant added", adminId
            ));
        }
        return CatalogDtos.VariantDto.from(saved);
    }

    @Transactional
    public CatalogDtos.VariantDto adjustStock(UUID variantId, CatalogDtos.StockAdjustRequest req, UUID adminId) {
        if (req.delta() == 0) {
            throw ApiException.badRequest("Stock adjustment delta cannot be zero");
        }
        ProductVariant variant = variantRepository.findByIdForUpdate(variantId)
                .orElseThrow(() -> ApiException.notFound("Variant not found"));
        int nextStock = variant.getStockQuantity() + req.delta();
        if (nextStock < variant.getReservedQuantity()) {
            throw ApiException.badRequest("Cannot reduce stock below reserved quantity (" + variant.getReservedQuantity() + ")");
        }
        variant.setStockQuantity(nextStock);
        ProductVariant saved = variantRepository.save(variant);
        stockMovementRepository.save(new StockMovement(
                saved, req.delta(), req.reason().trim().toUpperCase(), saved.getVariantSku(), req.notes(), adminId
        ));
        return CatalogDtos.VariantDto.from(saved);
    }

    public CatalogDtos.ProductDto toProductDto(Product p) {
        List<CatalogDtos.VariantDto> variants = p.getVariants().stream()
                .sorted(Comparator.comparing(ProductVariant::getSize).thenComparing(ProductVariant::getColor))
                .map(CatalogDtos.VariantDto::from)
                .toList();
        List<CatalogDtos.FeatureDto> features = p.getFeatures().stream()
                .map(CatalogDtos.FeatureDto::from)
                .toList();
        int totalStock = variants.stream().mapToInt(CatalogDtos.VariantDto::stockQuantity).sum();
        int totalAvailable = variants.stream().mapToInt(CatalogDtos.VariantDto::availableQuantity).sum();
        boolean hasLowStock = variants.stream().anyMatch(CatalogDtos.VariantDto::lowStock);

        return new CatalogDtos.ProductDto(
                p.getId(), p.getSku(), p.getName(), p.getDescription(),
                p.getCategory().getSlug(), p.getCategory().getName(),
                p.getFabricType(), p.getGsm(), p.getFitOrType(), p.getStitchType(),
                p.getCareInstructions(), p.getRetailPrice(), p.getBulkPrice(),
                p.getMoq(), p.getLeadTimeDays(), p.getImageUrl(), p.getStatus(),
                totalStock, totalAvailable, hasLowStock, features, variants, p.getUpdatedAt()
        );
    }

    private void applyProductFields(Product p, Category category, CatalogDtos.ProductUpsertRequest req) {
        p.setCategory(category);
        p.setSku(req.sku().trim().toUpperCase());
        p.setName(req.name().trim());
        p.setDescription(req.description());
        p.setFabricType(req.fabricType());
        p.setGsm(req.gsm());
        p.setFitOrType(req.fitOrType());
        p.setStitchType(req.stitchType());
        p.setCareInstructions(req.careInstructions());
        p.setRetailPrice(req.retailPrice());
        p.setBulkPrice(req.bulkPrice());
        p.setMoq(req.moq());
        p.setLeadTimeDays(req.leadTimeDays());
        p.setImageUrl(isBlank(req.imageUrl()) ? category.getImageUrl() : req.imageUrl().trim());
        p.setStatus(isBlank(req.status()) ? "ACTIVE" : req.status().trim().toUpperCase());
    }

    private ProductVariant buildVariant(Product p, CatalogDtos.VariantInput vi) {
        ProductVariant v = new ProductVariant();
        v.setProduct(p);
        v.setVariantSku(vi.variantSku().trim().toUpperCase());
        v.setSize(vi.size().trim());
        v.setColor(vi.color().trim());
        v.setStockQuantity(vi.stockQuantity());
        v.setReservedQuantity(0);
        v.setLowStockThreshold(vi.lowStockThreshold() > 0 ? vi.lowStockThreshold() : 20);
        v.setPriceOverride(vi.priceOverride());
        return v;
    }

    private boolean matchesSearch(Product p, String search) {
        if (isBlank(search)) return true;
        String q = search.trim().toLowerCase();
        return (p.getName() != null && p.getName().toLowerCase().contains(q))
                || (p.getSku() != null && p.getSku().toLowerCase().contains(q))
                || (p.getDescription() != null && p.getDescription().toLowerCase().contains(q))
                || (p.getFabricType() != null && p.getFabricType().toLowerCase().contains(q))
                || (p.getFitOrType() != null && p.getFitOrType().toLowerCase().contains(q))
                || (p.getStitchType() != null && p.getStitchType().toLowerCase().contains(q));
    }

    private boolean isBlank(String s) {
        return s == null || s.isBlank();
    }
}
