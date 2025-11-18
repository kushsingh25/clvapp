-- Drop tables if they exist
DROP TABLE IF EXISTS clv_predictions CASCADE;
DROP TABLE IF EXISTS purchases CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS customers CASCADE;

-- Customers table
CREATE TABLE customers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    stock INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Purchases table
CREATE TABLE purchases (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER REFERENCES customers(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id),
    quantity INTEGER DEFAULT 1,
    amount DECIMAL(10, 2) NOT NULL,
    purchase_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- CLV Predictions table
CREATE TABLE clv_predictions (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER REFERENCES customers(id) ON DELETE CASCADE UNIQUE,
    recency DECIMAL(10, 2),
    frequency INTEGER,
    monetary DECIMAL(10, 2),
    rfm_score VARCHAR(10),
    r_score INTEGER,
    f_score INTEGER,
    m_score INTEGER,
    predicted_transactions DECIMAL(10, 2),
    predicted_avg_value DECIMAL(10, 2),
    predicted_clv DECIMAL(10, 2),
    confidence VARCHAR(50),
    is_reliable BOOLEAN DEFAULT FALSE,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better query performance
CREATE INDEX idx_purchases_customer ON purchases(customer_id);
CREATE INDEX idx_purchases_date ON purchases(purchase_date);
CREATE INDEX idx_clv_customer ON clv_predictions(customer_id);

-- Insert sample products
INSERT INTO products (name, description, price, stock) VALUES
('Laptop', 'High-performance laptop', 999.99, 50),
('Smartphone', 'Latest model smartphone', 699.99, 100),
('Headphones', 'Wireless noise-canceling headphones', 199.99, 200),
('Tablet', '10-inch tablet', 399.99, 75),
('Smart Watch', 'Fitness tracking smartwatch', 299.99, 150),
('Camera', 'Digital camera with 4K video', 599.99, 40),
('Gaming Console', 'Next-gen gaming console', 499.99, 60),
('Monitor', '27-inch 4K monitor', 449.99, 80),
('Keyboard', 'Mechanical gaming keyboard', 129.99, 120),
('Mouse', 'Wireless gaming mouse', 79.99, 150);
