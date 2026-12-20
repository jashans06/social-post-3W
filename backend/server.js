require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const postRoutes = require("./routes/postRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Allow requests from any origin and accept JSON request bodies up to 5 MB.
app.use(cors());
app.use(express.json({ limit: "5mb" }));

// Mount account signup and login endpoints.
app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);

// Confirm that the API is running.
app.get("/", (req, res) => {
  res.json({ message: "API running" });
});

// Start the server after connecting to MongoDB.
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
