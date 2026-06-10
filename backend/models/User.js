// =============================================
// models/User.js - Defines what a "User" looks like in the database
// Think of this like a form template for storing user data
// =============================================

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Basic info for all users
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['worker', 'employer', 'admin'], // Only these 3 values allowed
    required: true 
  },
  phone: { type: String, trim: true },
  location: { type: String, trim: true },
  createdAt: { type: Date, default: Date.now },

  // Only for Workers/Teachers
  skills: [String], // Array of skills like ["Teaching", "Cooking", "Driving"]
  experience: { type: String }, // "2 years", "Fresher", etc.
  availability: { 
    type: String, 
    enum: ['Full-time', 'Part-time', 'Weekends', 'Flexible', ''] 
  },
  bio: { type: String },

  // Only for Employers (Businesses/Colleges)
  companyName: { type: String },
  companyDescription: { type: String },
  companyType: { 
    type: String, 
    enum: ['Business', 'College', 'School', 'NGO', 'Other', ''] 
  },
  website: { type: String },

  isActive: { type: Boolean, default: true } // For admin to deactivate users
});

// Before saving, encrypt (hash) the password so it's never stored as plain text
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next(); // Only hash if password changed
  this.password = await bcrypt.hash(this.password, 10); // 10 = security level
  next();
});

// Method to check if entered password matches stored password
userSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
