-- Retail Pro database bootstrap
-- Runs automatically when the PostgreSQL container is created for the first time.

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    item_code VARCHAR(32) UNIQUE NOT NULL,
    product_name VARCHAR(120) NOT NULL,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    tax_category VARCHAR(20) NOT NULL CHECK (tax_category IN ('non_taxable', 'standard', 'high')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invoices (
    id SERIAL PRIMARY KEY,
    invoice_number VARCHAR(24) UNIQUE NOT NULL,
    subtotal NUMERIC(10, 2) NOT NULL,
    tax_total NUMERIC(10, 2) NOT NULL,
    grand_total NUMERIC(10, 2) NOT NULL,
    payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('cash', 'upi', 'card')),
    amount_tendered NUMERIC(10, 2) NOT NULL,
    change_due NUMERIC(10, 2) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invoice_items (
    id SERIAL PRIMARY KEY,
    invoice_id INTEGER NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    item_code VARCHAR(32) NOT NULL,
    product_name VARCHAR(120) NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    tax_category VARCHAR(20) NOT NULL,
    tax_rate NUMERIC(5, 4) NOT NULL,
    tax_amount NUMERIC(10, 2) NOT NULL,
    line_total NUMERIC(10, 2) NOT NULL
);

TRUNCATE TABLE invoice_items, invoices, products RESTART IDENTITY CASCADE;

-- 25 products across three tax categories
-- non_taxable = 0%  |  standard = 12%  |  high = 28%

INSERT INTO products (item_code, product_name, price, tax_category) VALUES
    -- Non-taxable essentials (8)
    ('001', 'Fresh Milk 1L', 58.00, 'non_taxable'),
    ('002', 'Basmati Rice 1kg', 135.00, 'non_taxable'),
    ('003', 'Whole Wheat Bread', 42.00, 'non_taxable'),
    ('004', 'Toor Dal 1kg', 162.00, 'non_taxable'),
    ('005', 'Sugar 1kg', 48.00, 'non_taxable'),
    ('006', 'Iodized Salt 1kg', 22.00, 'non_taxable'),
    ('007', 'Curd Cup 400g', 38.00, 'non_taxable'),
    ('008', 'Banana Pack', 36.00, 'non_taxable'),

    -- Standard taxable snacks and household goods (9)
    ('009', 'Potato Chips 150g', 55.00, 'standard'),
    ('010', 'Biscuit Family Pack', 72.00, 'standard'),
    ('011', 'Dishwash Liquid 750ml', 129.00, 'standard'),
    ('012', 'Laundry Detergent 1kg', 188.00, 'standard'),
    ('013', 'Bath Soap Pack of 4', 96.00, 'standard'),
    ('014', 'Toothpaste 150g', 88.00, 'standard'),
    ('015', 'Floor Cleaner 1L', 154.00, 'standard'),
    ('016', 'Notebook Set of 6', 120.00, 'standard'),
    ('017', 'Storage Container 2L', 199.00, 'standard'),

    -- Highly taxable alcohol and imported products (8)
    ('018', 'Imported Wine 750ml', 1899.00, 'high'),
    ('019', 'Premium Whisky 750ml', 2499.00, 'high'),
    ('020', 'Imported Beer Pack', 699.00, 'high'),
    ('021', 'Gourmet Cheese 200g', 549.00, 'high'),
    ('022', 'Imported Olive Oil 500ml', 899.00, 'high'),
    ('023', 'Luxury Perfume 100ml', 1599.00, 'high'),
    ('024', 'Imported Chocolate Box', 799.00, 'high'),
    ('025', 'Premium Coffee 250g', 649.00, 'high');
