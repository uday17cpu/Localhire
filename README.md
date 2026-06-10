# 🏠 LocalHire – Complete Beginner's Setup Guide

**LocalHire** connects local workers & teachers with businesses and colleges in your area.

---

## 📁 Complete Folder Structure

```
localhire/
│
├── backend/                  ← The "brain" of the app (runs on your computer)
│   ├── models/
│   │   ├── User.js           ← Database blueprint for users
│   │   ├── Job.js            ← Database blueprint for jobs
│   │   └── Application.js    ← Database blueprint for applications
│   ├── routes/
│   │   ├── auth.js           ← Login & Signup logic
│   │   ├── users.js          ← Profile management
│   │   ├── jobs.js           ← Job posting & browsing
│   │   ├── applications.js   ← Applying to jobs
│   │   ├── match.js          ← Smart matching logic
│   │   └── admin.js          ← Admin panel logic
│   ├── middleware/
│   │   └── auth.js           ← Security guard (checks login status)
│   ├── server.js             ← Main file that starts everything
│   ├── .env                  ← Secret settings (passwords, database URL)
│   └── package.json          ← List of tools the backend needs
│
├── frontend/                 ← The "face" of the app (what users see)
│   ├── css/
│   │   └── style.css         ← All the colors, fonts, layouts
│   ├── js/
│   │   └── api.js            ← Helper functions to talk to backend
│   ├── pages/
│   │   ├── signup.html       ← New user registration page
│   │   ├── login.html        ← Login page
│   │   ├── worker-dashboard.html    ← Dashboard for workers
│   │   ├── employer-dashboard.html  ← Dashboard for employers
│   │   └── admin.html        ← Admin control panel
│   └── index.html            ← Homepage (first page visitors see)
│
└── README.md                 ← This file!
```

---

## 🗃️ Database Schema Design

### Users Collection
```
{
  name: "Ramesh Kumar",
  email: "ramesh@email.com",
  password: "hashed_password",         ← Never stored as plain text
  role: "worker" | "employer" | "admin",
  phone: "9876543210",
  location: "Meerut, UP",

  ─── Worker Fields ───
  skills: ["Teaching", "English", "Math"],
  experience: "3 years",
  availability: "Part-time" | "Full-time" | "Weekends" | "Flexible",
  bio: "Experienced teacher looking for...",

  ─── Employer Fields ───
  companyName: "ABC School",
  companyDescription: "We are a primary school...",
  companyType: "College" | "Business" | "School" | "NGO" | "Other",
  website: "www.abcschool.com",
  
  isActive: true,
  createdAt: Date
}
```

### Jobs Collection
```
{
  title: "Part-time Math Teacher",
  description: "We need a math teacher for classes 6-8...",
  salary: "₹8000/month",
  location: "Meerut, UP",
  duration: "Part-time" | "Full-time" | "Contract" | "Temporary",
  skillsRequired: ["Math", "Teaching"],
  category: "Teaching",
  employer: ObjectId → (links to User),
  companyName: "ABC School",
  isActive: true,
  createdAt: Date,
  deadline: Date (optional)
}
```

### Applications Collection
```
{
  job: ObjectId → (links to Job),
  worker: ObjectId → (links to User/Worker),
  employer: ObjectId → (links to User/Employer),
  coverMessage: "I am interested because...",
  status: "Pending" | "Reviewed" | "Accepted" | "Rejected",
  appliedAt: Date
}
```

---

## ⚙️ Step-by-Step Setup Instructions

### Step 1: Install Required Software

You need to install 3 things on your computer:

#### A) Install Node.js
Node.js is what runs our backend code.

1. Go to: https://nodejs.org
2. Click the big green "LTS" button (recommended version)
3. Download and run the installer
4. Keep clicking "Next" and "Install"
5. To verify, open Command Prompt (Windows) or Terminal (Mac) and type:
   ```
   node --version
   ```
   You should see something like: `v20.0.0`

#### B) Install MongoDB
MongoDB is our database (where all data is stored).

**Option 1 – MongoDB Atlas (Easier, Cloud-based, FREE):**
1. Go to: https://www.mongodb.com/cloud/atlas
2. Click "Try Free" and create an account
3. Choose "Free Shared" cluster
4. Create a database user (remember the username and password!)
5. Allow access from anywhere (0.0.0.0/0 in Network Access)
6. Click "Connect" → "Connect your application"
7. Copy the connection string (looks like: `mongodb+srv://...`)
8. Replace `<password>` in that string with your actual password
9. Use this string as your MONGODB_URI in the .env file

**Option 2 – MongoDB Local (Advanced):**
1. Go to: https://www.mongodb.com/try/download/community
2. Download and install MongoDB Community Server
3. Your MONGODB_URI will be: `mongodb://localhost:27017/localhire`

---

### Step 2: Download the Project

If you have Git installed:
```bash
git clone https://github.com/YOUR-REPO/localhire.git
cd localhire
```

OR simply download the ZIP file and extract it to a folder.

---
 
### Step 3: Set Up Backend

1. Open Terminal/Command Prompt
2. Navigate to the backend folder:
   ```bash
   cd localhire/backend
   ```

3. Install all required packages:
   ```bash
   npm install
   ```
   (This downloads all tools listed in package.json. Takes 1-2 minutes.)

4. Open the `.env` file in any text editor (Notepad, VS Code, etc.) and update:
   ```
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string_here
   JWT_SECRET=any_long_random_secret_text_here_make_it_unique
   ```

---

### Step 4: Start the Server

In the backend folder, run:
```bash
npm run dev
```

You should see:
```
🚀 LocalHire server running on http://localhost:5000
✅ Connected to MongoDB database
```

If you see these two messages, everything is working! 🎉

---

### Step 5: Open the Website

Open your browser and go to:
```
http://localhost:5000
```

You should see the LocalHire homepage!

---

### Step 6: Create Admin Account

To access the admin panel, you need to create an admin account.

Open a new Terminal (keep the server running in the first one) and run:
```bash
curl -X POST http://localhost:5000/api/admin/create-admin \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin","email":"admin@localhire.com","password":"admin123"}'
```

**OR** if you don't have curl, you can use a tool like Postman or Insomnia.

Then login at http://localhost:5000/pages/login.html with:
- Email: admin@localhire.com
- Password: admin123

---

## 🚀 How to Run the Project

Every time you want to use LocalHire:

1. Open Terminal
2. Go to backend folder: `cd localhire/backend`
3. Start the server: `npm run dev`
4. Open browser: `http://localhost:5000`

To stop the server: Press `Ctrl + C` in the terminal

---

## 📱 How to Use Each Feature

### For Workers/Teachers:
1. Go to homepage → Click "Find Work"
2. Fill signup form, select "Find Work / Teach"
3. In your dashboard:
   - **Overview** – See your stats
   - **Browse Jobs** – See all available jobs, filter by location/skill
   - **Recommended** – Jobs matched to YOUR skills and location ⭐
   - **My Applications** – Track where you applied and the status
   - **My Profile** – Add your skills, experience, availability

### For Employers (Businesses/Colleges):
1. Go to homepage → Click "Hire Helper"
2. Fill signup form, select "Hire Someone"
3. In your dashboard:
   - **Post a Job** – Add job title, salary, description, skills needed
   - **My Jobs** – See jobs you posted, click "Find Matches" for smart matching
   - **Applications** – See who applied, Accept or Reject them
   - **Browse Workers** – Search workers by location and skill
   - **Company Profile** – Add company info so workers know about you

### For Admin:
1. Login with admin credentials
2. See platform statistics
3. View all users and deactivate bad accounts
4. View all jobs and remove inappropriate postings

---

## 🎯 Matching Feature Explained

The matching system works like this:

**For Workers → Recommended Jobs:**
- If the job is in YOUR city: +40 points
- If your skills match the job's required skills: up to +60 points
- If your availability matches: +10 points

**For Employers → Find Matched Workers:**
- Same city as job: +40 points
- Worker has skills matching job requirements: up to +60 points
- Worker's availability matches job type: +10 points

Jobs/workers are sorted highest score first, so the best matches appear at the top!

---

## 📋 File-by-File Explanation

| File | What it does |
|------|-------------|
| `backend/server.js` | Starts the server, connects to database, sets up all routes |
| `backend/models/User.js` | Defines what user data looks like in database |
| `backend/models/Job.js` | Defines what job data looks like in database |
| `backend/models/Application.js` | Tracks who applied to which job |
| `backend/middleware/auth.js` | Security check: verifies if user is logged in |
| `backend/routes/auth.js` | Handles Signup and Login |
| `backend/routes/users.js` | Get and update user profiles |
| `backend/routes/jobs.js` | Post, browse, edit, delete jobs |
| `backend/routes/applications.js` | Apply to jobs, view applications |
| `backend/routes/match.js` | Smart matching algorithm |
| `backend/routes/admin.js` | Admin panel APIs |
| `frontend/index.html` | Homepage with "Find Work" and "Hire Helper" buttons |
| `frontend/pages/signup.html` | Registration page |
| `frontend/pages/login.html` | Login page |
| `frontend/pages/worker-dashboard.html` | Full worker/teacher dashboard |
| `frontend/pages/employer-dashboard.html` | Full employer dashboard |
| `frontend/pages/admin.html` | Admin control panel |
| `frontend/css/style.css` | All visual styles (colors, fonts, layouts, mobile-friendly) |
| `frontend/js/api.js` | JavaScript helper functions to call the backend API |
| `backend/.env` | Secret config file (never share this publicly!) |

---

## 🔧 Common Problems & Solutions

**Problem:** `npm: command not found`
**Solution:** Node.js is not installed properly. Re-install from nodejs.org

**Problem:** `Cannot connect to MongoDB`
**Solution:** Check your MONGODB_URI in the .env file. If using Atlas, check your network access settings.

**Problem:** Page not loading
**Solution:** Make sure the server is running (`npm run dev`) and you're visiting `http://localhost:5000`

**Problem:** Login not working
**Solution:** Make sure you signed up first. Check email and password.

**Problem:** `Port 5000 already in use`
**Solution:** Change `PORT=5000` to `PORT=3000` in .env file and visit `http://localhost:3000`

---

## 🌐 Deploying to Internet (Make it Live)

To put LocalHire online so others can use it:

1. **Backend:** Deploy to [Render](https://render.com) or [Railway](https://railway.app) (both free)
2. **Database:** Use MongoDB Atlas (already online)
3. **Frontend:** Can be served from the same backend

Steps for Render:
1. Create account at render.com
2. New Web Service → Connect your GitHub repo
3. Root directory: `backend`
4. Build Command: `npm install`
5. Start Command: `npm start`
6. Add Environment Variables (PORT, MONGODB_URI, JWT_SECRET)

---

## 🛡️ Security Notes

- **Never share your `.env` file** – it contains secret keys
- The JWT_SECRET should be a long, random string in production
- Remove the `/api/admin/create-admin` route in production after creating admin
- Passwords are always encrypted (hashed) before storing

---

## ✨ Technologies Used

| Technology | Purpose |
|------------|---------|
| Node.js | Runs JavaScript on the server |
| Express.js | Web framework for Node.js |
| MongoDB | NoSQL database for storing data |
| Mongoose | Makes it easy to work with MongoDB |
| JWT | Secure login tokens (like digital ID cards) |
| bcryptjs | Encrypts passwords before storing |
| HTML/CSS/JS | Frontend (what users see) |

---

*Built with ❤️ for Indian local communities. Jai Hind! 🇮🇳*
