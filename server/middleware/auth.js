const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Please log in' });
  }
};

const headOnly = (req, res, next) => {
  if (req.user.role !== 'head') {
    return res.status(403).json({ message: 'Head nurse access only' });
  }
  next();
};

module.exports = { protect, headOnly };