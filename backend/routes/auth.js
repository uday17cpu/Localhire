// =============================================
// routes/auth.js - Handles Signup and Login
// =============================================

const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Helper function to create a JWT token (digital ID card)
const createToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' }); // Token expires in 7 days
};

// POST /api/auth/signup - Create new account
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, role, phone, location } = req.body;

    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'This email is already registered. Please login.' });
    }

    // Validate role
    if (!['worker', 'employer'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role. Choose worker or employer.' });
    }

    // Create new user
    const user = await User.create({ name, email, password, role, phone, location });

    // Send back token and user info
    res.status(201).json({
      message: 'Account created successfully!',
      token: createToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        location: user.location
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong. Please try again.', error: error.message });
  }
});

// POST /api/auth/login - Login to existing account
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'No account found with this email.' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Wrong password. Please try again.' });
    }

    // Send back token and user info
    res.json({
      message: 'Login successful!',
      token: createToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        location: user.location
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
});

// GET /api/auth/me - Get current logged-in user info
router.get('/me', require('../middleware/auth').protect, async (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
