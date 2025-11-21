
const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');

router.get('/clv/:customerId', analyticsController.getCLVPrediction);
router.get('/rfm/:customerId', analyticsController.getRFMScores);
router.get('/dashboard', analyticsController.getDashboard);
router.post('/batch/update', analyticsController.triggerBatchUpdate);
router.post('/reset-data', analyticsController.resetAllData);

module.exports = router;

