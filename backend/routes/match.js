// =============================================
// routes/match.js - Smart matching of workers to employers
// Recommends workers based on skills and location
// =============================================

const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Job = require('../models/Job');
const { protect, authorize } = require('../middleware/auth');

// GET /api/match/workers/:jobId - Find matching workers for a job
router.get('/workers/:jobId', protect, authorize('employer'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found.' });

    // Get all active workers
    const allWorkers = await User.find({ role: 'worker', isActive: true }).select('-password');

    // Score each worker based on match
    const scoredWorkers = allWorkers.map(worker => {
      let score = 0;
      const reasons = [];

      // Location match (worth 40 points)
      if (worker.location && job.location) {
        const workerLoc = worker.location.toLowerCase();
        const jobLoc = job.location.toLowerCase();
        if (workerLoc === jobLoc) {
          score += 40;
          reasons.push('📍 Same location');
        } else if (workerLoc.includes(jobLoc) || jobLoc.includes(workerLoc)) {
          score += 20;
          reasons.push('📍 Nearby location');
        }
      }

      // Skill match (up to 60 points)
      if (worker.skills && job.skillsRequired) {
        const workerSkills = worker.skills.map(s => s.toLowerCase());
        const jobSkills = job.skillsRequired.map(s => s.toLowerCase());
        
        const matchedSkills = jobSkills.filter(skill => 
          workerSkills.some(ws => ws.includes(skill) || skill.includes(ws))
        );

        if (matchedSkills.length > 0) {
          const skillScore = Math.min(60, (matchedSkills.length / jobSkills.length) * 60);
          score += skillScore;
          reasons.push(`✅ ${matchedSkills.length} matching skill(s)`);
        }
      }

      // Availability bonus (10 points)
      if (worker.availability && job.duration) {
        if (
          (worker.availability === 'Part-time' && job.duration === 'Part-time') ||
          (worker.availability === 'Full-time' && job.duration === 'Full-time') ||
          worker.availability === 'Flexible'
        ) {
          score += 10;
          reasons.push('🕐 Availability matches');
        }
      }

      return { worker, score, reasons };
    });

    // Sort by score (highest first) and filter those with score > 0
    const matches = scoredWorkers
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10); // Top 10 matches

    res.json({ matches, jobTitle: job.title });
  } catch (error) {
    res.status(500).json({ message: 'Error finding matches.', error: error.message });
  }
});

// GET /api/match/jobs - Recommend jobs to a worker based on their skills
router.get('/jobs', protect, authorize('worker'), async (req, res) => {
  try {
    const worker = await User.findById(req.user._id);
    const allJobs = await Job.find({ isActive: true }).populate('employer', 'name companyName');

    const scoredJobs = allJobs.map(job => {
      let score = 0;
      const reasons = [];

      // Location match
      if (worker.location && job.location) {
        const wLoc = worker.location.toLowerCase();
        const jLoc = job.location.toLowerCase();
        if (wLoc === jLoc || wLoc.includes(jLoc) || jLoc.includes(wLoc)) {
          score += 40;
          reasons.push('📍 In your area');
        }
      }

      // Skill match
      if (worker.skills && job.skillsRequired && job.skillsRequired.length > 0) {
        const wSkills = worker.skills.map(s => s.toLowerCase());
        const jSkills = job.skillsRequired.map(s => s.toLowerCase());
        const matched = jSkills.filter(js => wSkills.some(ws => ws.includes(js) || js.includes(ws)));
        if (matched.length > 0) {
          score += Math.min(60, (matched.length / jSkills.length) * 60);
          reasons.push(`✅ Matches your skills`);
        }
      } else {
        score += 20; // No specific skill required = open to everyone
      }

      return { job, score, reasons };
    });

    const recommendations = scoredJobs
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    res.json({ recommendations });
  } catch (error) {
    res.status(500).json({ message: 'Error finding job recommendations.' });
  }
});

module.exports = router;
