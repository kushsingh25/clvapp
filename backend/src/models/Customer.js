const pool = require('../config/database');
const bcrypt = require('bcrypt');
// Or if you installed bcryptjs: const bcrypt = require('bcryptjs');

class Customer {
  static async create(name, email, password) {
    // Hash password
    const saltRounds = 10;
    const password_hash = await bcrypt.hash(password, saltRounds);
    
    const query = 'INSERT INTO customers (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, created_at';
    const result = await pool.query(query, [name, email, password_hash]);
    return result.rows[0];
  }

  static async findById(id) {
    const query = 'SELECT id, name, email, created_at FROM customers WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async findByEmail(email) {
    const query = 'SELECT id, name, email, created_at FROM customers WHERE email = $1';
    const result = await pool.query(query, [email]);
    return result.rows[0];
  }

  static async findByEmailWithPassword(email) {
    const query = 'SELECT id, name, email, password_hash, created_at FROM customers WHERE email = $1';
    const result = await pool.query(query, [email]);
    return result.rows[0];
  }

  static async verifyPassword(email, password) {
    const customer = await this.findByEmailWithPassword(email);
    if (!customer) {
      return null;
    }
    
    const isValid = await bcrypt.compare(password, customer.password_hash);
    if (!isValid) {
      return null;
    }
    
    // Return customer without password_hash
    return {
      id: customer.id,
      name: customer.name,
      email: customer.email,
      created_at: customer.created_at
    };
  }

  static async findAll() {
    const query = 'SELECT id, name, email, created_at FROM customers ORDER BY created_at DESC';
    const result = await pool.query(query);
    return result.rows;
  }

  static async getWithCLV() {
    const query = `
      SELECT 
        c.id, c.name, c.email, c.created_at,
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
