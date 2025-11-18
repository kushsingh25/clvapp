
const express = require('express');
const router = express.Router();
const purchaseController = require('../controllers/purchaseController');

router.post('/', purchaseController.createPurchase);
router.get('/customer/:customerId', purchaseController.getCustomerPurchases);

module.exports = router;

