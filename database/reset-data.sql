-- Clear all user-related data
TRUNCATE TABLE clv_predictions CASCADE;
TRUNCATE TABLE purchases CASCADE;
TRUNCATE TABLE customers CASCADE;

-- Reset product stock to initial values
UPDATE products SET stock = CASE 
    WHEN name = 'Laptop' THEN 50
    WHEN name = 'Smartphone' THEN 100
    WHEN name = 'Headphones' THEN 200
    WHEN name = 'Tablet' THEN 75
    WHEN name = 'Smart Watch' THEN 150
    WHEN name = 'Camera' THEN 40
    WHEN name = 'Gaming Console' THEN 60
    WHEN name = 'Monitor' THEN 80
    WHEN name = 'Keyboard' THEN 120
    WHEN name = 'Mouse' THEN 150
    ELSE stock
END;

-- Verify
SELECT 'Customers' as table_name, COUNT(*) as count FROM customers
UNION ALL
SELECT 'Purchases', COUNT(*) FROM purchases
UNION ALL
SELECT 'CLV Predictions', COUNT(*) FROM clv_predictions
UNION ALL
SELECT 'Products', COUNT(*) FROM products;

SELECT name, stock FROM products ORDER BY id;
