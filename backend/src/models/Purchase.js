
const pool = require('../config/database');

class Purchase {
  static async create(customerId, productId, quantity, amount) {
    const query = `
      INSERT INTO purchases (customer_id, product_id, quantity, amount, purchase_date) 
      VALUES ($1, $2, $3, $4, NOW()) 
      RETURNING *
    `;
    const result = await pool.query(query, [customerId, productId, quantity, amount]);
    return result.rows[0];
  }

  static async findByCustomerId(customerId) {
    const query = `
      SELECT 
        p.*,
        pr.name as product_name,
        pr.price as product_price
      FROM purchases p
      JOIN products pr ON p.product_id = pr.id
      WHERE p.customer_id = $1
      ORDER BY p.purchase_date DESC
    `;
    const result = await pool.query(query, [customerId]);
    return result.rows;
  }

  static async getCustomerPurchaseData(customerId) {
    const query = `
      SELECT 
        customer_id,
        purchase_date,
        amount
      FROM purchases
      WHERE customer_id = $1
      ORDER BY purchase_date ASC
    `;
    const result = await pool.query(query, [customerId]);
    return result.rows;
  }

  static async getAllPurchaseData() {
    const query = `
      SELECT 
        customer_id,
        purchase_date,
        amount
      FROM purchases
      ORDER BY customer_id, purchase_date ASC
    `;
    const result = await pool.query(query);
    return result.rows;
  }
}

module.exports = Purchase;

