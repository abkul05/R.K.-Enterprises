-- Seed Categories
INSERT INTO categories (slug, name, description, image_url, display_order) VALUES
('t-shirts', 'Men''s T-Shirts', 'Combed cotton, oversized streetwear, and pique polo tees engineered with reinforced stitching for retail and bulk programs.', '/images/cat-tshirts.jpg', 1),
('trousers', 'Men''s Trousers', 'Precision-tailored chinos, stretch formal trousers, and heavy-duty ripstop cargos with bar-tack stress reinforcement.', '/images/cat-trousers.jpg', 2),
('zippers', 'Zippers & Zip-Up Wear', 'Full-zip fleece outerwear plus industrial-grade brass metal and nylon coil zippers with auto-lock sliders.', '/images/cat-zippers.jpg', 3);

-- Seed Products: Men's T-Shirts
INSERT INTO products (
    id, category_id, sku, name, description, fabric_type, gsm, fit_or_type, stitch_type,
    care_instructions, retail_price, bulk_price, moq, lead_time_days, image_url, status
) VALUES
(
    '11111111-1111-1111-1111-111111111101',
    (SELECT id FROM categories WHERE slug = 't-shirts'),
    'RK-TS-180C',
    'Classic 180 GSM Combed Cotton Crew Tee',
    'Bio-washed, pre-shrunk men''s crew neck T-shirt tailored for breathable everyday wear and crisp screen printing or embroidery.',
    '100% Combed Ring-Spun Cotton',
    180,
    'Regular Fit',
    'Double-Needle Hem & Shoulder Tape',
    'Machine wash cold inside out. Do not bleach.',
    399.00, 215.00, 50, 5, '/images/cat-tshirts.jpg', 'ACTIVE'
),
(
    '11111111-1111-1111-1111-111111111102',
    (SELECT id FROM categories WHERE slug = 't-shirts'),
    'RK-TS-220O',
    'Heavyweight 220 GSM Oversized Drop-Shoulder Tee',
    'Structured French-terry inspired single jersey tee with high-density 1x1 rib neckband that holds shape wash after wash.',
    '100% Super-Combed Cotton Single Jersey',
    220,
    'Oversized Fit',
    'Reinforced Twin-Needle Coverstitch',
    'Gentle cold wash. Dry in shade.',
    649.00, 345.00, 30, 7, '/images/cat-tshirts.jpg', 'ACTIVE'
),
(
    '11111111-1111-1111-1111-111111111103',
    (SELECT id FROM categories WHERE slug = 't-shirts'),
    'RK-TS-240P',
    'Executive 240 GSM Cotton Pique Polo',
    'Honeycomb pique knit polo with anti-curl collar, dyed-to-match 2-button placket, and clean side-slit vents for uniforms and retail.',
    'Cotton Pique (95% Cotton, 5% Elastane)',
    240,
    'Athletic Slim Fit',
    'Flatlock Side Seams & Box Placket',
    'Machine wash 30C. Warm iron on reverse.',
    799.00, 420.00, 40, 8, '/images/cat-tshirts.jpg', 'ACTIVE'
),

-- Seed Products: Men's Trousers
(
    '22222222-2222-2222-2222-222222222201',
    (SELECT id FROM categories WHERE slug = 'trousers'),
    'RK-TR-CHIN',
    'Enzyme-Washed Cotton Twill Slim Chinos',
    'Soft-hand peach-finished twill trousers built with concealed security pocket, brass fly zipper, and stretch waistband comfort.',
    '98% Cotton Twill, 2% Lycra',
    280,
    'Slim Tapered Fit',
    'Chain-Stitch Inseam & Bar-Tack Pockets',
    'Cold wash with similar colors. Line dry.',
    1399.00, 740.00, 25, 10, '/images/cat-trousers.jpg', 'ACTIVE'
),
(
    '22222222-2222-2222-2222-222222222202',
    (SELECT id FROM categories WHERE slug = 'trousers'),
    'RK-TR-CRGO',
    'Heavy-Duty Ripstop Utility Cargo Trousers',
    'Workwear-ready 6-pocket cargo pants constructed from tear-resistant ripstop weave with triple-stitched outseams.',
    'Ripstop Cotton-Poly Blend (65/35)',
    310,
    'Relaxed Straight Fit',
    'Triple-Needle Outseam & Reinforced Knee',
    'Machine wash warm. Tumble dry low.',
    1649.00, 890.00, 20, 12, '/images/cat-trousers.jpg', 'ACTIVE'
),

-- Seed Products: Zippers & Zip-Up Wear
(
    '33333333-3333-3333-3333-333333333301',
    (SELECT id FROM categories WHERE slug = 'zippers'),
    'RK-ZP-HD320',
    '320 GSM Full-Zip Brushed Fleece Hoodie',
    'Premium men''s zip-up hoodie fitted with No.5 antique brass separating zipper, double-lined hood, and deep kangaroo pockets.',
    '320 GSM Cotton-Poly Brushed Fleece',
    320,
    'Regular Fit (Zip-Up Apparel)',
    '5-Thread Overlock & Covered Neck Seam',
    'Zip closed before washing. Cold wash.',
    1499.00, 810.00, 25, 10, '/images/cat-zippers.jpg', 'ACTIVE'
),
(
    '33333333-3333-3333-3333-333333333302',
    (SELECT id FROM categories WHERE slug = 'zippers'),
    'RK-ZP-M5BR',
    'No.5 Antique Brass Metal Jacket Zippers (Pack of 10)',
    'Corrosion-resistant solid brass teeth zippers with auto-lock puller, built for denim jackets, hoodies, and workwear.',
    'Antique Brass Teeth / Heavy Polyester Tape',
    NULL,
    'Metal Open-End Zipper',
    'Heat-Set Ultrasonic Bottom Stop',
    'Close zipper prior to garment washing.',
    549.00, 310.00, 20, 4, '/images/cat-zippers.jpg', 'ACTIVE'
),
(
    '33333333-3333-3333-3333-333333333303',
    (SELECT id FROM categories WHERE slug = 'zippers'),
    'RK-ZP-C3FL',
    'No.3 Nylon Coil Trouser Fly Zippers (Pack of 25)',
    'Smooth-glide flexible coil zippers engineered specifically for men''s chinos, formal trousers, and concealed pocket closures.',
    'Nylon Spiral Coil / Color-Fast Tape',
    NULL,
    'Coil Closed-End Zipper',
    'Locked Top Stop & Pin-Lock Slider',
    'Suitable for enzyme and stone washes.',
    449.00, 240.00, 30, 3, '/images/cat-zippers.jpg', 'ACTIVE'
);

-- Seed Product Features
INSERT INTO product_features (product_id, feature_label, feature_value) VALUES
('11111111-1111-1111-1111-111111111101', 'Shrinkage Control', 'Bio-washed & pre-shrunk (< 3%)'),
('11111111-1111-1111-1111-111111111101', 'Collar Spec', '2x2 Lycra Rib (anti-sag)'),
('11111111-1111-1111-1111-111111111101', 'Branding Ready', 'DTG, Screen Print & Woven Label'),
('11111111-1111-1111-1111-111111111102', 'Fabric Finish', 'Silicone enzyme soft wash'),
('11111111-1111-1111-1111-111111111102', 'Silhouette', 'Dropped shoulder, boxy drape'),
('11111111-1111-1111-1111-111111111102', 'Neckline', '2.8 cm thick mock-rib band'),
('11111111-1111-1111-1111-111111111103', 'Collar Spec', 'Jacquard anti-curl knitted collar'),
('11111111-1111-1111-1111-111111111103', 'Ventilation', 'Twill-taped side slits'),
('11111111-1111-1111-1111-111111111103', 'Colorfastness', 'Reactive dyed Grade 4+'),
('22222222-2222-2222-2222-222222222201', 'Fly Hardware', 'Auto-lock YKK-grade brass zip'),
('22222222-2222-2222-2222-222222222201', 'Pocketing', '320 GSM herringbone cotton bags'),
('22222222-2222-2222-2222-222222222201', 'Stretch Recovery', '2% elastane 4-season twill'),
('22222222-2222-2222-2222-222222222202', 'Tear Resistance', 'Grid-woven ripstop reinforcement'),
('22222222-2222-2222-2222-222222222202', 'Storage', '6 pockets with gusseted flaps'),
('22222222-2222-2222-2222-222222222202', 'Stress Points', '28 bar-tack reinforcements'),
('33333333-3333-3333-3333-333333333301', 'Zipper Spec', 'No.5 Antique Brass separating zip'),
('33333333-3333-3333-3333-333333333301', 'Lining', 'Anti-pill brushed inner fleece'),
('33333333-3333-3333-3333-333333333301', 'Cuffs', 'High-recovery 2x2 ribbed hem'),
('33333333-3333-3333-3333-333333333302', 'Teeth Gauge', 'No.5 Solid Brass (6 mm)'),
('33333333-3333-3333-3333-333333333302', 'Corrosion Test', 'Anti-rust matte electroplate'),
('33333333-3333-3333-3333-333333333302', 'Cycle Rating', '10,000+ smooth pull cycles'),
('33333333-3333-3333-3333-333333333303', 'Teeth Gauge', 'No.3 Nylon Spiral Coil'),
('33333333-3333-3333-3333-333333333303', 'Slider Type', 'Semi-auto pin-lock brass slider'),
('33333333-3333-3333-3333-333333333303', 'Application', 'Trouser flies & hidden pockets');

-- Seed Product Variants (Realistic manufacturing quantities)
INSERT INTO product_variants (id, product_id, variant_sku, size, color, stock_quantity, reserved_quantity, low_stock_threshold) VALUES
-- 180 GSM Crew Tee
('a1111111-1111-1111-1111-111111111101', '11111111-1111-1111-1111-111111111101', 'RK-TS-180C-M-BLK', 'M', 'Jet Black', 240, 0, 40),
('a1111111-1111-1111-1111-111111111102', '11111111-1111-1111-1111-111111111101', 'RK-TS-180C-L-BLK', 'L', 'Jet Black', 310, 0, 40),
('a1111111-1111-1111-1111-111111111103', '11111111-1111-1111-1111-111111111101', 'RK-TS-180C-XL-WHT', 'XL', 'Optic White', 180, 0, 35),
('a1111111-1111-1111-1111-111111111104', '11111111-1111-1111-1111-111111111101', 'RK-TS-180C-L-NVY', 'L', 'Deep Navy', 22, 0, 35),

-- 220 GSM Oversized Tee
('a1111111-1111-1111-1111-111111111201', '11111111-1111-1111-1111-111111111102', 'RK-TS-220O-M-SAG', 'M', 'Sage Olive', 140, 0, 25),
('a1111111-1111-1111-1111-111111111202', '11111111-1111-1111-1111-111111111102', 'RK-TS-220O-L-CHR', 'L', 'Charcoal', 195, 0, 25),
('a1111111-1111-1111-1111-111111111203', '11111111-1111-1111-1111-111111111102', 'RK-TS-220O-XL-SND', 'XL', 'Sandstone', 110, 0, 25),

-- 240 GSM Polo
('a1111111-1111-1111-1111-111111111301', '11111111-1111-1111-1111-111111111103', 'RK-TS-240P-M-NVY', 'M', 'Royal Navy', 160, 0, 30),
('a1111111-1111-1111-1111-111111111302', '11111111-1111-1111-1111-111111111103', 'RK-TS-240P-L-FOR', 'L', 'Forest Green', 120, 0, 30),
('a1111111-1111-1111-1111-111111111303', '11111111-1111-1111-1111-111111111103', 'RK-TS-240P-XL-BLK', 'XL', 'Jet Black', 18, 0, 30),

-- Cotton Twill Chinos
('a2222222-2222-2222-2222-222222222101', '22222222-2222-2222-2222-222222222201', 'RK-TR-CHIN-30-KHK', '30', 'Warm Khaki', 95, 0, 20),
('a2222222-2222-2222-2222-222222222102', '22222222-2222-2222-2222-222222222201', 'RK-TR-CHIN-32-NVY', '32', 'Midnight Navy', 130, 0, 20),
('a2222222-2222-2222-2222-222222222103', '22222222-2222-2222-2222-222222222201', 'RK-TR-CHIN-34-OLV', '34', 'Olive Drab', 84, 0, 20),
('a2222222-2222-2222-2222-222222222104', '22222222-2222-2222-2222-222222222201', 'RK-TR-CHIN-36-STO', '36', 'Stone Grey', 14, 0, 20),

-- Ripstop Cargo
('a2222222-2222-2222-2222-222222222201', '22222222-2222-2222-2222-222222222202', 'RK-TR-CRGO-32-OLV', '32', 'Tactical Olive', 110, 0, 20),
('a2222222-2222-2222-2222-222222222202', '22222222-2222-2222-2222-222222222202', 'RK-TR-CRGO-34-BLK', '34', 'Slate Black', 125, 0, 20),
('a2222222-2222-2222-2222-222222222203', '22222222-2222-2222-2222-222222222202', 'RK-TR-CRGO-36-KHK', '36', 'Desert Tan', 72, 0, 20),

-- Full-Zip Hoodie
('a3333333-3333-3333-3333-333333333101', '33333333-3333-3333-3333-333333333301', 'RK-ZP-HD320-M-CHR', 'M', 'Charcoal Heather', 88, 0, 20),
('a3333333-3333-3333-3333-333333333102', '33333333-3333-3333-3333-333333333301', 'RK-ZP-HD320-L-BLK', 'L', 'Carbon Black', 116, 0, 20),
('a3333333-3333-3333-3333-333333333103', '33333333-3333-3333-3333-333333333301', 'RK-ZP-HD320-XL-NVY', 'XL', 'Deep Navy', 64, 0, 20),

-- Brass Metal Zippers
('a3333333-3333-3333-3333-333333333201', '33333333-3333-3333-3333-333333333302', 'RK-ZP-M5BR-20IN-BLK', '20 in', 'Black Tape / Brass', 420, 0, 50),
('a3333333-3333-3333-3333-333333333202', '33333333-3333-3333-3333-333333333302', 'RK-ZP-M5BR-24IN-OLV', '24 in', 'Olive Tape / Brass', 310, 0, 50),
('a3333333-3333-3333-3333-333333333203', '33333333-3333-3333-3333-333333333302', 'RK-ZP-M5BR-26IN-NVY', '26 in', 'Navy Tape / Brass', 35, 0, 50),

-- Nylon Coil Zippers
('a3333333-3333-3333-3333-333333333301', '33333333-3333-3333-3333-333333333303', 'RK-ZP-C3FL-7IN-BLK', '7 in', 'Jet Black', 680, 0, 80),
('a3333333-3333-3333-3333-333333333302', '33333333-3333-3333-3333-333333333303', 'RK-ZP-C3FL-8IN-KHK', '8 in', 'Khaki Beige', 490, 0, 80),
('a3333333-3333-3333-3333-333333333303', '33333333-3333-3333-3333-333333333303', 'RK-ZP-C3FL-7IN-NVY', '7 in', 'Navy Blue', 510, 0, 80);
