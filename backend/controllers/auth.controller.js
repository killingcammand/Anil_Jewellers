import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sendEmail } from "../lib/sendEmail.js";
import dotenv from "dotenv";
import { verifyRealEmail } from "../lib/realEmail.js";
import redis from "../lib/redis.js";

dotenv.config();



// Token utilities
const generateAccessToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: "15m",
  });
};

const generateRefreshToken = (userId) => {
  return jwt.sign({ userId }, process.env.REFRESH_SECRET, {
    expiresIn: "7d",
  });
};

// Signup controller
export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

       // ✅ Check if email is real
    const { isValid } = await verifyRealEmail(email);
    if (!isValid) {
      return res.status(400).json({ message: "Invalid or undeliverable email address." });
    }
    const strongPasswordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,}$/;

if (!strongPasswordRegex.test(password)) {
  return res.status(400).json({
    message:
      "Password must be at least 8 characters long and include uppercase, lowercase, and a number.",
  });
}

    
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

const emailToken = jwt.sign(
  { userId: user._id },
  process.env.EMAIL_SECRET,
  { expiresIn: "1d" }
);

const verifyURL = `http://localhost:5005/api/auth/verify-email?token=${emailToken}`;
console.log(`Verify here: ${verifyURL}`);

await sendEmail(
  user.email,
  "Verify Your Email",
  `<h2>Hello ${user.name}</h2>
  <p>Please verify your email by clicking the link below:</p>
  <a href="${verifyURL}">Verify Email</a>`
);



    res.status(201).json({ message: "User created", userId: user._id });
  } catch (err) {
    res.status(500).json({ message: "Signup failed", error: err.message });
  }
};

// Login controller
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");
     if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
if (!user.isVerified) {
  return res.status(401).json({ message: "Please verify your email" });
}    
    const isMatch = await bcrypt.compare(password, user.password);
  
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);
await redis.set(user._id.toString(), refreshToken, "EX", 7 * 24 * 60 * 60); // 7 days

    // Optionally save refresh token to DB or Redis

    res
      .cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "Strict",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      })
      .json({ accessToken });
  } catch (err) {
    res.status(500).json({ message: "Login failed", error: err.message });
  }
};

// Logout controller
export const logout = async (req, res) => {
  try {
await redis.del(req.userId); // Invalidate token

res.clearCookie("refreshToken").json({ message: "Logged out" });    // Optionally invalidate token from Redis or DB
    res.json({ message: "Logged out" });
  } catch (err) {
    res.status(500).json({ message: "Logout failed", error: err.message });
  }
};

// Refresh token
export const refreshToken = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ message: "No token" });

    const decoded = jwt.verify(token, process.env.REFRESH_SECRET);
    const userId = decoded.userId;

    // ✅ Compare with token in Redis
    const storedToken = await redis.get(userId);
    if (storedToken !== token) {
      return res.status(403).json({ message: "Invalid or reused token" });
    }

    const newAccessToken = generateAccessToken(userId);
    res.json({ accessToken: newAccessToken });
  } catch (err) {
    res.status(403).json({ message: "Invalid refresh token", error: err.message });
  }
};


// Get profile
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Failed to get profile", error: err.message });
  }
};
//verify-Email
export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;
    const decoded = jwt.verify(token, process.env.EMAIL_SECRET);

    const user = await User.findByIdAndUpdate(
      decoded.userId,
      { isVerified: true, verifiedAt: new Date() },
      { new: true }
    );

    res.send(`<h2>Email verified for ${user.email}</h2>`);
  } catch (err) {
    res.status(400).json({ message: "Invalid or expired token" });
  }
};



