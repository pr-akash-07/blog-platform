// server/models/User.js
const mongoose = require('mongoose');

// Define the schema (structure) for a User
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true, // No two users can have the same username
    trim: true,   // Removes leading/trailing spaces
    minlength: [3, 'Username must be at least 3 characters long']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true, // No two users can register with the same email
    trim: true,
    lowercase: true, // Saves email in lowercase
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters long']
  },
  createdAt: {
    type: Date,
    default: Date.now // Automatically sets the date when created
  }
});

// Export the User model so it can be used in other files
module.exports = mongoose.model('User', userSchema);
