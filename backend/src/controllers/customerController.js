
const Customer = require('../models/Customer');

exports.createCustomer = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    const existing = await Customer.findByEmail(email);
    if (existing) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    const customer = await Customer.create(name, email);
    res.status(201).json(customer);
  } catch (error) {
    next(error);
  }
};

exports.getCustomer = async (req, res, next) => {
  try {
    const { id } = req.params;
    const customer = await Customer.findById(id);
    
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    res.json(customer);
  } catch (error) {
    next(error);
  }
};

exports.getAllCustomers = async (req, res, next) => {
  try {
    const customers = await Customer.getWithCLV();
    res.json(customers);
  } catch (error) {
    next(error);
  }
};

exports.getCustomerByEmail = async (req, res, next) => {
  try {
    const { email } = req.params;
    const customer = await Customer.findByEmail(email);
    
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    res.json(customer);
  } catch (error) {
    next(error);
  }
};

