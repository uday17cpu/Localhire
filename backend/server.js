// =============================================
// server.js - The main entry point of the app
// This file starts the server and connects everything
// =============================================

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware - tools that run before each request
app.use(cors()); // Allow frontend to talk to backend
app.use(express.json()); // Allow reading JSON data from requests
app.use(express.static(path.join(__dirname, '../frontend'))); // Serve frontend files

// Connect to MongoDB database
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB database'))
  .catch(err => console.log('❌ Database connection error:', err));

// Routes - different URL paths for different features
app.use('/api/auth', require('./routes/auth'));       // Login/Signup
app.use('/api/users', require('./routes/users'));     // User profiles
app.use('/api/jobs', require('./routes/jobs'));       // Job listings
app.use('/api/applications', require('./routes/applications')); // Job applications
app.use('/api/admin', require('./routes/admin'));     // Admin panel
app.use('/api/match', require('./routes/match'));     // Matching feature


// Send frontend for any other route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});


const PORT = process.env.PORT || 5100;
app.listen(PORT, () => {
  console.log(`🚀 LocalHire server running on http://localhost:${PORT}`);
});
