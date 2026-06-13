// server/routes/auth.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');

// POST /api/auth/register - Register a new user
router.post('/register', authController.register);

// POST /api/auth/login - Log in an existing user
router.post('/login', authController.login);

// GET /api/auth/profile - Get user profile info (Protected Route)
router.get('/profile', authMiddleware, authController.getProfile);

module.exports = router;
