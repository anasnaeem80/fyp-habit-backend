// const express = require("express");
// const router = express.Router();
// const jwt = require("jsonwebtoken");
// const User = require("../models/User");

// // Generate JWT Token
// const generateToken = (id) => {
//   return jwt.sign({ id }, process.env.JWT_SECRET || "deepmotive_secret_key", {
//     expiresIn: "30d",
//   });
// };

// // @route   POST /api/auth/signup
// // @desc    Register a new user
// // @access  Public
// router.post("/signup", async (req, res) => {
//   try {
//     const { displayName, email, password } = req.body;

//     // Check if user exists
//     const userExists = await User.findOne({ email });
//     if (userExists) {
//       return res.status(400).json({ 
//         success: false, 
//         error: "Email already in use" 
//       });
//     }

//     // Create user
//     const user = await User.create({
//       displayName,
//       email,
//       password,
//     });

//     // Generate token
//     const token = generateToken(user._id);

//     res.status(201).json({
//       success: true,
//       token,
//       user: {
//         id: user._id,
//         displayName: user.displayName,
//         email: user.email,
//         photoURL: user.photoURL,
//         provider: user.provider,
//         createdAt: user.createdAt,
//       },
//     });
//   } catch (error) {
//     console.error("Signup error:", error);
//     res.status(500).json({ 
//       success: false, 
//       error: error.message || "Server error" 
//     });
//   }
// });

// // @route   POST /api/auth/login
// // @desc    Login user
// // @access  Public
// router.post("/login", async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     // Check for user with password field selected
//     const user = await User.findOne({ email }).select("+password");
    
//     if (!user) {
//       return res.status(401).json({ 
//         success: false, 
//         error: "Invalid email or password" 
//       });
//     }

//     // Check password
//     const isMatch = await user.comparePassword(password);
//     if (!isMatch) {
//       return res.status(401).json({ 
//         success: false, 
//         error: "Invalid email or password" 
//       });
//     }

//     // Generate token
//     const token = generateToken(user._id);

//     res.json({
//       success: true,
//       token,
//       user: {
//         id: user._id,
//         displayName: user.displayName,
//         email: user.email,
//         photoURL: user.photoURL,
//         provider: user.provider,
//         createdAt: user.createdAt,
//       },
//     });
//   } catch (error) {
//     console.error("Login error:", error);
//     res.status(500).json({ 
//       success: false, 
//       error: error.message || "Server error" 
//     });
//   }
// });

// // @route   POST /api/auth/google
// // @desc    Login/Register with Google
// // @access  Public
// router.post("/google", async (req, res) => {
//   try {
//     const { email, displayName, photoURL, googleId } = req.body;

//     // Check if user exists
//     let user = await User.findOne({ email });

//     if (!user) {
//       // Create new user
//       user = await User.create({
//         displayName,
//         email,
//         password: googleId + process.env.JWT_SECRET, // Random password
//         photoURL,
//         provider: "google",
//         googleId,
//       });
//     }

//     // Generate token
//     const token = generateToken(user._id);

//     res.json({
//       success: true,
//       token,
//       user: {
//         id: user._id,
//         displayName: user.displayName,
//         email: user.email,
//         photoURL: user.photoURL,
//         provider: user.provider,
//         createdAt: user.createdAt,
//       },
//     });
//   } catch (error) {
//     console.error("Google auth error:", error);
//     res.status(500).json({ 
//       success: false, 
//       error: error.message || "Server error" 
//     });
//   }
// });

// // @route   POST /api/auth/reset-password
// // @desc    Reset password (simplified - in production use email service)
// // @access  Public
// router.post("/reset-password", async (req, res) => {
//   try {
//     const { email } = req.body;

//     const user = await User.findOne({ email });
//     if (!user) {
//       return res.status(404).json({ 
//         success: false, 
//         error: "Email not found" 
//       });
//     }

//     // In production, send email with reset link
//     // For now, just return success
//     res.json({
//       success: true,
//       message: "Password reset email sent!",
//     });
//   } catch (error) {
//     console.error("Reset password error:", error);
//     res.status(500).json({ 
//       success: false, 
//       error: error.message || "Server error" 
//     });
//   }
// });

// // @route   GET /api/auth/me
// // @desc    Get current user
// // @access  Private
// router.get("/me", async (req, res) => {
//   try {
//     // Get token from header
//     const token = req.headers.authorization?.split(" ")[1];
//     if (!token) {
//       return res.status(401).json({ 
//         success: false, 
//         error: "Not authorized" 
//       });
//     }

//     // Verify token
//     const decoded = jwt.verify(token, process.env.JWT_SECRET || "deepmotive_secret_key");
    
//     // Get user
//     const user = await User.findById(decoded.id);
//     if (!user) {
//       return res.status(404).json({ 
//         success: false, 
//         error: "User not found" 
//       });
//     }

//     res.json({
//       success: true,
//       user: {
//         id: user._id,
//         displayName: user.displayName,
//         email: user.email,
//         photoURL: user.photoURL,
//         provider: user.provider,
//         createdAt: user.createdAt,
//       },
//     });
//   } catch (error) {
//     console.error("Get user error:", error);
//     res.status(401).json({ 
//       success: false, 
//       error: "Invalid token" 
//     });
//   }
// });

// module.exports = router;