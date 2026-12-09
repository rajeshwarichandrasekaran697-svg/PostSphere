import express from "express";

import {
  register,
  login,
  verifyOTP,
  resendOTP,
  refreshToken,
  logout,
  forgotPassword,
  verifyResetOTP,
  resetPassword,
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

//Forgot-Password
router.post("/forgot-password", forgotPassword);

//Reset-Otp
router.post("/verify-reset-otp", verifyResetOTP);

//Reset-Password
router.post("/reset-password", resetPassword);

export default router;
