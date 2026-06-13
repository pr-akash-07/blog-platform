// server/models/Post.js
const mongoose = require('mongoose');

// Define the schema for a Blog Post
const postSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Blog title is required'],
    trim: true,
    minlength: [5, 'Title must be at least 5 characters long']
  },
  content: {
    type: String,
    required: [true, 'Blog content is required']
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Establishes a link to the User model
    required: true
  },
  authorName: {
    type: String, // Store the author's name directly for simple queries without complex DB joins
    required: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Technology', 'Lifestyle', 'Travel', 'Food', 'Education', 'Other'] // Restricts to these categories
  },
  likes: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User' // List of users who have liked this post
    }
  ],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Export the Post model
module.exports = mongoose.model('Post', postSchema);
