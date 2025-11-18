
const pool = require('../config/database');

class Customer {
  static async create(name, email) {
    const query = 'INSERT INTO customers (name, email) VALUES ($1, $2) RETURNING *';
    const result = await pool.query(query, [name, email]);
    return result.rows[0];
  }

  static async findById(id) {
    const query = 'SELECT * FROM customers WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async findByEmail(email) {
    const query = 'SELECT * FROM customers WHERE email = $1';
    const result = await pool.query(query, [email]);
    return result.rows[0];
  }

  static async findAll() {
    const query = 'SELECT * FROM customers ORDER BY created_at DESC';
    const result = await pool.query(query);
    return result.rows;
  }

  static async getWithCLV() {
    const query = `
      SELECT 
        c.*,
        cp.rfm_score,
        cp.predicted_clv,
        cp.confidence,
        cp.is_reliable,
        cp.last_updated
      FROM customers c
      LEFT JOIN clv_predictions cp ON c.id = cp.customer_id
      ORDER BY cp.predicted_clv DESC NULLS LAST
    `;
    const result = await pool.query(query);
    return result.rows;
  }
}

module.exports = Customer;

