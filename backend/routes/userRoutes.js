import express from "express";

import {
  getAllUsers,
  getUserPosts,
  updateMyProfile,
  getChatUsers,
} from "../controllers/userController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

console.log("USER ROUTES FILE LOADED");

// User can update own profile with image
router.patch(
  "/me",
  authMiddleware,
  upload.single("profileImage"),
  updateMyProfile,
);

console.log("PATCH PROFILE ROUTE REGISTERED");

// Admin can view all users
router.get("/", authMiddleware, adminMiddleware, getAllUsers);

// Admin can view a particular user's posts
router.get("/:id/posts", authMiddleware, adminMiddleware, getUserPosts);

router.get("/chat-users", authMiddleware, getChatUsers);

export default router;
