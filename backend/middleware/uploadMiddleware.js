const multer = require("multer");

// Keep uploaded images in memory so they can be stored as base64 data.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (file.mimetype && file.mimetype.startsWith("image/")) {
      return callback(null, true);
    }

    return callback(new Error("Only image files are allowed"));
  },
});

// Convert upload errors into JSON responses instead of Express error pages.
const uploadImage = (req, res, next) => {
  upload.single("image")(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ message: "Image must be 2 MB or smaller" });
    }

    if (error.message === "Only image files are allowed") {
      return res.status(400).json({ message: error.message });
    }

    if (error instanceof multer.MulterError) {
      return res.status(400).json({ message: "Invalid image upload" });
    }

    console.error("Image upload failed:", error.message);
    return res.status(500).json({ message: "Unable to upload image" });
  });
};

module.exports = uploadImage;