// client/js/main.js

// Define the base URL for the backend API
// Since the Express server serves the client files directly, we can use relative paths
const API_URL = '/api';

// 1. JWT TOKEN UTILITIES
// Helper to retrieve the token from local storage
function getToken() {
  return localStorage.getItem('blog_token');
}

// Helper to check if a user is logged in
function isLoggedIn() {
  const token = getToken();
  if (!token) return false;
  
  // Verify token is not expired (simple client-side check)
  try {
    const payload = parseJwt(token);
    const currentTime = Date.now() / 1000;
    return payload.exp > currentTime;
  } catch (error) {
    return false;
  }
}

// Helper to decode a JWT token (without using external libraries)
function parseJwt(token) {
  try {
    // A JWT consists of three parts separated by dots: Header.Payload.Signature
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      window.atob(base64)
        .split('')
        .map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

// Helper to get current user details from JWT
function getCurrentUser() {
  const token = getToken();
  if (!token) return null;
  return parseJwt(token);
}

// Helper to log out
function logout() {
  localStorage.removeItem('blog_token');
  window.location.href = 'index.html';
}

// 2. DYNAMIC NAVBAR RENDERER
function renderNavbar() {
  const navbarContainer = document.getElementById('navbar-container');
  if (!navbarContainer) return;

  const loggedIn = isLoggedIn();
  const user = getCurrentUser();
  
  // Retrieve the current theme
  const currentTheme = localStorage.getItem('theme') || 'light';
  const themeIcon = currentTheme === 'dark' ? '☀️' : '🌙';

  let navLinks = '';

  if (loggedIn && user) {
    navLinks = `
      <ul class="navbar-nav me-auto mb-2 mb-lg-0">
        <li class="nav-item"><a class="nav-link" href="index.html">Home</a></li>
        <li class="nav-item"><a class="nav-link" href="posts.html">All Posts</a></li>
        <li class="nav-item"><a class="nav-link" href="create-post.html">Create Post</a></li>
        <li class="nav-item"><a class="nav-link" href="dashboard.html">Dashboard</a></li>
      </ul>
      <div class="d-flex align-items-center gap-3">
        <button id="theme-toggle" class="theme-toggle-btn me-2" title="Toggle Dark/Light Mode">${themeIcon}</button>
        <a class="nav-link fw-semibold" href="profile.html">Hi, ${user.username}!</a>
        <button onclick="logout()" class="btn btn-outline-danger btn-sm">Logout</button>
      </div>
    `;
  } else {
    navLinks = `
      <ul class="navbar-nav me-auto mb-2 mb-lg-0">
        <li class="nav-item"><a class="nav-link" href="index.html">Home</a></li>
        <li class="nav-item"><a class="nav-link" href="posts.html">All Posts</a></li>
      </ul>
      <div class="d-flex align-items-center gap-3">
        <button id="theme-toggle" class="theme-toggle-btn me-2" title="Toggle Dark/Light Mode">${themeIcon}</button>
        <a class="btn btn-outline-primary btn-sm me-2" href="login.html">Login</a>
        <a class="btn btn-primary btn-sm" href="register.html">Register</a>
      </div>
    `;
  }

  navbarContainer.innerHTML = `
    <nav class="navbar navbar-expand-lg">
      <div class="container">
        <a class="navbar-brand" href="index.html">🎓 DevBlog</a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarContent" aria-controls="navbarContent" aria-expanded="false" aria-label="Toggle navigation">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="navbarContent">
          ${navLinks}
        </div>
      </div>
    </nav>
  `;

  // Bind the Theme Toggle event
  document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
}

// 3. PERSISTENT THEME SWITCHER
function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
  
  // Re-render the navbar to update the icon
  renderNavbar();
}

// 4. BOOTSTRAP ALERT HELPER
function showAlert(message, type = 'danger', containerId = 'alert-container') {
  const alertContainer = document.getElementById(containerId);
  if (!alertContainer) return;

  alertContainer.innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show" role="alert">
      ${message}
      <button type="button" class="btn-close" data-bs-dismiss="close" aria-label="Close"></button>
    </div>
  `;

  // Auto-scroll to the alert
  alertContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Run basic configuration on load
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  renderNavbar();
});
