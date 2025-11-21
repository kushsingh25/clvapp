const Customer = require('../models/Customer');

exports.createCustomer = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    // Check password length
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    const existing = await Customer.findByEmail(email);
    if (existing) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    const customer = await Customer.create(name, email, password);
    res.status(201).json(customer);
  } catch (error) {
    next(error);
  }
};

exports.loginCustomer = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const customer = await Customer.verifyPassword(email, password);
    
    if (!customer) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    res.json(customer);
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
