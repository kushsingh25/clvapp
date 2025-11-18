
const axios = require('axios');
const Purchase = require('../models/Purchase');
const CLVPrediction = require('../models/CLVPrediction');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:5001';

exports.getCLVPrediction = async (req, res, next) => {
  try {
    const { customerId } = req.params;

    // Get purchase data
    const purchases = await Purchase.getCustomerPurchaseData(customerId);

    if (purchases.length === 0) {
      return res.json({
        message: 'No purchase history available',
        is_reliable: false
      });
    }

    // Call ML service
    const response = await axios.post(`${ML_SERVICE_URL}/predict/clv`, {
      customer_id: customerId,
      purchases: purchases
    });

    // Store prediction in database
    await CLVPrediction.upsert(response.data);

    res.json(response.data);
  } catch (error) {
    if (error.response) {
      return res.status(error.response.status).json(error.response.data);
    }
    next(error);
  }
};

exports.getRFMScores = async (req, res, next) => {
  try {
    const { customerId } = req.params;

    const purchases = await Purchase.getCustomerPurchaseData(customerId);

    if (purchases.length === 0) {
      return res.json({
        message: 'No purchase history available'
      });
    }

    const response = await axios.post(`${ML_SERVICE_URL}/calculate/rfm`, {
      customer_id: customerId,
      purchases: purchases
    });

    res.json(response.data);
  } catch (error) {
    if (error.response) {
      return res.status(error.response.status).json(error.response.data);
    }
    next(error);
  }
};

exports.getDashboard = async (req, res, next) => {
  try {
    const predictions = await CLVPrediction.findAll();
    
    // Calculate segments
    const segments = {
      champions: predictions.filter(p => p.rfm_score && p.rfm_score.includes('555')).length,
      loyal: predictions.filter(p => p.r_score >= 4 && p.f_score >= 4).length,
      potential: predictions.filter(p => p.r_score >= 4 && p.f_score <= 2).length,
      at_risk: predictions.filter(p => p.r_score <= 2 && p.f_score >= 4).length,
      hibernating: predictions.filter(p => p.r_score <= 2 && p.f_score <= 2).length
    };

    // Calculate totals
    const total_clv = predictions.reduce((sum, p) => sum + (parseFloat(p.predicted_clv) || 0), 0);
    const avg_clv = predictions.length > 0 ? total_clv / predictions.length : 0;

    res.json({
      total_customers: predictions.length,
      total_predicted_clv: total_clv.toFixed(2),
      average_clv: avg_clv.toFixed(2),
      segments: segments,
      top_customers: predictions.slice(0, 10)
    });
  } catch (error) {
    next(error);
  }
};

exports.triggerBatchUpdate = async (req, res, next) => {
  try {
    const response = await axios.post(`${ML_SERVICE_URL}/batch/update`);
    res.json(response.data);
  } catch (error) {
    if (error.response) {
      return res.status(error.response.status).json(error.response.data);
    }
    next(error);
  }
};

