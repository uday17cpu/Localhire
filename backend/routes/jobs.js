// =============================================
// routes/jobs.js - Handles job postings
// =============================================

const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const { protect, authorize } = require('../middleware/auth');

// GET /api/jobs - Get all active jobs (anyone can see)
router.get('/', protect, async (req, res) => {
  try {
    const { location, category, duration, search } = req.query;
    let filter = { isActive: true };

    if (location) filter.location = { $regex: location, $options: 'i' };
    if (category) filter.category = category;
    if (duration) filter.duration = duration;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const jobs = await Job.find(filter)
      .populate('employer', 'name companyName location') // Get employer info
      .sort({ createdAt: -1 }); // Newest first

    res.json({ jobs });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching jobs.' });
  }
});

// GET /api/jobs/:id - Get single job details
router.get('/:id', protect, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('employer', 'name companyName location phone');
    if (!job) return res.status(404).json({ message: 'Job not found.' });
    res.json({ job });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching job.' });
  }
});

// POST /api/jobs - Create new job (employers only)
router.post('/', protect, authorize('employer'), async (req, res) => {
  try {
    const { title, description, salary, location, duration, skillsRequired, category, deadline } = req.body;

    const job = await Job.create({
      title, description, salary, location, duration, 
      skillsRequired, category, deadline,
      employer: req.user._id,
      companyName: req.user.companyName || req.user.name
    });

    res.status(201).json({ message: 'Job posted successfully!', job });
  } catch (error) {
    res.status(500).json({ message: 'Error posting job.', error: error.message });
  }
});

// PUT /api/jobs/:id - Edit job (only the employer who posted it)
router.put('/:id', protect, authorize('employer'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found.' });
    
    // Check if this employer owns this job
    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only edit your own jobs.' });
    }

    const updatedJob = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ message: 'Job updated successfully!', job: updatedJob });
  } catch (error) {
    res.status(500).json({ message: 'Error updating job.' });
  }
});

// DELETE /api/jobs/:id - Delete job
router.delete('/:id', protect, authorize('employer', 'admin'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found.' });
    
    if (req.user.role !== 'admin' && job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own jobs.' });
    }

    await Job.findByIdAndUpdate(req.params.id, { isActive: false }); // Soft delete
    res.json({ message: 'Job removed successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting job.' });
  }
});

// GET /api/jobs/employer/myjobs - Get jobs posted by current employer
router.get('/employer/myjobs', protect, authorize('employer'), async (req, res) => {
  try {
    const jobs = await Job.find({ employer: req.user._id }).sort({ createdAt: -1 });
    res.json({ jobs });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching your jobs.' });
  }
});

module.exports = router;
