
const pool = require('../config/database');

class Product {
  static async create(name, description, price, stock) {
    const query = 'INSERT INTO products (name, description, price, stock) VALUES ($1, $2, $3, $4) RETURNING *';
    const result = await pool.query(query, [name, description, price, stock]);
    return result.rows[0];
  }

  static async findById(id) {
    const query = 'SELECT * FROM products WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async findAll() {
    const query = 'SELECT * FROM products WHERE stock > 0 ORDER BY name';
    const result = await pool.query(query);
    return result.rows;
  }

  static async updateStock(id, quantity) {
    const query = 'UPDATE products SET stock = stock - $1 WHERE id = $2 RETURNING *';
    const result = await pool.query(query, [quantity, id]);
    return result.rows[0];
  }
}

module.exports = Product;

