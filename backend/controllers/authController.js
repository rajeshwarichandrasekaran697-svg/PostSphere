import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import mongoose from "mongoose";

import User from "../models/User.js";
import OTP from "../models/OTP.js";

import { generateOTP, hashOTP } from "../utils/generateOTP.js";

import sendEmail from "../utils/sendEmail.js";
import { otpEmailTemplate } from "../utils/emailTemplates.js";

// ========================================
// 1. REGISTER
// ========================================

export const register = async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    if (!name || !email || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
    });

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Register Error:", error);

    return res.status(500).json({
      success: false,
      message: "Registration failed",
    });
  }
};

// ========================================
// 2. LOGIN + OTP GENERATION
// ========================================

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const otp = generateOTP();
    const hashedOTP = hashOTP(otp);

    await OTP.deleteMany({ userId: user._id });

    await OTP.create({
      userId: user._id,
      hashedOTP,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    // await sendEmail(user.email, "PostSphere Login OTP", otpEmailTemplate(otp));

    await sendEmail(
      "rajeshwarichandrasekaran697@gmail.com",
      "PostSphere Login OTP",
      otpEmailTemplate(otp),
    );

    return res.status(200).json({
      success: true,
      message: "OTP sent to your registered email",
      userId: user._id,
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again.",
    });
  }
};

// ========================================
// 3. VERIFY OTP
// ========================================

export const verifyOTP = async (req, res) => {
  try {
    const { userId, otp } = req.body;

    if (!userId || !otp) {
      return res.status(400).json({
        success: false,
        message: "User ID and OTP are required",
      });
    }

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    if (!/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 6-digit OTP",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const otpRecord = await OTP.findOne({
      userId: user._id,
      verified: false,
      purpose: "login",
    }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: "OTP not found. Please login again.",
      });
    }

    // Check OTP expiry
    if (otpRecord.expiresAt.getTime() < Date.now()) {
      await OTP.deleteMany({ userId: user._id });

      return res.status(400).json({
        success: false,
        message: "OTP expired. Please login again.",
      });
    }

    // Check maximum attempts
    if (otpRecord.attempts >= 5) {
      await OTP.deleteMany({ userId: user._id });

      return res.status(429).json({
        success: false,
        message: "Too many incorrect attempts. Please login again.",
      });
    }

    // Compare hashed OTP securely
    const submittedHash = hashOTP(String(otp));

    const submittedBuffer = Buffer.from(submittedHash, "hex");
    const storedBuffer = Buffer.from(otpRecord.hashedOTP, "hex");

    if (
      submittedBuffer.length !== storedBuffer.length ||
      submittedBuffer.length === 0
    ) {
      return res.status(500).json({
        success: false,
        message: "Invalid OTP record. Please login again.",
      });
    }

    const isMatch = crypto.timingSafeEqual(submittedBuffer, storedBuffer);

    if (!isMatch) {
      otpRecord.attempts += 1;
      await otpRecord.save();

      return res.status(400).json({
        success: false,
        message: `Incorrect OTP. ${5 - otpRecord.attempts} attempts remaining.`,
      });
    }

    // OTP successfully verified
    await OTP.deleteMany({ userId: user._id });

    // Generate access token
    const accessToken = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "15m",
      },
    );

    // Generate refresh token
    const refreshToken = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      process.env.JWT_REFRESH_SECRET,
      {
        expiresIn: "7d",
      },
    );

    // Store refresh token in HTTP-only cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/api/auth",
    });

    return res.status(200).json({
      success: true,
      message: "OTP verified. Login successful!",
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("OTP Verification Error:", error);

    return res.status(500).json({
      success: false,
      message: "OTP verification failed",
    });
  }
};

// ========================================
// 4. RESEND OTP
// ========================================

export const resendOTP = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required",
      });
    }

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const previousOTP = await OTP.findOne({
      userId: user._id,
    }).sort({ createdAt: -1 });

    // 60-second resend cooldown
    if (previousOTP) {
      const timeDifference = Date.now() - previousOTP.createdAt.getTime();

      if (timeDifference < 60 * 1000) {
        const remainingSeconds = Math.ceil((60 * 1000 - timeDifference) / 1000);

        return res.status(429).json({
          success: false,
          message: `Please wait ${remainingSeconds} seconds before requesting another OTP`,
        });
      }
    }

    await OTP.deleteMany({ userId: user._id });

    const otp = generateOTP();
    const hashedOTP = hashOTP(otp);

    await OTP.create({
      userId: user._id,
      hashedOTP,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      purpose: "login",
    });

    await sendEmail(
      "rajeshwarichandrasekaran697@gmail.com",
      "PostSphere - New Login OTP",
      otpEmailTemplate(otp),
    );

    return res.status(200).json({
      success: true,
      message: "New OTP sent successfully",
    });
  } catch (error) {
    console.error("Resend OTP Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to resend OTP",
    });
  }
};

// ========================================
// 5. REFRESH ACCESS TOKEN
// ========================================

export const refreshToken = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Refresh token not found",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);

    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    const accessToken = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "15m",
      },
    );

    return res.status(200).json({
      success: true,
      message: "Access token refreshed",
      accessToken,
    });
  } catch (error) {
    console.error("Refresh Token Error:", error);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired refresh token",
    });
  }
};

// ========================================
// 6. LOGOUT
// ========================================

export const logout = async (req, res) => {
  try {
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/api/auth",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    console.error("Logout Error:", error);

    return res.status(500).json({
      success: false,
      message: "Logout failed",
    });
  }
};

// ========================================
// 7. FORGOT PASSWORD
// ========================================

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    // Avoid revealing whether an account exists
    if (!user) {
      return res.status(200).json({
        success: true,
        message: "If the email is registered, a reset OTP will be sent.",
      });
    }

    await OTP.deleteMany({
      userId: user._id,
      purpose: "reset-password",
    });

    const otp = generateOTP();
    const hashedOTP = hashOTP(otp);

    await OTP.create({
      userId: user._id,
      hashedOTP,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      purpose: "reset-password",
    });

    await sendEmail(
      "rajeshwarichandrasekaran697@gmail.com",
      "PostSphere - Password Reset OTP",
      otpEmailTemplate(otp),
    );

    return res.status(200).json({
      success: true,
      message: "If the email is registered, a reset OTP will be sent.",
    });
  } catch (error) {
    console.error("Forgot Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process password reset",
    });
  }
};

// ========================================
// 8. VERIFY RESET OTP
// ========================================

export const verifyResetOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    if (!/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 6-digit OTP",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP",
      });
    }

    const otpRecord = await OTP.findOne({
      userId: user._id,
      purpose: "reset-password",
    }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: "OTP not found or expired",
      });
    }

    if (otpRecord.expiresAt.getTime() < Date.now()) {
      await OTP.deleteMany({
        userId: user._id,
        purpose: "reset-password",
      });

      return res.status(400).json({
        success: false,
        message: "OTP expired. Request a new OTP.",
      });
    }

    if (otpRecord.attempts >= 5) {
      await OTP.deleteMany({
        userId: user._id,
        purpose: "reset-password",
      });

      return res.status(429).json({
        success: false,
        message: "Too many incorrect attempts. Request a new OTP.",
      });
    }

    const submittedHash = hashOTP(String(otp));

    const submittedBuffer = Buffer.from(submittedHash, "hex");
    const storedBuffer = Buffer.from(otpRecord.hashedOTP, "hex");

    const isMatch =
      submittedBuffer.length === storedBuffer.length &&
      submittedBuffer.length > 0 &&
      crypto.timingSafeEqual(submittedBuffer, storedBuffer);

    if (!isMatch) {
      otpRecord.attempts += 1;
      await otpRecord.save();

      return res.status(400).json({
        success: false,
        message: `Incorrect OTP. ${5 - otpRecord.attempts} attempts remaining.`,
      });
    }

    // OTP verified - mark it as verified
    otpRecord.verified = true;
    await otpRecord.save();

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully",
    });
  } catch (error) {
    console.error("Verify Reset OTP Error:", error);

    return res.status(500).json({
      success: false,
      message: "OTP verification failed",
    });
  }
};

// ========================================
// 9. RESET PASSWORD
// ========================================

export const resetPassword = async (req, res) => {
  try {
    const { email, newPassword, confirmPassword } = req.body;

    if (!email || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid password reset request",
      });
    }

    const verifiedOTP = await OTP.findOne({
      userId: user._id,
      purpose: "reset-password",
      verified: true,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    if (!verifiedOTP) {
      return res.status(400).json({
        success: false,
        message: "Please verify your OTP first",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    user.password = hashedPassword;
    await user.save();

    // Prevent reuse of the verified OTP
    await OTP.deleteMany({
      userId: user._id,
      purpose: "reset-password",
    });

    return res.status(200).json({
      success: true,
      message: "Password reset successful. Please login again.",
    });
  } catch (error) {
    console.error("Reset Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password",
    });
  }
};
