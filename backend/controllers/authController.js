const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/UserModel");

// Return the public user fields with a signed token.
const createAuthResponse = (user, message) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  return {
    message,
    token,
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
  };
};

// Register a new user account.
const signup = async (req, res) => {
  const { username, email, password } = req.body || {};

  if (!username || !email || !password) {
    return res
      .status(400)
      .json({ message: "Username, email and password are required" });
  }

  if (typeof password !== "string" || password.length < 6) {
    return res
      .status(400)
      .json({ message: "Password must be at least 6 characters" });
  }

  const cleanUsername = typeof username === "string" ? username.trim() : "";
  const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (!cleanUsername || !cleanEmail) {
    return res
      .status(400)
      .json({ message: "Username, email and password are required" });
  }

  try {
    const existingUser = await User.findOne({
      $or: [{ email: cleanEmail }, { username: cleanUsername }],
    });

    if (existingUser) {
      return res
        .status(409)
        .json({ message: "Email or username already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: cleanUsername,
      email: cleanEmail,
      password: hashedPassword,
    });

    return res
      .status(201)
      .json(createAuthResponse(user, "Signup successful"));
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ message: "Email or username already exists" });
    }

    console.error("Signup failed:", error.message);
    return res.status(500).json({ message: "Unable to create account" });
  }
};

// Log in an existing user account.
const login = async (req, res) => {
  const { email, password } = req.body || {};
  const invalidCredentials = () =>
    res.status(401).json({ message: "Invalid email or password" });

  if (typeof email !== "string" || typeof password !== "string") {
    return invalidCredentials();
  }

  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return invalidCredentials();
    }

    return res.json(createAuthResponse(user, "Login successful"));
  } catch (error) {
    console.error("Login failed:", error.message);
    return res.status(500).json({ message: "Unable to log in" });
  }
};

module.exports = { signup, login };