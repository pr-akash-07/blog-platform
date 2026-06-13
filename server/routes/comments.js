// server/routes/comments.js
const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const authMiddleware = require('../middleware/auth');

// GET /api/comments/:postId - Get all comments for a post (public route)
router.get('/:postId', commentController.getCommentsByPost);

// POST /api/comments - Add a new comment (protected route)
router.post('/', authMiddleware, commentController.addComment);

// DELETE /api/comments/:id - Delete a comment (protected route, owner only)
router.delete('/:id', authMiddleware, commentController.deleteComment);

module.exports = router;
