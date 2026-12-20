const jwt = require("jsonwebtoken");
const User = require("../models/UserModel");

// Verify the bearer token and attach the matching user to the request.
const protect = async (req, res, next) => {
  const authorization = req.headers.authorization;
  const tokenMatch =
    typeof authorization === "string"
      ? authorization.match(/^Bearer\s+(.+)$/i)
      : null;

  if (!tokenMatch) {
    return res.status(401).json({ message: "Authentication token required" });
  }

  let decoded;

  try {
    decoded = jwt.verify(tokenMatch[1], process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  try {
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    req.user = user;
    return next();
  } catch (error) {
    console.error("Authentication lookup failed:", error.message);
    return res.status(500).json({ message: "Unable to verify user" });
  }
};

module.exports = { protect };