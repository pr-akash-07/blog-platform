// server/controllers/postController.js
const Post = require('../models/Post');
const Comment = require('../models/Comment');

// 1. GET ALL POSTS (with search, category filter, and pagination)
exports.getPosts = async (req, res) => {
  try {
    const { search, category, author, page, limit } = req.query;

    // Create a query object
    const query = {};

    // If there is a search query, search the title (case-insensitive regex)
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    // If there is a category filter, check it
    if (category && category !== 'All') {
      query.category = category;
    }

    // If there is an author filter, check it
    if (author) {
      query.author = author;
    }

    // Setup pagination defaults
    const currentPage = parseInt(page) || 1;
    const itemsPerPage = parseInt(limit) || 6;
    const skip = (currentPage - 1) * itemsPerPage;

    // Get total count of matching posts for frontend pagination calculations
    const totalPosts = await Post.countDocuments(query);

    // Fetch the posts, sort by newest first, skip and limit for pagination
    const posts = await Post.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(itemsPerPage);

    // Send the posts and pagination details back
    res.json({
      posts,
      totalPages: Math.ceil(totalPosts / itemsPerPage),
      currentPage,
      totalPosts
    });

  } catch (error) {
    console.error('Error fetching posts:', error);
    res.status(500).json({ message: 'Server error retrieving posts' });
  }
};

// 2. GET A SINGLE POST BY ID
exports.getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.json(post);
  } catch (error) {
    console.error('Error fetching single post:', error);
    // If the ID format is invalid, Mongoose throws a CastError
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid post ID format' });
    }
    res.status(500).json({ message: 'Server error retrieving the post' });
  }
};

// 3. CREATE A NEW POST (Protected Route)
exports.createPost = async (req, res) => {
  try {
    const { title, content, category } = req.body;

    // Simple validations
    if (!title || !content || !category) {
      return res.status(400).json({ message: 'Title, content, and category are required' });
    }

    // Create a new post, setting the author details from the JWT payload (req.user)
    const newPost = new Post({
      title,
      content,
      category,
      author: req.user.id,
      authorName: req.user.username // Stored in the JWT payload during login
    });

    await newPost.save();

    res.status(201).json({
      message: 'Post created successfully!',
      post: newPost
    });

  } catch (error) {
    console.error('Error creating post:', error);
    res.status(500).json({ message: 'Server error creating the post' });
  }
};

// 4. UPDATE A POST (Protected Route, Owner Only)
exports.updatePost = async (req, res) => {
  try {
    const { title, content, category } = req.body;

    // Find the post first
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if the logged-in user is the author of this post
    // Note: post.author is an ObjectId, so we convert it to a string for comparison
    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized. You can only edit your own posts.' });
    }

    // Update fields if they are provided
    if (title) post.title = title;
    if (content) post.content = content;
    if (category) post.category = category;

    await post.save();

    res.json({
      message: 'Post updated successfully!',
      post
    });

  } catch (error) {
    console.error('Error updating post:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid post ID format' });
    }
    res.status(500).json({ message: 'Server error updating the post' });
  }
};

// 5. DELETE A POST (Protected Route, Owner Only)
exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if the logged-in user is the author of this post
    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized. You can only delete your own posts.' });
    }

    // Delete the post
    await Post.findByIdAndDelete(req.params.id);

    // Delete all comments that were made on this post
    await Comment.deleteMany({ post: req.params.id });

    res.json({ message: 'Post and its comments deleted successfully!' });

  } catch (error) {
    console.error('Error deleting post:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid post ID format' });
    }
    res.status(500).json({ message: 'Server error deleting the post' });
  }
};

// 6. LIKE/UNLIKE A POST (Protected Route)
exports.likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const userId = req.user.id;

    // Check if the user has already liked this post
    const likeIndex = post.likes.indexOf(userId);

    if (likeIndex === -1) {
      // User has not liked this post yet, so add the user's ID (like)
      post.likes.push(userId);
      await post.save();
      return res.json({ message: 'Post liked!', likesCount: post.likes.length, isLiked: true });
    } else {
      // User already liked it, so remove their ID (unlike)
      post.likes.splice(likeIndex, 1);
      await post.save();
      return res.json({ message: 'Post unliked!', likesCount: post.likes.length, isLiked: false });
    }

  } catch (error) {
    console.error('Error liking post:', error);
    res.status(500).json({ message: 'Server error while liking post' });
  }
};
