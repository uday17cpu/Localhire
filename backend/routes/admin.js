// =============================================
// routes/admin.js - Admin panel routes
// Only accessible by admin users
// =============================================

const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { protect, authorize } = require('../middleware/auth');

// POST /api/admin/create - Create admin account (run once to setup)
// Note: Remove or secure this in production!
router.post('/create-admin', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const admin = await User.create({ name, email, password, role: 'admin' });
    res.json({ message: 'Admin created!', id: admin._id });
  } catch (error) {
    res.status(500).json({ message: 'Error creating admin.', error: error.message });
  }
});

// All admin routes require login AND admin role
router.use(protect, authorize('admin'));

// GET /api/admin/stats - Dashboard statistics
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: { $ne: 'admin' } });
    const totalWorkers = await User.countDocuments({ role: 'worker' });
    const totalEmployers = await User.countDocuments({ role: 'employer' });
    const totalJobs = await Job.countDocuments({ isActive: true });
    const totalApplications = await Application.countDocuments();

    res.json({ totalUsers, totalWorkers, totalEmployers, totalJobs, totalApplications });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stats.' });
  }
});

// GET /api/admin/users - Get all users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: 'admin' } })
      .select('-password')
      .sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users.' });
  }
});

// DELETE /api/admin/users/:id - Deactivate a user
router.delete('/users/:id', async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'User deactivated successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deactivating user.' });
  }
});

// GET /api/admin/jobs - Get all jobs
router.get('/jobs', async (req, res) => {
  try {
    const jobs = await Job.find()
      .populate('employer', 'name companyName')
      .sort({ createdAt: -1 });
    res.json({ jobs });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching jobs.' });
  }
});

// DELETE /api/admin/jobs/:id - Remove a job
router.delete('/jobs/:id', async (req, res) => {
  try {
    await Job.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Job removed successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Error removing job.' });
  }
});



module.exports = router;
