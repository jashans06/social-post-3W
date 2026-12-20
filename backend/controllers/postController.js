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

module.exports = { createPost };