const express = require("express");
const { createPost } = require("../controllers/postController");
const { protect } = require("../middleware/authMiddleware");
const uploadImage = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post("/", protect, uploadImage, createPost);

module.exports = router;
