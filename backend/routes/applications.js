// =============================================
// routes/applications.js - Handles job applications
// =============================================

const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const Job = require('../models/Job');
const { protect, authorize } = require('../middleware/auth');

// POST /api/applications/apply/:jobId - Worker applies to a job
router.post('/apply/:jobId', protect, authorize('worker'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job || !job.isActive) {
      return res.status(404).json({ message: 'Job not found or no longer available.' });
    }

    // Check if already applied
    const existingApp = await Application.findOne({ 
      job: req.params.jobId, 
      worker: req.user._id 
    });
    if (existingApp) {
      return res.status(400).json({ message: 'You have already applied to this job.' });
    }

    const application = await Application.create({
      job: req.params.jobId,
      worker: req.user._id,
      employer: job.employer,
      coverMessage: req.body.coverMessage || ''
    });

    res.status(201).json({ message: 'Application submitted successfully!', application });
  } catch (error) {
    res.status(500).json({ message: 'Error submitting application.', error: error.message });
  }
});

// GET /api/applications/myapplications - Worker sees their applications
router.get('/myapplications', protect, authorize('worker'), async (req, res) => {
  try {
    const applications = await Application.find({ worker: req.user._id })
      .populate('job', 'title salary location duration companyName')
      .populate('employer', 'name companyName')
      .sort({ appliedAt: -1 });

    res.json({ applications });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching your applications.' });
  }
});

// GET /api/applications/received - Employer sees applications to their jobs
router.get('/received', protect, authorize('employer'), async (req, res) => {
  try {
    const applications = await Application.find({ employer: req.user._id })
      .populate('worker', 'name skills experience location phone availability bio')
      .populate('job', 'title salary location')
      .sort({ appliedAt: -1 });

    res.json({ applications });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching applications.' });
  }
});

// PUT /api/applications/:id/status - Employer updates application status
router.put('/:id/status', protect, authorize('employer'), async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Pending', 'Reviewed', 'Accepted', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status.' });
    }

    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ message: 'Application not found.' });
    
    if (application.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized.' });
    }

    application.status = status;
    await application.save();

    res.json({ message: `Application marked as ${status}`, application });
  } catch (error) {
    res.status(500).json({ message: 'Error updating status.' });
  }
});

module.exports = router;
