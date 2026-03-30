const jwt = require('jsonwebtoken');
require('dotenv').config();

const generateToken = (id, username, role) => {
  return jwt.sign(
    { id, username, role },
    'test_secret',
    { expiresIn: '1h' }
  );
};

// These match the IDs from the seed script (admin=1, manager=2, cashier=3)
const getAdminToken = () => generateToken(1, 'admin', 'admin');
const getManagerToken = () => generateToken(2, 'manager', 'manager');
const getCashierToken = () => generateToken(3, 'cashier', 'cashier');

module.exports = { getAdminToken, getManagerToken, getCashierToken };
