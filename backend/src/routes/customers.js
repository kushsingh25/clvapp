
const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');

router.post('/', customerController.createCustomer);
router.post('/login', customerController.loginCustomer);
router.get('/', customerController.getAllCustomers);
router.get('/:id', customerController.getCustomer);
router.get('/email/:email', customerController.getCustomerByEmail);

module.exports = router;


