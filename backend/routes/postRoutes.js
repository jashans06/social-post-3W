const express = require("express");
const {
  createPost,
  getPosts,
  toggleLike,
  addComment,
} = require("../controllers/postController");
const { protect } = require("../middleware/authMiddleware");
const uploadImage = require("../middleware/uploadMiddleware");

const router = express.Router();

router.get("/", protect, getPosts);
router.post("/", protect, uploadImage, createPost);
router.put("/:id/like", protect, toggleLike);
router.post("/:id/comment", protect, addComment);

module.exports = router;
