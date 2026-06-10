// =============================================
// js/api.js - Helper functions to talk to the backend
// Think of these like phone contacts - easy way to call the server
// =============================================

const API_BASE = '/api';

// ---- Auth helpers ----
function getToken() {
  return localStorage.getItem('localhire_token');
}
function getUser() {
  const u = localStorage.getItem('localhire_user');
  return u ? JSON.parse(u) : null;
}
function saveAuth(token, user) {
  localStorage.setItem('localhire_token', token);
  localStorage.setItem('localhire_user', JSON.stringify(user));
}
function logout() {
  localStorage.removeItem('localhire_token');
  localStorage.removeItem('localhire_user');
  window.location.href = '/';
}
function isLoggedIn() {
  return !!getToken();
}
function requireLogin() {
  if (!isLoggedIn()) {
    window.location.href = '/pages/login.html';
    return false;
  }
  return true;
}
function requireRole(role) {
  const user = getUser();
  if (!user || user.role !== role) {
    alert('You do not have permission to view this page.');
    window.location.href = '/';
    return false;
  }
  return true;
}

// ---- API call helper ----
async function apiCall(method, endpoint, data = null, auth = true) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) headers['Authorization'] = `Bearer ${getToken()}`;

  const options = { method, headers };
  if (data) options.body = JSON.stringify(data);

  try {
    const response = await fetch(API_BASE + endpoint, options);
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Something went wrong');
    return result;
  } catch (error) {
    throw error;
  }
}

// ---- API functions ----
const API = {
  // Auth
  signup: (data) => apiCall('POST', '/auth/signup', data, false),
  login: (data) => apiCall('POST', '/auth/login', data, false),
  getMe: () => apiCall('GET', '/auth/me'),

  // Jobs
  getJobs: (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return apiCall('GET', `/jobs?${params}`);
  },
  getJob: (id) => apiCall('GET', `/jobs/${id}`),
  postJob: (data) => apiCall('POST', '/jobs', data),
  updateJob: (id, data) => apiCall('PUT', `/jobs/${id}`, data),
  deleteJob: (id) => apiCall('DELETE', `/jobs/${id}`),
  getMyJobs: () => apiCall('GET', '/jobs/employer/myjobs'),

  // Users
  getWorkers: (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return apiCall('GET', `/users/workers?${params}`);
  },
  getProfile: (id) => apiCall('GET', `/users/profile/${id}`),
  updateProfile: (data) => apiCall('PUT', '/users/profile', data),

  // Applications
  applyJob: (jobId, data) => apiCall('POST', `/applications/apply/${jobId}`, data),
  getMyApplications: () => apiCall('GET', '/applications/myapplications'),
  getReceivedApplications: () => apiCall('GET', '/applications/received'),
  updateApplicationStatus: (id, status) => apiCall('PUT', `/applications/${id}/status`, { status }),

  // Matching
  getMatchedWorkers: (jobId) => apiCall('GET', `/match/workers/${jobId}`),
  getRecommendedJobs: () => apiCall('GET', '/match/jobs'),

  // Admin
  getAdminStats: () => apiCall('GET', '/admin/stats'),
  getAllUsers: () => apiCall('GET', '/admin/users'),
  getAllJobsAdmin: () => apiCall('GET', '/admin/jobs'),
  deleteUserAdmin: (id) => apiCall('DELETE', `/admin/users/${id}`),
  deleteJobAdmin: (id) => apiCall('DELETE', `/admin/jobs/${id}`),
};

// ---- UI Helpers ----
function showAlert(message, type = 'success', containerId = 'alert-container') {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
  setTimeout(() => container.innerHTML = '', 4000);
}

function showSpinner(containerId) {
  const el = document.getElementById(containerId);
  if (el) el.innerHTML = '<div class="spinner">Loading...</div>';
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function getInitials(name) {
  return name ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '?';
}

// ---- Tags Input Setup ----
function setupTagsInput(inputId, tagsId, hiddenId) {
  const input = document.getElementById(inputId);
  const tagsContainer = document.getElementById(tagsId);
  const hidden = document.getElementById(hiddenId);
  if (!input) return;

  let tags = [];
  function renderTags() {
    tagsContainer.querySelectorAll('.tag').forEach(t => t.remove());
    tags.forEach((tag, i) => {
      const el = document.createElement('span');
      el.className = 'tag';
      el.innerHTML = `${tag} <span class="tag-remove" data-i="${i}">×</span>`;
      tagsContainer.insertBefore(el, input);
    });
    if (hidden) hidden.value = tags.join(',');
  }
  input.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ',') && input.value.trim()) {
      e.preventDefault();
      const val = input.value.trim().replace(',', '');
      if (val && !tags.includes(val)) { tags.push(val); renderTags(); }
      input.value = '';
    }
  });
  tagsContainer.addEventListener('click', (e) => {
    if (e.target.classList.contains('tag-remove')) {
      tags.splice(parseInt(e.target.dataset.i), 1);
      renderTags();
    }
  });
  function setTags(arr) { tags = arr || []; renderTags(); }
  function getTags() { return tags; }
  return { setTags, getTags };
}

// ---- Setup Navbar ----
function setupNavbar() {
  const user = getUser();
  const navUser = document.getElementById('nav-user');
  const navLogin = document.getElementById('nav-login');
  const navLogout = document.getElementById('nav-logout');
  const navDashboard = document.getElementById('nav-dashboard');

  if (user && isLoggedIn()) {
    if (navUser) { navUser.textContent = `👋 ${user.name}`; navUser.classList.remove('hidden'); }
    if (navLogin) navLogin.classList.add('hidden');
    if (navLogout) { navLogout.classList.remove('hidden'); navLogout.onclick = logout; }
    if (navDashboard) {
      navDashboard.classList.remove('hidden');
      navDashboard.href = user.role === 'worker' ? '/pages/worker-dashboard.html' :
                          user.role === 'employer' ? '/pages/employer-dashboard.html' :
                          '/pages/admin.html';
    }
  }
}

// Mobile sidebar toggle
function setupMobileSidebar() {
  const btn = document.getElementById('mobile-menu-btn');
  const sidebar = document.getElementById('sidebar');
  if (btn && sidebar) {
    btn.onclick = () => sidebar.classList.toggle('open');
    document.addEventListener('click', (e) => {
      if (!sidebar.contains(e.target) && e.target !== btn) {
        sidebar.classList.remove('open');
      }
    });
  }
}

// Setup sidebar active link
function setSidebarActive(id) {
  document.querySelectorAll('.sidebar-menu a').forEach(a => a.classList.remove('active'));
  const el = document.getElementById(id);
  if (el) el.classList.add('active');
}

// Populate sidebar user info
function setupSidebarUser() {
  const user = getUser();
  if (!user) return;
  const nameEl = document.getElementById('sidebar-user-name');
  const roleEl = document.getElementById('sidebar-user-role');
  if (nameEl) nameEl.textContent = user.name;
  if (roleEl) roleEl.textContent = user.role.charAt(0).toUpperCase() + user.role.slice(1);
}
