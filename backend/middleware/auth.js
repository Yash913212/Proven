const jwt = require('jsonwebtoken');

function authenticate(allowedTypes = []) {
  return (req, res, next) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    try {
      const token = header.split(' ')[1];
      const secret = process.env.JWT_SECRET;
      if (!secret) {
        console.error('JWT_SECRET not set in environment');
        return res.status(500).json({ message: 'Server configuration error' });
      }

      const decoded = jwt.verify(token, secret);
      req.user = decoded;

      if (allowedTypes.length && !allowedTypes.includes(decoded.userType)) {
        return res.status(403).json({ message: 'Insufficient permissions' });
      }

      next();
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({ message: 'Token expired. Please log in again.' });
      }
      return res.status(401).json({ message: 'Invalid token.' });
    }
  };
}

module.exports = { authenticate };
