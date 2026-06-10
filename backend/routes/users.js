// =============================================
// routes/users.js - Handles user profiles
// =============================================

const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// GET /api/users/workers - Get all workers (for employers to browse)
router.get('/workers', protect, async (req, res) => {
  try {
    const { location, skill } = req.query;
    let filter = { role: 'worker', isActive: true };

    // Filter by location if provided
    if (location) filter.location = { $regex: location, $options: 'i' }; // case-insensitive search

    // Filter by skill if provided
    if (skill) filter.skills = { $in: [new RegExp(skill, 'i')] };

    const workers = await User.find(filter).select('-password'); // Don't send passwords
    res.json({ workers });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching workers.' });
  }
});

// GET /api/users/profile/:id - Get any user's profile
router.get('/profile/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching profile.' });
  }
});

// PUT /api/users/profile - Update own profile
router.put('/profile', protect, async (req, res) => {
  try {
    const allowedFields = [
      'name', 'phone', 'location', 'bio',
      // Worker fields
      'skills', 'experience', 'availability',
      // Employer fields
      'companyName', 'companyDescription', 'companyType', 'website'
    ];

    // Only update allowed fields (security: prevent changing role/email via this route)
    const updates = {};
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({ message: 'Profile updated successfully!', user });
  } catch (error) {
    res.status(500).json({ message: 'Error updating profile.' });
  }
});

module.exports = router;
