require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const postRoutes = require("./routes/postRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

const clientOrigin = process.env.CLIENT_URL
  ? new URL(process.env.CLIENT_URL).origin
  : "*";

// Use the configured frontend origin, or allow all origins during development.
app.use(cors({ origin: clientOrigin }));
app.use(express.json({ limit: "5mb" }));

// Mount account signup and login endpoints.
app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);

// Confirm that the API is running.
app.get("/", (req, res) => {
  res.json({ message: "API running" });
});

// Return JSON for routes that are not defined.
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Keep unexpected server errors in a consistent JSON format.
app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  console.error("Unhandled server error:", error.message);
  const statusCode =
    Number.isInteger(error.status) && error.status >= 400 && error.status < 600
      ? error.status
      : 500;
  const message =
    error.type === "entity.parse.failed"
      ? "Invalid JSON request body"
      : statusCode >= 500
        ? "Internal server error"
        : error.message || "Request failed";

  return res.status(statusCode).json({ message });
});

// Start the server after connecting to MongoDB.
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
