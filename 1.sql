-- ============================================
-- LAUNCHPAD PRO DATABASE SCHEMA
-- ============================================

-- Create database
CREATE DATABASE IF NOT EXISTS launchpad_pro;
USE launchpad_pro;

-- ============================================
-- 1. USERS TABLE
-- ============================================
CREATE TABLE users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    business_name VARCHAR(255),
    business_type ENUM('individual', 'company', 'partnership') DEFAULT 'individual',
    gst_number VARCHAR(20),
    pan_number VARCHAR(20),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(50),
    pincode VARCHAR(10),
    country VARCHAR(50) DEFAULT 'India',
    profile_picture VARCHAR(500),
    subscription_plan ENUM('free', 'starter', 'professional', 'enterprise') DEFAULT 'free',
    subscription_start_date DATE,
    subscription_end_date DATE,
    credits_remaining INT DEFAULT 10,
    total_products_analyzed INT DEFAULT 0,
    email_verified BOOLEAN DEFAULT FALSE,
    phone_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    last_login DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_email (email),
    INDEX idx_plan (subscription_plan),
    INDEX idx_business (business_name)
);

-- ============================================
-- 2. PRODUCTS TABLE
-- ============================================
CREATE TABLE products (
    product_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    product_description TEXT,
    category_id INT,
    subcategory_id INT,
    sku VARCHAR(100) UNIQUE,
    barcode VARCHAR(100),
    brand VARCHAR(100),
    model_number VARCHAR(100),
    condition ENUM('new', 'refurbished', 'used') DEFAULT 'new',
    
    -- Physical attributes
    material VARCHAR(100),
    color VARCHAR(50),
    weight_grams DECIMAL(10,2),
    length_cm DECIMAL(10,2),
    width_cm DECIMAL(10,2),
    height_cm DECIMAL(10,2),
    
    -- Pricing
    cost_price DECIMAL(10,2),
    mrp DECIMAL(10,2),
    selling_price DECIMAL(10,2),
    gst_percentage DECIMAL(5,2) DEFAULT 18,
    
    -- Images
    main_image VARCHAR(500),
    additional_images JSON, -- Store array of image URLs
    
    -- Features
    key_features JSON, -- Store array of features
    specifications JSON, -- Store key-value pairs
    
    -- Status
    status ENUM('draft', 'analyzed', 'listed', 'archived') DEFAULT 'draft',
    confidence_score DECIMAL(5,2),
    ai_analysis_result JSON, -- Store complete AI analysis
    
    -- Compliance
    compliance_status JSON, -- Store compliance check results
    is_compliant BOOLEAN DEFAULT FALSE,
    
    -- Metadata
    source_image VARCHAR(500),
    processing_time DECIMAL(10,2),
    analyzed_at DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_category (category_id),
    INDEX idx_status (status),
    INDEX idx_name (product_name)
);

-- ============================================
-- 3. CATEGORIES TABLE
-- ============================================
CREATE TABLE categories (
    category_id INT PRIMARY KEY AUTO_INCREMENT,
    category_name VARCHAR(100) NOT NULL,
    category_description TEXT,
    parent_category_id INT,
    marketplace_code VARCHAR(50), -- Amazon, Flipkart category code
    icon VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (parent_category_id) REFERENCES categories(category_id),
    INDEX idx_parent (parent_category_id),
    INDEX idx_name (category_name),
    UNIQUE KEY unique_category_name (category_name)
);

-- ============================================
-- 4. SUBCATEGORIES TABLE
-- ============================================
CREATE TABLE subcategories (
    subcategory_id INT PRIMARY KEY AUTO_INCREMENT,
    category_id INT NOT NULL,
    subcategory_name VARCHAR(100) NOT NULL,
    subcategory_description TEXT,
    marketplace_code VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE CASCADE,
    INDEX idx_category (category_id),
    UNIQUE KEY unique_subcategory (category_id, subcategory_name)
);

-- ============================================
-- 5. MARKETPLACE_LISTINGS TABLE
-- ============================================
CREATE TABLE marketplace_listings (
    listing_id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    user_id INT NOT NULL,
    marketplace ENUM('amazon', 'flipkart', 'meesho', 'shopify', 'etsy', 'other') NOT NULL,
    
    -- Listing details
    listing_title VARCHAR(500) NOT NULL,
    listing_description TEXT,
    bullet_points JSON, -- Array of bullet points
    search_terms JSON, -- Array of keywords
    
    -- Marketplace specific
    marketplace_category VARCHAR(255),
    marketplace_subcategory VARCHAR(255),
    fulfillment_type ENUM('self', 'marketplace') DEFAULT 'self',
    
    -- Pricing
    listed_price DECIMAL(10,2),
    discounted_price DECIMAL(10,2),
    discount_percentage DECIMAL(5,2),
    
    -- Inventory
    quantity_available INT DEFAULT 0,
    low_stock_threshold INT DEFAULT 5,
    
    -- Status
    listing_status ENUM('draft', 'pending', 'active', 'inactive', 'suspended') DEFAULT 'draft',
    marketplace_listing_id VARCHAR(255), -- ID from marketplace
    
    -- Performance
    views_count INT DEFAULT 0,
    clicks_count INT DEFAULT 0,
    orders_count INT DEFAULT 0,
    revenue_generated DECIMAL(15,2) DEFAULT 0,
    
    -- Dates
    listed_date DATETIME,
    last_synced DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_product (product_id),
    INDEX idx_marketplace (marketplace),
    INDEX idx_status (listing_status),
    UNIQUE KEY unique_marketplace_listing (marketplace, marketplace_listing_id)
);

-- ============================================
-- 6. PACKAGING_TEMPLATES TABLE
-- ============================================
CREATE TABLE packaging_templates (
    template_id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    user_id INT NOT NULL,
    
    -- Template details
    template_name VARCHAR(255),
    box_style ENUM('standard', 'mailer', 'gift', 'pizza', 'shoe', 'custom') DEFAULT 'standard',
    material ENUM('cardboard', 'kraft', 'corrugated', 'rigid', 'plastic') DEFAULT 'corrugated',
    
    -- Dimensions
    length_cm DECIMAL(10,2),
    width_cm DECIMAL(10,2),
    height_cm DECIMAL(10,2),
    thickness_mm DECIMAL(5,2),
    
    -- Design
    dieline_svg TEXT, -- Store SVG data
    dieline_pdf VARCHAR(500), -- PDF file path
    preview_3d VARCHAR(500), -- 3D preview image
    
    -- Customization
    brand_logo VARCHAR(500),
    brand_color VARCHAR(20),
    custom_text TEXT,
    
    -- Usage
    is_default BOOLEAN DEFAULT FALSE,
    download_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_product (product_id)
);

-- ============================================
-- 7. COMPLIANCE_RECORDS TABLE
-- ============================================
CREATE TABLE compliance_records (
    compliance_id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    user_id INT NOT NULL,
    
    -- Certificate types
    certificate_type ENUM('bis', 'fssai', 'gst', 'legal_metrology', 'rohs', 'ce', 'other') NOT NULL,
    certificate_number VARCHAR(100),
    certificate_file VARCHAR(500),
    issuing_authority VARCHAR(255),
    issue_date DATE,
    expiry_date DATE,
    
    -- Status
    verification_status ENUM('pending', 'verified', 'rejected', 'expired') DEFAULT 'pending',
    verified_by INT, -- admin user id
    verified_at DATETIME,
    rejection_reason TEXT,
    
    -- Compliance details
    compliance_data JSON, -- Store specific compliance data
    is_mandatory BOOLEAN DEFAULT TRUE,
    notes TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_product (product_id),
    INDEX idx_type (certificate_type),
    INDEX idx_status (verification_status)
);

-- ============================================
-- 8. PRICING_HISTORY TABLE
-- ============================================
CREATE TABLE pricing_history (
    price_id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    user_id INT NOT NULL,
    
    -- Price details
    old_price DECIMAL(10,2),
    new_price DECIMAL(10,2),
    change_type ENUM('increase', 'decrease', 'first_time') NOT NULL,
    change_reason VARCHAR(255),
    
    -- Competitor data
    competitor_prices JSON, -- Store competitor prices at time of change
    market_average DECIMAL(10,2),
    suggested_price DECIMAL(10,2),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_product (product_id),
    INDEX idx_created (created_at)
);

-- ============================================
-- 9. AI_ANALYSIS_LOGS TABLE
-- ============================================
CREATE TABLE ai_analysis_logs (
    log_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    product_id INT,
    analysis_type ENUM('vision', 'listing', 'pricing', 'compliance', 'packaging') NOT NULL,
    
    -- Request/Response
    request_data JSON,
    response_data JSON,
    processing_time_ms INT,
    tokens_used INT,
    cost DECIMAL(10,6),
    
    -- Status
    status ENUM('success', 'failed', 'pending') DEFAULT 'success',
    error_message TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE SET NULL,
    INDEX idx_user (user_id),
    INDEX idx_type (analysis_type),
    INDEX idx_created (created_at)
);

-- ============================================
-- 10. USER_SESSIONS TABLE
-- ============================================
CREATE TABLE user_sessions (
    session_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    device_type ENUM('desktop', 'mobile', 'tablet') DEFAULT 'desktop',
    login_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_activity DATETIME DEFAULT CURRENT_TIMESTAMP,
    expiry_time DATETIME,
    is_active BOOLEAN DEFAULT TRUE,
    
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_token (session_token),
    INDEX idx_active (is_active)
);

-- ============================================
-- 11. PAYMENTS TABLE
-- ============================================
CREATE TABLE payments (
    payment_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    transaction_id VARCHAR(100) UNIQUE NOT NULL,
    order_id VARCHAR(100),
    payment_method ENUM('credit_card', 'debit_card', 'upi', 'netbanking', 'wallet') NOT NULL,
    
    -- Amount
    amount DECIMAL(10,2) NOT NULL,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'INR',
    
    -- Status
    payment_status ENUM('pending', 'success', 'failed', 'refunded') DEFAULT 'pending',
    payment_gateway VARCHAR(50),
    gateway_response JSON,
    
    -- Subscription
    subscription_plan VARCHAR(50),
    subscription_period ENUM('monthly', 'yearly') DEFAULT 'monthly',
    
    payment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    refund_date DATETIME,
    
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_transaction (transaction_id),
    INDEX idx_status (payment_status)
);

-- ============================================
-- 12. NOTIFICATIONS TABLE
-- ============================================
CREATE TABLE notifications (
    notification_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    type ENUM('email', 'sms', 'push', 'in_app') DEFAULT 'in_app',
    category ENUM('system', 'compliance', 'pricing', 'listing', 'payment', 'promotion') NOT NULL,
    
    -- Content
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSON, -- Additional data
    
    -- Status
    is_read BOOLEAN DEFAULT FALSE,
    is_sent BOOLEAN DEFAULT FALSE,
    read_at DATETIME,
    sent_at DATETIME,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_read (is_read),
    INDEX idx_created (created_at)
);

-- ============================================
-- 13. INSERT SAMPLE CATEGORIES
-- ============================================
INSERT INTO categories (category_name, marketplace_code) VALUES
('Electronics', 'electronics'),
('Home & Kitchen', 'home-kitchen'),
('Fashion', 'fashion'),
('Beauty & Personal Care', 'beauty'),
('Toys & Games', 'toys'),
('Sports & Outdoors', 'sports'),
('Automotive', 'automotive'),
('Books', 'books'),
('Grocery', 'grocery'),
('Health & Wellness', 'health');

-- ============================================
-- 14. CREATE VIEWS FOR COMMON QUERIES
-- ============================================

-- View for user dashboard
CREATE VIEW user_dashboard AS
SELECT 
    u.user_id,
    u.full_name,
    u.email,
    u.subscription_plan,
    u.credits_remaining,
    COUNT(DISTINCT p.product_id) as total_products,
    COUNT(DISTINCT ml.listing_id) as active_listings,
    SUM(ml.revenue_generated) as total_revenue,
    MAX(p.created_at) as last_activity
FROM users u
LEFT JOIN products p ON u.user_id = p.user_id
LEFT JOIN marketplace_listings ml ON p.product_id = ml.product_id AND ml.listing_status = 'active'
GROUP BY u.user_id;

-- View for product analytics
CREATE VIEW product_analytics AS
SELECT 
    p.product_id,
    p.product_name,
    p.category_id,
    c.category_name,
    p.status,
    COUNT(DISTINCT ml.listing_id) as marketplace_count,
    AVG(ml.listed_price) as avg_listed_price,
    SUM(ml.views_count) as total_views,
    SUM(ml.orders_count) as total_orders,
    SUM(ml.revenue_generated) as total_revenue,
    MAX(ml.last_synced) as last_synced
FROM products p
LEFT JOIN categories c ON p.category_id = c.category_id
LEFT JOIN marketplace_listings ml ON p.product_id = ml.product_id
GROUP BY p.product_id;

-- ============================================
-- 15. CREATE STORED PROCEDURES
-- ============================================

-- Procedure to update product pricing
DELIMITER //
CREATE PROCEDURE UpdateProductPricing(
    IN p_product_id INT,
    IN p_new_price DECIMAL(10,2),
    IN p_reason VARCHAR(255)
)
BEGIN
    DECLARE v_old_price DECIMAL(10,2);
    DECLARE v_user_id INT;
    
    -- Get old price and user_id
    SELECT selling_price, user_id INTO v_old_price, v_user_id
    FROM products WHERE product_id = p_product_id;
    
    -- Insert into pricing history
    INSERT INTO pricing_history (product_id, user_id, old_price, new_price, change_type, change_reason)
    VALUES (p_product_id, v_user_id, v_old_price, p_new_price, 
            IF(p_new_price > v_old_price, 'increase', 'decrease'), 
            p_reason);
    
    -- Update product price
    UPDATE products SET selling_price = p_new_price WHERE product_id = p_product_id;
END//
DELIMITER ;

-- Procedure to deduct credits
DELIMITER //
CREATE PROCEDURE DeductUserCredits(
    IN p_user_id INT,
    IN p_credits INT
)
BEGIN
    UPDATE users 
    SET credits_remaining = credits_remaining - p_credits
    WHERE user_id = p_user_id AND credits_remaining >= p_credits;
    
    SELECT ROW_COUNT() as credits_deducted;
END//
DELIMITER ;

-- ============================================
-- 16. CREATE TRIGGERS
-- ============================================

-- Trigger to update total products count
DELIMITER //
CREATE TRIGGER after_product_insert
AFTER INSERT ON products
FOR EACH ROW
BEGIN
    UPDATE users 
    SET total_products_analyzed = total_products_analyzed + 1
    WHERE user_id = NEW.user_id;
END//
DELIMITER ;

-- Trigger to check subscription expiry
DELIMITER //
CREATE TRIGGER before_user_update
BEFORE UPDATE ON users
FOR EACH ROW
BEGIN
    IF NEW.subscription_end_date < CURDATE() THEN
        SET NEW.subscription_plan = 'free';
    END IF;
END//
DELIMITER ;

-- ============================================
-- 17. CREATE INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX idx_products_user_status ON products(user_id, status);
CREATE INDEX idx_listings_marketplace_status ON marketplace_listings(marketplace, listing_status);
CREATE INDEX idx_compliance_expiry ON compliance_records(expiry_date);
CREATE INDEX idx_payments_date ON payments(payment_date);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);

-- ============================================
-- 18. CREATE USER FOR APPLICATION
-- ============================================
CREATE USER IF NOT EXISTS 'launchpad_app'@'localhost' IDENTIFIED BY 'SecurePassword123!';
GRANT SELECT, INSERT, UPDATE, DELETE ON launchpad_pro.* TO 'launchpad_app'@'localhost';
FLUSH PRIVILEGES;

-- ============================================
-- 19. SAMPLE QUERIES FOR YOUR APPLICATION
-- ============================================

-- Get user's products with listings
SELECT 
    p.product_id,
    p.product_name,
    p.selling_price,
    p.status,
    COUNT(ml.listing_id) as marketplace_count,
    GROUP_CONCAT(DISTINCT ml.marketplace) as marketplaces
FROM products p
LEFT JOIN marketplace_listings ml ON p.product_id = ml.product_id
WHERE p.user_id = 1
GROUP BY p.product_id;

-- Get compliance status for product
SELECT 
    certificate_type,
    certificate_number,
    verification_status,
    expiry_date,
    DATEDIFF(expiry_date, CURDATE()) as days_until_expiry
FROM compliance_records
WHERE product_id = 1 AND verification_status = 'verified';

-- Get pricing history for product
SELECT 
    old_price,
    new_price,
    change_type,
    change_reason,
    created_at
FROM pricing_history
WHERE product_id = 1
ORDER BY created_at DESC
LIMIT 10;

-- Get AI usage statistics
SELECT 
    analysis_type,
    COUNT(*) as total_calls,
    AVG(processing_time_ms) as avg_processing_time,
    SUM(tokens_used) as total_tokens,
    SUM(cost) as total_cost
FROM ai_analysis_logs
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY analysis_type;

-- Get revenue by month
SELECT 
    DATE_FORMAT(payment_date, '%Y-%m') as month,
    COUNT(*) as transaction_count,
    SUM(total_amount) as revenue
FROM payments
WHERE payment_status = 'success'
GROUP BY DATE_FORMAT(payment_date, '%Y-%m')
ORDER BY month DESC;