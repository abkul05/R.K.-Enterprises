package com.rkenterprises.config;

import com.rkenterprises.catalog.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Component
@Profile("local")
@Order(2)
public class LocalSeedData implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(LocalSeedData.class);

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    public LocalSeedData(CategoryRepository categoryRepository, ProductRepository productRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        Category tshirts = ensureCategory("t-shirts", "Men's T-Shirts",
                "Combed cotton, oversized streetwear, and pique polo tees engineered with reinforced stitching for retail and bulk programs.",
                "/images/cat-tshirts.jpg", 1);
        Category trousers = ensureCategory("trousers", "Men's Trousers",
                "Precision-tailored chinos, stretch formal trousers, and heavy-duty ripstop cargos with bar-tack stress reinforcement.",
                "/images/cat-trousers.jpg", 2);
        Category zippers = ensureCategory("zippers", "Zippers & Zipper Jackets",
                "Structured cotton twill bomber & utility zipper jackets, full-zip fleece hoodies, plus solid brass metal and nylon coil zippers.",
                "/images/cat-jackets.jpg", 3);
        Category shoes = ensureCategory("office-shoes", "Office Wear Shoes",
                "Formal men's derby, oxford, and slip-on executive shoes crafted with cushioned insoles and durable stitched soles for corporate & daily wear.",
                "/images/cat-shoes.jpg", 4);

        // T-Shirts
        ensureProduct(tshirts, "RK-TS-180C", "Classic 180 GSM Combed Cotton Crew Tee",
                "Bio-washed, pre-shrunk men's crew neck T-shirt tailored for breathable everyday wear and crisp screen printing or embroidery.",
                "100% Combed Ring-Spun Cotton", 180, "Regular Fit", "Double-Needle Hem & Shoulder Tape",
                "Machine wash cold inside out. Do not bleach.", "399.00", "215.00", 50, 5, "/images/cat-tshirts.jpg",
                List.of(new String[]{"Shrinkage Control", "Bio-washed & pre-shrunk (< 3%)"},
                        new String[]{"Collar Spec", "2x2 Lycra Rib (anti-sag)"},
                        new String[]{"Branding Ready", "DTG, Screen Print & Woven Label"}),
                List.of(new String[]{"RK-TS-180C-M-BLK", "M", "Jet Black", "240", "40"},
                        new String[]{"RK-TS-180C-L-BLK", "L", "Jet Black", "310", "40"},
                        new String[]{"RK-TS-180C-XL-WHT", "XL", "Optic White", "180", "35"},
                        new String[]{"RK-TS-180C-L-NVY", "L", "Deep Navy", "22", "35"}));

        ensureProduct(tshirts, "RK-TS-220O", "Heavyweight 220 GSM Oversized Drop-Shoulder Tee",
                "Structured single jersey tee with high-density 1x1 rib neckband that holds shape wash after wash.",
                "100% Super-Combed Cotton Single Jersey", 220, "Oversized Fit", "Reinforced Twin-Needle Coverstitch",
                "Gentle cold wash. Dry in shade.", "649.00", "345.00", 30, 7, "/images/cat-tshirts.jpg",
                List.of(new String[]{"Fabric Finish", "Silicone enzyme soft wash"},
                        new String[]{"Silhouette", "Dropped shoulder, boxy drape"},
                        new String[]{"Neckline", "2.8 cm thick mock-rib band"}),
                List.of(new String[]{"RK-TS-220O-M-SAG", "M", "Sage Olive", "140", "25"},
                        new String[]{"RK-TS-220O-L-CHR", "L", "Charcoal", "195", "25"},
                        new String[]{"RK-TS-220O-XL-SND", "XL", "Sandstone", "110", "25"}));

        ensureProduct(tshirts, "RK-TS-240P", "Executive 240 GSM Cotton Pique Polo",
                "Honeycomb pique knit polo with anti-curl collar, dyed-to-match 2-button placket, and clean side-slit vents for uniforms and retail.",
                "Cotton Pique (95% Cotton, 5% Elastane)", 240, "Athletic Slim Fit", "Flatlock Side Seams & Box Placket",
                "Machine wash 30C. Warm iron on reverse.", "799.00", "420.00", 40, 8, "/images/cat-tshirts.jpg",
                List.of(new String[]{"Collar Spec", "Jacquard anti-curl knitted collar"},
                        new String[]{"Ventilation", "Twill-taped side slits"},
                        new String[]{"Colorfastness", "Reactive dyed Grade 4+"}),
                List.of(new String[]{"RK-TS-240P-M-NVY", "M", "Royal Navy", "160", "30"},
                        new String[]{"RK-TS-240P-L-FOR", "L", "Forest Green", "120", "30"},
                        new String[]{"RK-TS-240P-XL-BLK", "XL", "Jet Black", "18", "30"}));

        // Trousers
        ensureProduct(trousers, "RK-TR-CHIN", "Enzyme-Washed Cotton Twill Slim Chinos",
                "Soft-hand peach-finished twill trousers built with concealed security pocket, brass fly zipper, and stretch waistband comfort.",
                "98% Cotton Twill, 2% Lycra", 280, "Slim Tapered Fit", "Chain-Stitch Inseam & Bar-Tack Pockets",
                "Cold wash with similar colors. Line dry.", "1399.00", "740.00", 25, 10, "/images/cat-trousers.jpg",
                List.of(new String[]{"Fly Hardware", "Auto-lock YKK-grade brass zip"},
                        new String[]{"Pocketing", "320 GSM herringbone cotton bags"},
                        new String[]{"Stretch Recovery", "2% elastane 4-season twill"}),
                List.of(new String[]{"RK-TR-CHIN-30-KHK", "30", "Warm Khaki", "95", "20"},
                        new String[]{"RK-TR-CHIN-32-NVY", "32", "Midnight Navy", "130", "20"},
                        new String[]{"RK-TR-CHIN-34-OLV", "34", "Olive Drab", "84", "20"},
                        new String[]{"RK-TR-CHIN-36-STO", "36", "Stone Grey", "14", "20"}));

        ensureProduct(trousers, "RK-TR-CRGO", "Heavy-Duty Ripstop Utility Cargo Trousers",
                "Workwear-ready 6-pocket cargo pants constructed from tear-resistant ripstop weave with triple-stitched outseams.",
                "Ripstop Cotton-Poly Blend (65/35)", 310, "Relaxed Straight Fit", "Triple-Needle Outseam & Reinforced Knee",
                "Machine wash warm. Tumble dry low.", "1649.00", "890.00", 20, 12, "/images/cat-trousers.jpg",
                List.of(new String[]{"Tear Resistance", "Grid-woven ripstop reinforcement"},
                        new String[]{"Storage", "6 pockets with gusseted flaps"},
                        new String[]{"Stress Points", "28 bar-tack reinforcements"}),
                List.of(new String[]{"RK-TR-CRGO-32-OLV", "32", "Tactical Olive", "110", "20"},
                        new String[]{"RK-TR-CRGO-34-BLK", "34", "Slate Black", "125", "20"},
                        new String[]{"RK-TR-CRGO-36-KHK", "36", "Desert Tan", "72", "20"}));

        // Zippers & Zipper Jackets
        ensureProduct(zippers, "RK-ZP-BJ290", "Cotton Twill Bomber Zipper Jacket",
                "Tailored men's bomber jacket crafted from heavy enzyme-washed cotton twill with No.5 antique brass separating zipper, ribbed collar, and deep welt pockets.",
                "100% Heavy Cotton Twill", 290, "Bomber Zip Jacket", "Double-Needle Topstitch & Lined Placket",
                "Zip closed before cold wash. Line dry.", "1899.00", "1020.00", 20, 10, "/images/cat-jackets.jpg",
                List.of(new String[]{"Zipper Hardware", "No.5 Antique Brass separating zip"},
                        new String[]{"Inner Lining", "Breathable cotton-poly poplin"},
                        new String[]{"Cuffs & Collar", "High-recovery 2x2 ribbed knit"}),
                List.of(new String[]{"RK-ZP-BJ290-M-CHR", "M", "Charcoal Slate", "74", "15"},
                        new String[]{"RK-ZP-BJ290-L-CHR", "L", "Charcoal Slate", "92", "15"},
                        new String[]{"RK-ZP-BJ290-XL-OLV", "XL", "Olive Twill", "58", "15"}));

        ensureProduct(zippers, "RK-ZP-UJ310", "Utility Workwear Full-Zip Cotton Jacket",
                "Structured collared full-zip work jacket built for corporate field teams and everyday layering, with chest patch pocket and heavy brass zipper.",
                "310 GSM Brushed Cotton Canvas", 310, "Structured Utility Zip Jacket", "Bar-Tack Reinforced Pockets & Flat-Fell Seams",
                "Machine wash cold with similar shades.", "2099.00", "1140.00", 20, 12, "/images/cat-jackets.jpg",
                List.of(new String[]{"Zipper Spec", "Two-way antique brass metal zip"},
                        new String[]{"Pocket Layout", "1 chest + 2 deep waist pockets"},
                        new String[]{"Durability", "Pre-shrunk industrial-grade twill"}),
                List.of(new String[]{"RK-ZP-UJ310-M-OLV", "M", "Army Olive", "65", "15"},
                        new String[]{"RK-ZP-UJ310-L-OLV", "L", "Army Olive", "80", "15"},
                        new String[]{"RK-ZP-UJ310-XL-BRN", "XL", "Espresso Brown", "19", "15"}));

        ensureProduct(zippers, "RK-ZP-HD320", "320 GSM Full-Zip Brushed Fleece Hoodie",
                "Premium men's zip-up hoodie fitted with No.5 antique brass separating zipper, double-lined hood, and deep kangaroo pockets.",
                "320 GSM Cotton-Poly Brushed Fleece", 320, "Regular Fit (Zip-Up Apparel)", "5-Thread Overlock & Covered Neck Seam",
                "Zip closed before washing. Cold wash.", "1499.00", "810.00", 25, 10, "/images/cat-zippers.jpg",
                List.of(new String[]{"Zipper Spec", "No.5 Antique Brass separating zip"},
                        new String[]{"Lining", "Anti-pill brushed inner fleece"},
                        new String[]{"Cuffs", "High-recovery 2x2 ribbed hem"}),
                List.of(new String[]{"RK-ZP-HD320-M-CHR", "M", "Charcoal Heather", "88", "20"},
                        new String[]{"RK-ZP-HD320-L-BLK", "L", "Carbon Black", "116", "20"},
                        new String[]{"RK-ZP-HD320-XL-NVY", "XL", "Deep Navy", "64", "20"}));

        ensureProduct(zippers, "RK-ZP-M5BR", "No.5 Antique Brass Metal Jacket Zippers (Pack of 10)",
                "Corrosion-resistant solid brass teeth zippers with auto-lock puller, built for denim jackets, hoodies, and workwear.",
                "Antique Brass Teeth / Heavy Polyester Tape", null, "Metal Open-End Zipper", "Heat-Set Ultrasonic Bottom Stop",
                "Close zipper prior to garment washing.", "549.00", "310.00", 20, 4, "/images/cat-zippers.jpg",
                List.of(new String[]{"Teeth Gauge", "No.5 Solid Brass (6 mm)"},
                        new String[]{"Corrosion Test", "Anti-rust matte electroplate"},
                        new String[]{"Cycle Rating", "10,000+ smooth pull cycles"}),
                List.of(new String[]{"RK-ZP-M5BR-20IN-BLK", "20 in", "Black Tape / Brass", "420", "50"},
                        new String[]{"RK-ZP-M5BR-24IN-OLV", "24 in", "Olive Tape / Brass", "310", "50"},
                        new String[]{"RK-ZP-M5BR-26IN-NVY", "26 in", "Navy Tape / Brass", "35", "50"}));

        ensureProduct(zippers, "RK-ZP-C3FL", "No.3 Nylon Coil Trouser Fly Zippers (Pack of 25)",
                "Smooth-glide flexible coil zippers engineered specifically for men's chinos, formal trousers, and concealed pocket closures.",
                "Nylon Spiral Coil / Color-Fast Tape", null, "Coil Closed-End Zipper", "Locked Top Stop & Pin-Lock Slider",
                "Suitable for enzyme and stone washes.", "449.00", "240.00", 30, 3, "/images/cat-zippers.jpg",
                List.of(new String[]{"Teeth Gauge", "No.3 Nylon Spiral Coil"},
                        new String[]{"Slider Type", "Semi-auto pin-lock brass slider"},
                        new String[]{"Application", "Trouser flies & hidden pockets"}),
                List.of(new String[]{"RK-ZP-C3FL-7IN-BLK", "7 in", "Jet Black", "680", "80"},
                        new String[]{"RK-ZP-C3FL-8IN-KHK", "8 in", "Khaki Beige", "490", "80"},
                        new String[]{"RK-ZP-C3FL-7IN-NVY", "7 in", "Navy Blue", "510", "80"}));

        // Office Wear Shoes
        ensureProduct(shoes, "RK-SH-DRB1", "Classic Polished Black Derby Office Shoes",
                "All-day corporate formal derby shoes built with breathable padded insole, anti-slip TPR outsole, and clean stitched apron finish.",
                "Full-Grain Smooth Leather Upper", null, "Open-Lace Formal Derby", "Cemented & Side-Stitched Welt",
                "Wipe clean with dry cloth; polish periodically.", "2199.00", "1240.00", 20, 8, "/images/cat-shoes.jpg",
                List.of(new String[]{"Insole", "Memory-foam arch support footbed"},
                        new String[]{"Outsole", "Anti-skid matte TPR rubber sole"},
                        new String[]{"Lining", "Breathable moisture-wicking leatherette"}),
                List.of(new String[]{"RK-SH-DRB1-UK7-BLK", "UK 7", "Classic Black", "48", "10"},
                        new String[]{"RK-SH-DRB1-UK8-BLK", "UK 8", "Classic Black", "64", "12"},
                        new String[]{"RK-SH-DRB1-UK9-BLK", "UK 9", "Classic Black", "56", "12"},
                        new String[]{"RK-SH-DRB1-UK10-BLK", "UK 10", "Classic Black", "12", "10"}));

        ensureProduct(shoes, "RK-SH-OXF2", "Executive Tan Cap-Toe Oxford Formal Shoes",
                "Closed-lace boardroom Oxford shoes in rich cognac tan, tailored to pair seamlessly with navy, khaki, and charcoal cotton chinos or suits.",
                "Burnished Leather Upper", null, "Closed-Lace Cap-Toe Oxford", "Blake-Style Stitched Outsole",
                "Use cedar shoe trees & neutral cream polish.", "2499.00", "1420.00", 15, 10, "/images/cat-shoes.jpg",
                List.of(new String[]{"Toe Profile", "Classic rounded cap-toe"},
                        new String[]{"Heel Stack", "Shock-absorbing 2.5 cm low block heel"},
                        new String[]{"Finish", "Hand-burnished cognac sheen"}),
                List.of(new String[]{"RK-SH-OXF2-UK7-TAN", "UK 7", "Cognac Tan", "36", "8"},
                        new String[]{"RK-SH-OXF2-UK8-TAN", "UK 8", "Cognac Tan", "52", "10"},
                        new String[]{"RK-SH-OXF2-UK9-TAN", "UK 9", "Cognac Tan", "44", "10"}));

        ensureProduct(shoes, "RK-SH-LOF3", "Espresso Brown Slip-On Penny Loafers",
                "Smart-casual office slip-on loafers engineered with flexible soft collar and lightweight sole for effortless desk-to-evening comfort.",
                "Matte Full-Grain Leather Upper", null, "Slip-On Penny Loafer", "Moc-Toe Hand-Seam Stitching",
                "Brush dust off; condition leather monthly.", "2299.00", "1290.00", 20, 8, "/images/cat-shoes.jpg",
                List.of(new String[]{"Entry Style", "Easy slip-on elastic side gusset"},
                        new String[]{"Weight", "Lightweight (~380g per shoe)"},
                        new String[]{"Pairing", "Ideal with chinos & polo uniforms"}),
                List.of(new String[]{"RK-SH-LOF3-UK7-ESP", "UK 7", "Espresso Brown", "40", "10"},
                        new String[]{"RK-SH-LOF3-UK8-ESP", "UK 8", "Espresso Brown", "58", "10"},
                        new String[]{"RK-SH-LOF3-UK9-ESP", "UK 9", "Espresso Brown", "46", "10"}));

        log.info("Ensured local RK Enterprises catalog (4 categories including Zipper Jackets & Office Wear Shoes).");
    }

    private Category ensureCategory(String slug, String name, String desc, String img, int order) {
        return categoryRepository.findBySlugIgnoreCase(slug).map(existing -> {
            existing.setName(name);
            existing.setDescription(desc);
            existing.setImageUrl(img);
            existing.setDisplayOrder(order);
            return categoryRepository.save(existing);
        }).orElseGet(() -> {
            Category c = new Category();
            c.setSlug(slug);
            c.setName(name);
            c.setDescription(desc);
            c.setImageUrl(img);
            c.setDisplayOrder(order);
            return categoryRepository.save(c);
        });
    }

    private void ensureProduct(Category cat, String sku, String name, String desc, String fabric,
                               Integer gsm, String fit, String stitch, String care, String retail, String bulk,
                               int moq, int leadDays, String img, List<String[]> features, List<String[]> variants) {
        if (productRepository.existsBySkuIgnoreCase(sku)) {
            return;
        }
        Product p = new Product();
        p.setCategory(cat);
        p.setSku(sku);
        p.setName(name);
        p.setDescription(desc);
        p.setFabricType(fabric);
        p.setGsm(gsm);
        p.setFitOrType(fit);
        p.setStitchType(stitch);
        p.setCareInstructions(care);
        p.setRetailPrice(new BigDecimal(retail));
        p.setBulkPrice(new BigDecimal(bulk));
        p.setMoq(moq);
        p.setLeadTimeDays(leadDays);
        p.setImageUrl(img);
        p.setStatus("ACTIVE");
        for (String[] f : features) {
            p.getFeatures().add(new ProductFeature(p, f[0], f[1]));
        }
        for (String[] v : variants) {
            ProductVariant pv = new ProductVariant();
            pv.setProduct(p);
            pv.setVariantSku(v[0]);
            pv.setSize(v[1]);
            pv.setColor(v[2]);
            pv.setStockQuantity(Integer.parseInt(v[3]));
            pv.setReservedQuantity(0);
            pv.setLowStockThreshold(Integer.parseInt(v[4]));
            p.getVariants().add(pv);
        }
        productRepository.save(p);
    }
}
