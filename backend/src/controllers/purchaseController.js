
const Purchase = require('../models/Purchase');
const Product = require('../models/Product');
const Customer = require('../models/Customer');

exports.createPurchase = async (req, res, next) => {
  try {
    const { customer_id, product_id, quantity } = req.body;
    
    if (!customer_id || !product_id || !quantity) {
      return res.status(400).json({ error: 'Customer ID, product ID, and quantity are required' });
    }

    // Verify customer exists
    const customer = await Customer.findById(customer_id);
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    // Verify product exists and has stock
    const product = await Product.findById(product_id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ error: 'Insufficient stock' });
    }

    const amount = product.price * quantity;

    // Create purchase
    const purchase = await Purchase.create(customer_id, product_id, quantity, amount);

    // Update product stock
    await Product.updateStock(product_id, quantity);

    res.status(201).json(purchase);
  } catch (error) {
    next(error);
  }
};

exports.getCustomerPurchases = async (req, res, next) => {
  try {
    const { customerId } = req.params;
    const purchases = await Purchase.findByCustomerId(customerId);
    res.json(purchases);
  } catch (error) {
    next(error);
  }
};

