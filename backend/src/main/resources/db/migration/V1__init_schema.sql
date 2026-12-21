CREATE TABLE users (
    id UUID PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL,
    company_name VARCHAR(160),
    gst_number VARCHAR(30),
    phone VARCHAR(30),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE categories (
    id BIGSERIAL PRIMARY KEY,
    slug VARCHAR(80) NOT NULL UNIQUE,
    name VARCHAR(120) NOT NULL,
    description TEXT,
    image_url VARCHAR(500),
    display_order INT NOT NULL DEFAULT 0
);

CREATE TABLE products (
    id UUID PRIMARY KEY,
    category_id BIGINT NOT NULL REFERENCES categories(id),
    sku VARCHAR(80) NOT NULL UNIQUE,
    name VARCHAR(180) NOT NULL,
    description TEXT,
    fabric_type VARCHAR(140),
    gsm INT,
    fit_or_type VARCHAR(120),
    stitch_type VARCHAR(140),
    care_instructions VARCHAR(255),
    retail_price NUMERIC(12, 2) NOT NULL,
    bulk_price NUMERIC(12, 2) NOT NULL,
    moq INT NOT NULL DEFAULT 25,
    lead_time_days INT NOT NULL DEFAULT 7,
    image_url VARCHAR(500),
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_status ON products(status);

CREATE TABLE product_variants (
    id UUID PRIMARY KEY,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    variant_sku VARCHAR(100) NOT NULL UNIQUE,
    size VARCHAR(60) NOT NULL,
    color VARCHAR(60) NOT NULL,
    stock_quantity INT NOT NULL DEFAULT 0,
    reserved_quantity INT NOT NULL DEFAULT 0,
    low_stock_threshold INT NOT NULL DEFAULT 20,
    price_override NUMERIC(12, 2)
);

CREATE INDEX idx_variants_product ON product_variants(product_id);

CREATE TABLE product_features (
    id BIGSERIAL PRIMARY KEY,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    feature_label VARCHAR(120) NOT NULL,
    feature_value VARCHAR(255) NOT NULL
);

CREATE INDEX idx_features_product ON product_features(product_id);

CREATE TABLE orders (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id),
    order_number VARCHAR(60) NOT NULL UNIQUE,
    order_type VARCHAR(20) NOT NULL,
    status VARCHAR(30) NOT NULL,
    subtotal_amount NUMERIC(12, 2) NOT NULL,
    gst_amount NUMERIC(12, 2) NOT NULL,
    total_amount NUMERIC(12, 2) NOT NULL,
    company_name VARCHAR(160),
    gst_number VARCHAR(30),
    shipping_address TEXT NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);

CREATE TABLE order_items (
    id UUID PRIMARY KEY,
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    variant_id UUID NOT NULL REFERENCES product_variants(id),
    product_name VARCHAR(180) NOT NULL,
    variant_sku VARCHAR(100) NOT NULL,
    size VARCHAR(60) NOT NULL,
    color VARCHAR(60) NOT NULL,
    quantity INT NOT NULL,
    unit_price NUMERIC(12, 2) NOT NULL,
    line_total NUMERIC(12, 2) NOT NULL,
    bulk_applied BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_order_items_order ON order_items(order_id);

CREATE TABLE payments (
    id UUID PRIMARY KEY,
    order_id UUID NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
    provider VARCHAR(30) NOT NULL,
    razorpay_order_id VARCHAR(120),
    razorpay_payment_id VARCHAR(120),
    razorpay_signature VARCHAR(255),
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    amount NUMERIC(12, 2) NOT NULL,
    status VARCHAR(30) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE quote_requests (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id),
    product_id UUID REFERENCES products(id),
    category_slug VARCHAR(80),
    title VARCHAR(180) NOT NULL,
    requested_qty INT NOT NULL,
    target_fabric VARCHAR(140),
    custom_specs TEXT,
    target_delivery_date VARCHAR(40),
    quoted_unit_price NUMERIC(12, 2),
    admin_notes TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_quotes_user ON quote_requests(user_id);
CREATE INDEX idx_quotes_status ON quote_requests(status);

CREATE TABLE stock_movements (
    id UUID PRIMARY KEY,
    variant_id UUID NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
    delta INT NOT NULL,
    reason VARCHAR(40) NOT NULL,
    reference_id VARCHAR(100),
    notes VARCHAR(255),
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_stock_movements_variant ON stock_movements(variant_id);

CREATE TABLE ai_suggestion_logs (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    category_slug VARCHAR(80),
    prompt TEXT NOT NULL,
    occasion VARCHAR(80),
    season VARCHAR(80),
    order_type VARCHAR(30),
    provider_mode VARCHAR(20) NOT NULL,
    response_json TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
