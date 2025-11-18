
const pool = require('../config/database');

class CLVPrediction {
  static async upsert(data) {
    const query = `
      INSERT INTO clv_predictions (
        customer_id, recency, frequency, monetary, rfm_score,
        r_score, f_score, m_score,
        predicted_transactions, predicted_avg_value, predicted_clv,
        confidence, is_reliable, last_updated
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW())
      ON CONFLICT (customer_id) 
      DO UPDATE SET
        recency = EXCLUDED.recency,
        frequency = EXCLUDED.frequency,
        monetary = EXCLUDED.monetary,
        rfm_score = EXCLUDED.rfm_score,
        r_score = EXCLUDED.r_score,
        f_score = EXCLUDED.f_score,
        m_score = EXCLUDED.m_score,
        predicted_transactions = EXCLUDED.predicted_transactions,
        predicted_avg_value = EXCLUDED.predicted_avg_value,
        predicted_clv = EXCLUDED.predicted_clv,
        confidence = EXCLUDED.confidence,
        is_reliable = EXCLUDED.is_reliable,
        last_updated = NOW()
      RETURNING *
    `;
    const values = [
      data.customer_id,
      data.recency,
      data.frequency,
      data.monetary,
      data.rfm_score,
      data.r_score,
      data.f_score,
      data.m_score,
      data.predicted_transactions,
      data.predicted_avg_value,
      data.predicted_clv,
      data.confidence,
      data.is_reliable
    ];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findByCustomerId(customerId) {
    const query = 'SELECT * FROM clv_predictions WHERE customer_id = $1';
    const result = await pool.query(query, [customerId]);
    return result.rows[0];
  }

  static async findAll() {
    const query = 'SELECT * FROM clv_predictions ORDER BY predicted_clv DESC';
    const result = await pool.query(query);
    return result.rows;
  }
}

module.exports = CLVPrediction;

