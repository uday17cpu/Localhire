// =============================================
// models/Job.js - Defines what a "Job" looks like in the database
// =============================================

const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  salary: { type: String, required: true }, // "5000/month", "500/day", etc.
  location: { type: String, required: true },
  duration: { 
    type: String, 
    enum: ['Full-time', 'Part-time', 'Contract', 'Temporary'],
    required: true 
  },
  skillsRequired: [String], // Skills needed for the job
  category: { 
    type: String, 
    enum: ['Teaching', 'Sales', 'Delivery', 'Security', 'Cleaning', 'Cooking', 'Helper', 'Driver', 'Other'],
    default: 'Other'
  },

  // Who posted this job (reference to User)
  employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  companyName: { type: String }, // Stored separately for easy display

  isActive: { type: Boolean, default: true }, // Admin can deactivate
  createdAt: { type: Date, default: Date.now },
  deadline: { type: Date } // Optional application deadline
});

module.exports = mongoose.model('Job', jobSchema);
