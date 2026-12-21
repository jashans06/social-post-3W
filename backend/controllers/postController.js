const mongoose = require("mongoose");
const Post = require("../models/PostModel");

// Create a post with optional text and an optional uploaded image.
const createPost = async (req, res) => {
  const rawText = req.body ? req.body.text : undefined;

  if (rawText !== undefined && typeof rawText !== "string") {
    return res.status(400).json({ message: "Post text must be a string" });
  }

  const text = typeof rawText === "string" ? rawText.trim() : "";

  if (!text && !req.file) {
    return res
      .status(400)
      .json({ message: "Provide text or an image to create a post" });
  }

  const image = req.file
    ? `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`
    : "";

  try {
    const post = await Post.create({
      user: req.user._id,
      username: req.user.username,
      text,
      image,
    });

    return res.status(201).json(post);
  } catch (error) {
    console.error("Post creation failed:", error.message);
    return res.status(500).json({ message: "Unable to create post" });
  }
};

// Return the newest posts with pagination details.
const getPosts = async (req, res) => {
  const parsePositiveInteger = (value, defaultValue) => {
    if (value === undefined) {
      return defaultValue;
    }

    if (typeof value !== "string" || value.trim() === "") {
      return null;
    }

    const parsedValue = Number(value);
    return Number.isInteger(parsedValue) && parsedValue > 0
      ? parsedValue
      : null;
  };

  const page = parsePositiveInteger(req.query.page, 1);
  const requestedLimit = parsePositiveInteger(req.query.limit, 5);

  if (page === null || requestedLimit === null) {
    return res
      .status(400)
      .json({ message: "Page and limit must be positive integers" });
  }

  const limit = Math.min(requestedLimit, 20);
  const skip = (page - 1) * limit;

  try {
    const [posts, totalPosts] = await Promise.all([
      Post.find()
        .select("user username text image likes comments createdAt")
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Post.countDocuments(),
    ]);

    const totalPages = Math.ceil(totalPosts / limit);

    return res.json({
      posts,
      currentPage: page,
      totalPages,
      totalPosts,
      hasMore: page < totalPages,
    });
  } catch (error) {
    console.error("Fetching posts failed:", error.message);
    return res.status(500).json({ message: "Unable to fetch posts" });
  }
};

// Add or remove the current user's username from a post's likes.
const toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const username = req.user.username;
    const likeIndex = post.likes.indexOf(username);

    if (likeIndex >= 0) {
      post.likes.splice(likeIndex, 1);
    } else {
      post.likes.push(username);
    }

    await post.save();
    return res.json(post);
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Post not found" });
    }

    console.error("Updating post like failed:", error.message);
    return res.status(500).json({ message: "Unable to update like" });
  }
};

// Add a comment from the current user to a post.
const addComment = async (req, res) => {
  const body = req.body || {};
  const text = typeof body.text === "string" ? body.text.trim() : "";

  if (!text) {
    return res.status(400).json({ message: "Comment text is required" });
  }

  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    post.comments.push({
      username: req.user.username,
      text,
      createdAt: new Date(),
    });

    await post.save();
    return res.json(post);
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Post not found" });
    }

    console.error("Adding post comment failed:", error.message);
    return res.status(500).json({ message: "Unable to add comment" });
  }
};

// Delete a post only when it belongs to the authenticated user.
const deletePost = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid post id" });
  }

  try {
    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.user.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "You can only delete your own posts" });
    }

    await post.deleteOne();
    return res.json({ message: "Post deleted", id: post._id });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid post id" });
    }

    console.error("Deleting post failed:", error.message);
    return res.status(500).json({ message: "Unable to delete post" });
  }
};

module.exports = { createPost, getPosts, toggleLike, addComment, deletePost };