// server/middleware/auth.js
const jwt = require('jsonwebtoken');

// Middleware function to verify JWT tokens
const authMiddleware = (req, res, next) => {
  // Get token from the request header (Authorization: Bearer <token>)
  const authHeader = req.header('Authorization');
  
  if (!authHeader) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  // Check if it starts with "Bearer "
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Invalid token format. Must be Bearer <token>.' });
  }

  // Extract the token part
  const token = authHeader.split(' ')[1];

  try {
    // Verify token using secret key
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'beginner_blog_secret_key_2026');
    
    // Attach the user info to the request object so routes can access it
    // The decoded object will contain user id (e.g., decoded.id)
    req.user = decoded;
    
    // Continue to the next middleware or route handler
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid or expired token.' });
  }
};

module.exports = authMiddleware;
