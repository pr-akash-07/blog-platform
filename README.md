# DevBlog - Beginner-Friendly Blog Platform with Comments

Welcome to **DevBlog**! This is a simple, full-stack blogging platform developed as an educational project for learning full-stack web development. The codebase is organized cleanly, using basic, well-commented JavaScript and HTML files that are easy for beginners to understand.

---

## 🚀 Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript, and Bootstrap 5 (responsive UI, dynamic styles, and dark mode).
- **Backend**: Node.js and Express.js (REST API, JWT session validation, routing, and controllers).
- **Database**: MongoDB with Mongoose (schemas, relations, and CRUD operations).

---

## 📂 Project Structure

```
blog-platform/
├── client/                     # Frontend static files served by Express
│   ├── index.html              # Home Page (welcome banner, search, recent posts)
│   ├── posts.html              # Blog Listing Page (pagination, filters)
│   ├── post.html               # Single Blog Page (full post text, likes, comments)
│   ├── login.html              # Login Page
│   ├── register.html           # Registration Page
│   ├── dashboard.html          # Author Dashboard (user stats, edit/delete table)
│   ├── create-post.html        # Publish Post Form
│   ├── edit-post.html          # Update Post Form
│   ├── profile.html            # Profile Page (user details and metrics)
│   ├── css/
│   │   └── style.css           # Styling system & dark mode rules
│   └── js/
│       ├── main.js             # Shared JS (token handling, dynamic navbar, dark mode)
│       ├── auth.js             # Auth JS (forms validation, profile loading)
│       └── app.js              # Blog App JS (post CRUD events, commenting, pagination)
├── server/                     # Backend API server code
│   ├── models/                 # Database Schema definitions
│   │   ├── User.js             # User accounts schema
│   │   ├── Post.js             # Blog posts schema
│   │   └── Comment.js          # Comments schema
│   ├── routes/                 # Express Router endpoint groups
│   │   ├── auth.js             # Auth endpoints
│   │   ├── posts.js            # Posts endpoints
│   │   └── comments.js         # Comments endpoints
│   ├── controllers/            # Controller logic for endpoints
│   │   ├── authController.js   # User register, login, profile logic
│   │   ├── postController.js   # Posts CRUD, search, category filter, likes
│   │   └── commentController.js# Comments CRUD logic
│   ├── middleware/
│   │   └── auth.js             # Protected routes JWT validator middleware
│   └── server.js               # Entrypoint file (connects DB & starts listening)
├── .env                        # Environment Configuration (ports, database, secrets)
├── package.json                # Project dependencies and script runner
└── README.md                   # This file
```

---

## 🛠️ Installation & Setup

Follow these simple steps to run the application locally on your computer:

### 1. Prerequisites
Ensure you have the following installed on your machine:
- **Node.js** (v18 or higher recommended)
- **MongoDB** (running locally on port 27017 or a MongoDB Atlas cloud URI)

### 2. Install Dependencies
Open your terminal inside the `blog-platform` folder and run:
```bash
npm install
```

### 3. Environment Configuration
Check the `.env` file in the root directory. It contains configuration settings for the database connection and token encryption:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/blog-platform
JWT_SECRET=beginner_blog_secret_key_2026
```

### 4. Start MongoDB
Ensure your local MongoDB instance is started. On Windows, you can start the MongoDB service or run:
```bash
mongod
```

### 5. Run the Server
Start the development server with:
```bash
npm run dev
```
*(Or use `npm start` to run without automatic reload).*

Once the server prints `Connected to MongoDB successfully!`, open your browser and go to:
👉 **[http://localhost:5000](http://localhost:5000)**

---

## 📡 API Endpoints Reference

### Authentication (Public & Protected)
| Method | Endpoint | Description | Protected |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/register` | Create user account, hash password, return JWT | No |
| **POST** | `/api/auth/login` | Validate credentials, return signed JWT | No |
| **GET** | `/api/auth/profile` | Retrieve logged-in user profile & dashboard stats | **Yes** |

### Blog Posts (Public & Protected CRUD)
| Method | Endpoint | Description | Protected |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/posts` | Fetch posts (supports search, category, author, pagination) | No |
| **GET** | `/api/posts/:id` | Fetch full details for a single blog post | No |
| **POST** | `/api/posts` | Create a new blog post | **Yes** |
| **PUT** | `/api/posts/:id` | Edit details of a post (author only) | **Yes** |
| **DELETE** | `/api/posts/:id` | Delete a post and its comments (author only) | **Yes** |
| **POST** | `/api/posts/:id/like` | Toggle a post like | **Yes** |

### Comments (Public & Protected)
| Method | Endpoint | Description | Protected |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/comments/:postId` | Fetch all comments on a post (oldest first) | No |
| **POST** | `/api/comments` | Add a new comment to a post | **Yes** |
| **DELETE** | `/api/comments/:id` | Delete comment (comment author only) | **Yes** |

---

## 💡 Key Design Decisions & Code Explanation

1. **Database Schema Mapping**:
   - `Comment` objects reference the `Post` schema. If a Post is deleted via `DELETE /api/posts/:id`, the controller automatically executes `Comment.deleteMany({ post: id })` to clean up orphans.
   - We store the author's username (`authorName`) directly inside `Post` and `Comment` models alongside their object references. This allows quick page listings without needing heavy Mongoose `.populate()` database operations.
2. **State Management**:
   - We store JWT authorization tokens inside the browser's `localStorage` as `blog_token`.
   - On the client side, the JWT token payload is parsed using standard Base64 decoding (`window.atob`) inside `main.js` to read user metrics and authentication expiration values.
3. **Responsive Aesthetic (Bootstrap 5)**:
   - A single stylesheet (`style.css`) contains clean Indigo theme rules, light/dark mode variables, and micro-transition transforms.
   - Using CSS custom properties (variables), changing `data-theme` on the `<html>` element dynamically swaps the color palette instantly.
