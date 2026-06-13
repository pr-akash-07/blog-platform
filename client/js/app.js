// client/js/app.js

// Global variables for pagination
let currentPage = 1;
const postsPerPage = 6;
let currentCategory = 'All';
let currentSearch = '';

document.addEventListener('DOMContentLoaded', () => {
  // Determine which page we are on based on elements present in the DOM
  
  // 1. HOME PAGE LOADER
  if (document.getElementById('recent-posts-container')) {
    loadRecentPosts();
    setupFilters();
  }

  // 2. BLOG LISTING PAGE LOADER
  if (document.getElementById('all-posts-container')) {
    loadAllPosts();
    setupFilters();
  }

  // 3. SINGLE POST PAGE LOADER
  if (document.getElementById('single-post-container')) {
    loadSinglePost();
  }

  // 4. CREATE POST PAGE LOADER
  const createPostForm = document.getElementById('create-post-form');
  if (createPostForm) {
    if (!isLoggedIn()) {
      window.location.href = 'login.html';
      return;
    }
    setupCreatePostForm(createPostForm);
  }

  // 5. EDIT POST PAGE LOADER
  const editPostForm = document.getElementById('edit-post-form');
  if (editPostForm) {
    if (!isLoggedIn()) {
      window.location.href = 'login.html';
      return;
    }
    setupEditPostForm(editPostForm);
  }

  // 6. DASHBOARD PAGE LOADER
  if (document.getElementById('dashboard-container')) {
    if (!isLoggedIn()) {
      window.location.href = 'login.html';
      return;
    }
    loadDashboard();
  }
});

// ==========================================
// 1. HOME & BLOG LISTING PAGE ACTIONS
// ==========================================

// Setup category filters and search bar event handlers
function setupFilters() {
  const searchInput = document.getElementById('search-input');
  const searchBtn = document.getElementById('search-button');
  const categoryFilters = document.querySelectorAll('.category-filter');

  // Search input events
  if (searchBtn && searchInput) {
    searchBtn.addEventListener('click', () => {
      currentSearch = searchInput.value.trim();
      currentPage = 1; // Reset to page 1
      reloadPosts();
    });

    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        currentSearch = searchInput.value.trim();
        currentPage = 1;
        reloadPosts();
      }
    });
  }

  // Category filter badge clicks
  categoryFilters.forEach(badge => {
    badge.addEventListener('click', (e) => {
      e.preventDefault();
      
      // Remove 'active' class from all, add to clicked
      categoryFilters.forEach(b => b.classList.remove('active', 'bg-primary', 'text-white'));
      badge.classList.add('active', 'bg-primary', 'text-white');

      currentCategory = badge.getAttribute('data-category');
      currentPage = 1; // Reset to page 1
      reloadPosts();
    });
  });
}

// Helper to determine if we reload the Home Page or the Listings Page
function reloadPosts() {
  if (document.getElementById('recent-posts-container')) {
    loadRecentPosts();
  } else if (document.getElementById('all-posts-container')) {
    loadAllPosts();
  }
}

// Load the 3 most recent posts for the Homepage
async function loadRecentPosts() {
  const container = document.getElementById('recent-posts-container');
  if (!container) return;

  container.innerHTML = `<div class="col-12 text-center my-5"><div class="spinner-border text-primary" role="status"></div></div>`;

  try {
    const url = `${API_URL}/posts?limit=3&category=${currentCategory}&search=${currentSearch}`;
    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      container.innerHTML = `<div class="col-12"><div class="alert alert-danger">Error: ${data.message}</div></div>`;
      return;
    }

    if (data.posts.length === 0) {
      container.innerHTML = `<div class="col-12 text-center my-5"><p class="text-muted fs-5">No recent blog posts found.</p></div>`;
      return;
    }

    // Render cards
    container.innerHTML = data.posts.map(post => createPostCardHTML(post)).join('');

  } catch (error) {
    console.error('Error fetching recent posts:', error);
    container.innerHTML = `<div class="col-12"><div class="alert alert-danger">Network error loading posts.</div></div>`;
  }
}

// Load all posts with pagination for the posts page
async function loadAllPosts() {
  const container = document.getElementById('all-posts-container');
  if (!container) return;

  container.innerHTML = `<div class="col-12 text-center my-5"><div class="spinner-border text-primary" role="status"></div></div>`;

  try {
    const url = `${API_URL}/posts?page=${currentPage}&limit=${postsPerPage}&category=${currentCategory}&search=${currentSearch}`;
    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      container.innerHTML = `<div class="col-12"><div class="alert alert-danger">Error: ${data.message}</div></div>`;
      return;
    }

    if (data.posts.length === 0) {
      container.innerHTML = `<div class="col-12 text-center my-5"><p class="text-muted fs-5">No blog posts found matching those filters.</p></div>`;
      renderPagination(0);
      return;
    }

    // Render cards and pagination controls
    container.innerHTML = data.posts.map(post => createPostCardHTML(post)).join('');
    renderPagination(data.totalPages);

  } catch (error) {
    console.error('Error fetching posts:', error);
    container.innerHTML = `<div class="col-12"><div class="alert alert-danger">Network error loading posts.</div></div>`;
  }
}

// Generate HTML structure for an individual blog post card
function createPostCardHTML(post) {
  const dateStr = new Date(post.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
  
  // Truncate post content for description snippet
  const cleanSnippet = post.content.replace(/<[^>]*>/g, ''); // strip any html tags
  const snippet = cleanSnippet.length > 120 ? cleanSnippet.substring(0, 120) + '...' : cleanSnippet;
  const likesCount = post.likes ? post.likes.length : 0;

  return `
    <div class="col-md-4 mb-4">
      <div class="card h-100 shadow-sm d-flex flex-column">
        <div class="card-body d-flex flex-column">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="badge badge-category cat-${post.category}">${post.category}</span>
            <small class="text-muted">${dateStr}</small>
          </div>
          <h5 class="card-title text-truncate-2">${post.title}</h5>
          <p class="card-text flex-grow-1">${snippet}</p>
          <hr class="my-3">
          <div class="d-flex justify-content-between align-items-center mt-auto">
            <span class="small text-muted">By <strong>${post.authorName}</strong></span>
            <div class="d-flex gap-2 align-items-center">
              <span class="small text-muted">❤️ ${likesCount}</span>
              <a href="post.html?id=${post._id}" class="btn btn-sm btn-outline-primary">Read More</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Render pagination links
function renderPagination(totalPages) {
  const paginationContainer = document.getElementById('pagination-container');
  if (!paginationContainer) return;

  if (totalPages <= 1) {
    paginationContainer.innerHTML = '';
    return;
  }

  let pagesHTML = '';
  
  // Previous button
  pagesHTML += `
    <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
      <button class="page-link" onclick="changePage(${currentPage - 1})">Previous</button>
    </li>
  `;

  // Number buttons
  for (let i = 1; i <= totalPages; i++) {
    pagesHTML += `
      <li class="page-item ${currentPage === i ? 'active' : ''}">
        <button class="page-link" onclick="changePage(${i})">${i}</button>
      </li>
    `;
  }

  // Next button
  pagesHTML += `
    <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
      <button class="page-link" onclick="changePage(${currentPage + 1})">Next</button>
    </li>
  `;

  paginationContainer.innerHTML = `
    <nav aria-label="Page navigation">
      <ul class="pagination justify-content-center">
        ${pagesHTML}
      </ul>
    </nav>
  `;
}

// Pagination navigation event helper
window.changePage = function(pageNumber) {
  currentPage = pageNumber;
  loadAllPosts();
};

// ==========================================
// 2. SINGLE POST PAGE (Read & Comment)
// ==========================================

async function loadSinglePost() {
  const container = document.getElementById('single-post-container');
  if (!container) return;

  // Extract post ID from URL parameters (?id=...)
  const urlParams = new URLSearchParams(window.location.search);
  const postId = urlParams.get('id');

  if (!postId) {
    container.innerHTML = `<div class="alert alert-danger">Error: No post ID specified in URL.</div>`;
    return;
  }

  try {
    // 1. Fetch Post Details
    const response = await fetch(`${API_URL}/posts/${postId}`);
    const post = await response.json();

    if (!response.ok) {
      container.innerHTML = `<div class="alert alert-danger">Error: ${post.message}</div>`;
      return;
    }

    const dateStr = new Date(post.createdAt).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const user = getCurrentUser();
    const likesCount = post.likes ? post.likes.length : 0;
    const userHasLiked = user && post.likes && post.likes.includes(user.id);
    
    // Build single post view
    container.innerHTML = `
      <article class="p-4 bg-white rounded shadow-sm border mb-4">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <span class="badge badge-category cat-${post.category}">${post.category}</span>
          <span class="text-muted small">${dateStr}</span>
        </div>
        <h1 class="display-6 fw-bold mb-3">${post.title}</h1>
        <p class="text-muted mb-4 fs-6">Written by <strong>${post.authorName}</strong></p>
        <hr class="my-4">
        <div class="lh-lg text-main fs-5 mb-4" style="white-space: pre-wrap;">${post.content}</div>
        <hr class="my-4">
        
        <div class="d-flex align-items-center gap-3">
          <button id="like-post-btn" class="btn btn-sm like-btn ${userHasLiked ? 'liked' : ''}">
            ❤️ <span id="likes-count-span">${likesCount}</span> Likes
          </button>
          <a href="posts.html" class="btn btn-sm btn-outline-secondary">Back to Posts</a>
        </div>
      </article>
      
      <!-- Comments Section Container -->
      <section class="mt-5">
        <h3 class="mb-4">Comments (<span id="comments-count-title">0</span>)</h3>
        <div id="comments-list-container">
          <!-- Comments will load here -->
        </div>
        
        <!-- Comment Box -->
        <div id="comment-box-container" class="mt-4">
          <!-- Comment Form or Login Prompts -->
        </div>
      </section>
    `;

    // Bind Like Event
    document.getElementById('like-post-btn').addEventListener('click', () => handleLikePost(postId));

    // Load comments and comment form
    loadComments(postId);
    setupCommentForm(postId);

  } catch (error) {
    console.error('Error loading single post:', error);
    container.innerHTML = `<div class="alert alert-danger">Network error loading post details.</div>`;
  }
}

// Like/Unlike API caller
async function handleLikePost(postId) {
  if (!isLoggedIn()) {
    alert('Please log in to like this post.');
    window.location.href = 'login.html';
    return;
  }

  const token = getToken();
  try {
    const response = await fetch(`${API_URL}/posts/${postId}/like`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const data = await response.json();
    if (!response.ok) {
      alert(data.message || 'Error updating like');
      return;
    }

    // Update UI elements
    const btn = document.getElementById('like-post-btn');
    const span = document.getElementById('likes-count-span');
    span.innerText = data.likesCount;

    if (data.isLiked) {
      btn.classList.add('liked');
    } else {
      btn.classList.remove('liked');
    }

  } catch (error) {
    console.error('Error liking post:', error);
  }
}

// Load all comments for the post
async function loadComments(postId) {
  const container = document.getElementById('comments-list-container');
  if (!container) return;

  container.innerHTML = `<div class="spinner-border text-secondary" role="status"></div>`;

  try {
    const response = await fetch(`${API_URL}/comments/${postId}`);
    const comments = await response.json();

    if (!response.ok) {
      container.innerHTML = `<div class="text-danger small">Failed to load comments: ${comments.message}</div>`;
      return;
    }

    document.getElementById('comments-count-title').innerText = comments.length;

    if (comments.length === 0) {
      container.innerHTML = `<p class="text-muted py-3">No comments yet. Be the first to comment!</p>`;
      return;
    }

    const currentUser = getCurrentUser();

    // Loop through comments
    container.innerHTML = comments.map(comment => {
      const dateStr = new Date(comment.createdAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      // Show delete button only if current logged-in user is the comment author
      const isOwner = currentUser && currentUser.id === comment.author;
      const deleteButton = isOwner 
        ? `<button onclick="deleteComment('${comment._id}', '${postId}')" class="btn btn-sm btn-link text-danger p-0 border-0 text-decoration-none">Delete</button>` 
        : '';

      return `
        <div class="comment-card bg-light-subtle">
          <div class="d-flex justify-content-between mb-2">
            <span class="fw-bold text-primary">${comment.authorName}</span>
            <span class="comment-meta">${dateStr}</span>
          </div>
          <p class="mb-2 text-main" style="white-space: pre-wrap;">${comment.commentText}</p>
          <div class="text-end">
            ${deleteButton}
          </div>
        </div>
      `;
    }).join('');

  } catch (error) {
    console.error('Error loading comments:', error);
    container.innerHTML = `<div class="text-danger small">Network error loading comments.</div>`;
  }
}

// Render appropriate comment form (input box if logged in, otherwise login link)
function setupCommentForm(postId) {
  const container = document.getElementById('comment-box-container');
  if (!container) return;

  if (isLoggedIn()) {
    container.innerHTML = `
      <form id="comment-form" class="card p-3 bg-light-subtle">
        <h5 class="mb-3">Leave a Comment</h5>
        <div class="mb-3">
          <textarea id="comment-text-input" class="form-control" rows="3" placeholder="Write your comment here..." required></textarea>
        </div>
        <div class="text-end">
          <button type="submit" class="btn btn-primary btn-sm">Post Comment</button>
        </div>
      </form>
    `;

    // Add submit listener
    document.getElementById('comment-form').addEventListener('submit', (e) => handlePostComment(e, postId));
  } else {
    container.innerHTML = `
      <div class="alert alert-info text-center">
        Please <a href="login.html" class="alert-link">login</a> or <a href="register.html" class="alert-link">register</a> to write a comment.
      </div>
    `;
  }
}

// Send Comment to API
async function handlePostComment(e, postId) {
  e.preventDefault();

  const textInput = document.getElementById('comment-text-input');
  const commentText = textInput.value.trim();
  if (!commentText) return;

  const token = getToken();
  try {
    const response = await fetch(`${API_URL}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ postId, commentText })
    });

    const data = await response.json();
    if (!response.ok) {
      alert(data.message || 'Error posting comment');
      return;
    }

    // Reset textarea, reload list
    textInput.value = '';
    loadComments(postId);

  } catch (error) {
    console.error('Error posting comment:', error);
    alert('Failed to send comment. Please try again.');
  }
}

// Delete comment API caller
window.deleteComment = async function(commentId, postId) {
  if (!confirm('Are you sure you want to delete your comment?')) return;

  const token = getToken();
  try {
    const response = await fetch(`${API_URL}/comments/${commentId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();
    if (!response.ok) {
      alert(data.message || 'Error deleting comment');
      return;
    }

    // Reload comments
    loadComments(postId);

  } catch (error) {
    console.error('Error deleting comment:', error);
    alert('Failed to delete comment. Please try again.');
  }
};

// ==========================================
// 3. CREATE BLOG POST
// ==========================================

function setupCreatePostForm(form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.getElementById('title').value.trim();
    const category = document.getElementById('category').value;
    const content = document.getElementById('content').value.trim();

    if (!title || !category || !content) {
      return showAlert('All fields are required', 'danger');
    }

    const token = getToken();
    try {
      const response = await fetch(`${API_URL}/posts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, category, content })
      });

      const data = await response.json();
      if (!response.ok) {
        return showAlert(data.message || 'Failed to create post', 'danger');
      }

      showAlert('Blog post created successfully! Redirecting...', 'success');
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 1500);

    } catch (error) {
      console.error('Error creating post:', error);
      showAlert('Network error. Please try again.', 'danger');
    }
  });
}

// ==========================================
// 4. EDIT BLOG POST
// ==========================================

async function setupEditPostForm(form) {
  const urlParams = new URLSearchParams(window.location.search);
  const postId = urlParams.get('id');

  if (!postId) {
    showAlert('No post ID specified to edit.', 'danger');
    return;
  }

  // Pre-populate fields
  try {
    const response = await fetch(`${API_URL}/posts/${postId}`);
    const post = await response.json();

    if (!response.ok) {
      showAlert(`Error loading post: ${post.message}`, 'danger');
      return;
    }

    // Verify current user is the owner
    const currentUser = getCurrentUser();
    if (post.author !== currentUser.id) {
      showAlert('Unauthorized. You can only edit your own posts.', 'danger');
      form.querySelector('button[type="submit"]').disabled = true;
      return;
    }

    document.getElementById('title').value = post.title;
    document.getElementById('category').value = post.category;
    document.getElementById('content').value = post.content;

  } catch (error) {
    console.error('Error pre-populating edit form:', error);
    showAlert('Error connecting to the database.', 'danger');
  }

  // Handle submit update
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.getElementById('title').value.trim();
    const category = document.getElementById('category').value;
    const content = document.getElementById('content').value.trim();

    if (!title || !category || !content) {
      return showAlert('All fields are required', 'danger');
    }

    const token = getToken();
    try {
      const response = await fetch(`${API_URL}/posts/${postId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, category, content })
      });

      const data = await response.json();
      if (!response.ok) {
        return showAlert(data.message || 'Failed to update post', 'danger');
      }

      showAlert('Post updated successfully! Redirecting...', 'success');
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 1500);

    } catch (error) {
      console.error('Error updating post:', error);
      showAlert('Network error. Please try again.', 'danger');
    }
  });
}

// ==========================================
// 5. USER DASHBOARD
// ==========================================

async function loadDashboard() {
  const token = getToken();
  const user = getCurrentUser();

  try {
    // 1. Fetch profile/stats to fill statistics counters
    const profileResponse = await fetch(`${API_URL}/auth/profile`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    const profileData = await profileResponse.json();

    if (!profileResponse.ok) {
      showAlert('Session expired. Please log in again.', 'danger');
      logout();
      return;
    }

    // Set numbers
    document.getElementById('stat-total-posts').innerText = profileData.stats?.postsCount || 0;
    document.getElementById('stat-total-comments').innerText = profileData.stats?.commentsCount || 0;

    // 2. Fetch posts created by the user
    const postsResponse = await fetch(`${API_URL}/posts?author=${user.id}&limit=100`); // Fetch all user posts without strict limits
    const postsData = await postsResponse.json();

    const postsListContainer = document.getElementById('dashboard-posts-list');
    
    if (!postsResponse.ok) {
      postsListContainer.innerHTML = `<tr><td colspan="5" class="text-danger text-center">Error fetching posts</td></tr>`;
      return;
    }

    if (postsData.posts.length === 0) {
      postsListContainer.innerHTML = `
        <tr>
          <td colspan="5" class="text-center py-4 text-muted">
            You haven't written any posts yet. <a href="create-post.html">Write your first post!</a>
          </td>
        </tr>
      `;
      return;
    }

    // Render posts table
    postsListContainer.innerHTML = postsData.posts.map((post, index) => {
      const dateStr = new Date(post.createdAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
      const likesCount = post.likes ? post.likes.length : 0;

      return `
        <tr>
          <td>${index + 1}</td>
          <td><a href="post.html?id=${post._id}" class="fw-semibold text-decoration-none text-dark hover-primary">${post.title}</a></td>
          <td><span class="badge badge-category cat-${post.category}">${post.category}</span></td>
          <td>${dateStr} (❤️ ${likesCount})</td>
          <td>
            <div class="btn-group gap-1">
              <a href="edit-post.html?id=${post._id}" class="btn btn-sm btn-outline-secondary">Edit</a>
              <button onclick="deletePost('${post._id}')" class="btn btn-sm btn-outline-danger">Delete</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

  } catch (error) {
    console.error('Error loading dashboard:', error);
    showAlert('Error loading dashboard data.', 'danger');
  }
}

// Delete post API caller
window.deletePost = async function(postId) {
  if (!confirm('Warning: Deleting this post will also delete all of its comments. Are you sure you want to proceed?')) {
    return;
  }

  const token = getToken();
  try {
    const response = await fetch(`${API_URL}/posts/${postId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();
    if (!response.ok) {
      alert(data.message || 'Error deleting post');
      return;
    }

    // Reload dashboard stats and posts list
    loadDashboard();

  } catch (error) {
    console.error('Error deleting post:', error);
    alert('Failed to delete post.');
  }
};
