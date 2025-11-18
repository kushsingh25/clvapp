
module.exports = (err, req, res, next) => {
  console.error('Error:', err);

  if (err.code === '23505') { // Unique violation
    return res.status(400).json({ error: 'Duplicate entry' });
  }

  if (err.code === '23503') { // Foreign key violation
    return res.status(400).json({ error: 'Referenced record not found' });
  }

  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
};

