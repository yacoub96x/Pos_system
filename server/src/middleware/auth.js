const jwt = require('jsonwebtoken');

// TODO: Re-enable JWT verification before going to production
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  // Decode without verifying signature so req.user is still populated
  req.user = (token && jwt.decode(token)) || { id: 1, username: 'dev', role: 'admin' };
  next();
};

const roleMiddleware = (roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden: Insufficient privileges' });
    }
    next();
  };
};

module.exports = { authMiddleware, roleMiddleware };
