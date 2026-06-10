// =============================================
// middleware/auth.js - Checks if user is logged in before allowing access
// Like a security guard that checks your ID card
// =============================================

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - user must be logged in
const protect = async (req, res, next) => {
  try {
    // Get token from request header
    const token = req.headers.authorization?.split(' ')[1]; // "Bearer TOKEN"
    
    if (!token) {
      return res.status(401).json({ message: 'Not logged in. Please login first.' });
    }

    // Verify the token is valid
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Find the user in database
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'User not found.' });
    }

    req.user = user; // Attach user info to request
    next(); // Allow the request to continue
  } catch (error) {
    res.status(401).json({ message: 'Invalid login session. Please login again.' });
  }
};

// Only allow specific roles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: `Access denied. Only ${roles.join(', ')} can do this.` 
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
