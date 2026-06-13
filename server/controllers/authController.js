// server/controllers/authController.js
const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// 1. REGISTER A NEW USER
exports.register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Simple validation: check if all fields are provided
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Validation: password length
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    // Check if the username is already taken
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: 'Username is already taken' });
    }

    // Check if the email is already registered
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({ message: 'Email is already registered' });
    }

    // Hash the password (encrypt it) so it's not stored in plain text
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create a new user object
    const newUser = new User({
      username,
      email,
      password: hashedPassword
    });

    // Save the user to the database
    await newUser.save();

    // Create a JSON Web Token (JWT) so the user is logged in automatically after registering
    const token = jwt.sign(
      { id: newUser._id, username: newUser.username },
      process.env.JWT_SECRET || 'beginner_blog_secret_key_2026',
      { expiresIn: '24h' } // Token expires in 24 hours
    );

    // Send back the token and user information (excluding password)
    res.status(201).json({
      message: 'User registered successfully!',
      token,
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// 2. LOGIN USER
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Simple validation: check if email and password are provided
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find the user by their email
    const user = await User.findOne({ email });
    if (!user) {
      // Return a generic error message for security reasons
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Compare the entered password with the hashed password in the database
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Create a JSON Web Token (JWT)
    const token = jwt.sign(
      { id: user._id, username: user.username },
      process.env.JWT_SECRET || 'beginner_blog_secret_key_2026',
      { expiresIn: '24h' }
    );

    // Send back the token and user details
    res.json({
      message: 'Login successful!',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// 3. GET USER PROFILE (Protected Route)
exports.getProfile = async (req, res) => {
  try {
    // Find the user using the ID attached to the request by the auth middleware
    const user = await User.findById(req.user.id).select('-password'); // Exclude password from the query results
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Query stats: count posts and comments created by this user
    const postCount = await Post.countDocuments({ author: req.user.id });
    const commentCount = await Comment.countDocuments({ author: req.user.id });

    // Combine user info with stats
    res.json({
      _id: user._id,
      username: user.username,
      email: user.email,
      createdAt: user.createdAt,
      stats: {
        postsCount: postCount,
        commentsCount: commentCount
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error retrieving profile' });
  }
};
