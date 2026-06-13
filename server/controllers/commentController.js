// server/controllers/commentController.js
const Comment = require('../models/Comment');
const Post = require('../models/Post');

// 1. GET ALL COMMENTS FOR A SPECIFIC POST (Public Route)
exports.getCommentsByPost = async (req, res) => {
  try {
    const { postId } = req.params;

    // Fetch comments for the given post ID and sort by oldest first (standard for reading conversation thread)
    const comments = await Comment.find({ post: postId }).sort({ createdAt: 1 });

    res.json(comments);
  } catch (error) {
    console.error('Error fetching comments:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid post ID format' });
    }
    res.status(500).json({ message: 'Server error retrieving comments' });
  }
};

// 2. ADD A COMMENT TO A POST (Protected Route)
exports.addComment = async (req, res) => {
  try {
    const { postId, commentText } = req.body;

    // Simple validation
    if (!postId || !commentText) {
      return res.status(400).json({ message: 'Post ID and comment text are required' });
    }

    // Check if the target blog post exists
    const postExists = await Post.findById(postId);
    if (!postExists) {
      return res.status(404).json({ message: 'Cannot comment: Post not found' });
    }

    // Create a new comment, setting user info from JWT payload
    const newComment = new Comment({
      commentText,
      post: postId,
      author: req.user.id,
      authorName: req.user.username // Stored in JWT payload
    });

    await newComment.save();

    res.status(201).json({
      message: 'Comment added successfully!',
      comment: newComment
    });

  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({ message: 'Server error adding comment' });
  }
};

// 3. DELETE A COMMENT (Protected Route, Owner Only)
exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Check if the logged-in user is the author of this comment
    if (comment.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized. You can only delete your own comments.' });
    }

    await Comment.findByIdAndDelete(req.params.id);

    res.json({ message: 'Comment deleted successfully!' });

  } catch (error) {
    console.error('Error deleting comment:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid comment ID format' });
    }
    res.status(500).json({ message: 'Server error deleting comment' });
  }
};
