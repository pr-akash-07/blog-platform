// server/models/Comment.js
const mongoose = require('mongoose');

// Define the schema for a Comment on a Blog Post
const commentSchema = new mongoose.Schema({
  commentText: {
    type: String,
    required: [true, 'Comment text cannot be empty'],
    trim: true
  },
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post', // Connects the comment to a specific Blog Post
    required: true
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Connects the comment to the user who wrote it
    required: true
  },
  authorName: {
    type: String, // Store the author's username for quick display
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now // Date Posted
  }
});

// Export the Comment model
module.exports = mongoose.model('Comment', commentSchema);
