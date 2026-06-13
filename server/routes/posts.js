// server/routes/posts.js
const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const authMiddleware = require('../middleware/auth');

// GET /api/posts - Get all posts (public route)
router.get('/', postController.getPosts);

// GET /api/posts/:id - Get a single post by ID (public route)
router.get('/:id', postController.getPostById);

// POST /api/posts - Create a new post (protected route)
router.post('/', authMiddleware, postController.createPost);

// PUT /api/posts/:id - Update an existing post (protected route, owner only)
router.put('/:id', authMiddleware, postController.updatePost);

// DELETE /api/posts/:id - Delete a post (protected route, owner only)
router.delete('/:id', authMiddleware, postController.deletePost);

// POST /api/posts/:id/like - Like or unlike a post (protected route)
router.post('/:id/like', authMiddleware, postController.likePost);

module.exports = router;
