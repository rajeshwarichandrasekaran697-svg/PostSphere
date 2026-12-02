import express from "express";

import {
  register,
  login,
  verifyOTP,
  resendOTP,
  refreshToken,
  logout,
} from "../controllers/authController.js";

const router = express.Router();

// Register
router.post("/register", register);

// Login
router.post("/login", login);

// Verify OTP
router.post("/verify-otp", verifyOTP);

// Resend OTP
router.post("/resend-otp", resendOTP);

// Refresh access token
router.post("/refresh", refreshToken);

// Logout
router.post("/logout", logout);

export default router;
