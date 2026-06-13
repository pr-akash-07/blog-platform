// client/js/auth.js

document.addEventListener('DOMContentLoaded', () => {
  
  // 1. REGISTER FORM HANDLER
  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault(); // Prevent page refresh

      const username = document.getElementById('username').value.trim();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirmPassword').value;

      // Basic client-side validation
      if (!username || !email || !password || !confirmPassword) {
        return showAlert('All fields are required', 'danger');
      }

      if (password.length < 6) {
        return showAlert('Password must be at least 6 characters long', 'danger');
      }

      if (password !== confirmPassword) {
        return showAlert('Passwords do not match', 'danger');
      }

      try {
        const response = await fetch(`${API_URL}/auth/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ username, email, password })
        });

        const data = await response.json();

        if (!response.ok) {
          return showAlert(data.message || 'Registration failed', 'danger');
        }

        // On success: save token and redirect
        localStorage.setItem('blog_token', data.token);
        showAlert('Registration successful! Redirecting...', 'success');
        
        setTimeout(() => {
          window.location.href = 'dashboard.html';
        }, 1500);

      } catch (error) {
        console.error('Registration fetch error:', error);
        showAlert('Network error. Please try again later.', 'danger');
      }
    });
  }

  // 2. LOGIN FORM HANDLER
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      if (!email || !password) {
        return showAlert('Email and password are required', 'danger');
      }

      try {
        const response = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
          return showAlert(data.message || 'Login failed', 'danger');
        }

        // On success: save token and redirect
        localStorage.setItem('blog_token', data.token);
        showAlert('Login successful! Redirecting...', 'success');
        
        setTimeout(() => {
          window.location.href = 'dashboard.html';
        }, 1000);

      } catch (error) {
        console.error('Login fetch error:', error);
        showAlert('Network error. Please try again later.', 'danger');
      }
    });
  }

  // 3. PROFILE DATA LOADER
  const profileContainer = document.getElementById('profile-container');
  if (profileContainer) {
    // Check if user is logged in before fetching profile
    if (!isLoggedIn()) {
      window.location.href = 'login.html';
      return;
    }

    loadUserProfile();
  }
});

// Fetch and render the user's profile information
async function loadUserProfile() {
  const token = getToken();
  try {
    const response = await fetch(`${API_URL}/auth/profile`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      showAlert('Failed to load profile. Please log in again.', 'danger');
      localStorage.removeItem('blog_token');
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 2000);
      return;
    }

    // Format the signup date
    const signupDate = new Date(data.createdAt).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    // Inject profile HTML
    const profileContainer = document.getElementById('profile-container');
    profileContainer.innerHTML = `
      <div class="row justify-content-center">
        <div class="col-md-8">
          <div class="card shadow-sm p-4">
            <div class="text-center mb-4">
              <div class="avatar-placeholder rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center mb-3" style="width: 80px; height: 80px; font-size: 2.5rem; font-weight: bold;">
                ${data.username.charAt(0).toUpperCase()}
              </div>
              <h3>${data.username}</h3>
              <p class="text-muted">${data.email}</p>
              <span class="badge bg-light text-dark border">Member Since: ${signupDate}</span>
            </div>
            
            <hr>

            <h5 class="mb-3">Activity Summary</h5>
            <div class="row text-center">
              <div class="col-6 mb-3">
                <div class="border rounded p-3 bg-light-subtle">
                  <div class="fs-2 fw-bold text-primary">${data.stats?.postsCount || 0}</div>
                  <div class="text-muted small">Posts Published</div>
                </div>
              </div>
              <div class="col-6 mb-3">
                <div class="border rounded p-3 bg-light-subtle">
                  <div class="fs-2 fw-bold text-success">${data.stats?.commentsCount || 0}</div>
                  <div class="text-muted small">Comments Added</div>
                </div>
              </div>
            </div>

            <div class="d-flex justify-content-center gap-3 mt-4">
              <a href="dashboard.html" class="btn btn-primary">Go to Dashboard</a>
              <a href="create-post.html" class="btn btn-outline-primary">Write a New Post</a>
            </div>
          </div>
        </div>
      </div>
    `;

  } catch (error) {
    console.error('Error loading profile:', error);
    showAlert('Error loading profile. Please try refreshing.', 'danger', 'profile-alert-container');
  }
}
