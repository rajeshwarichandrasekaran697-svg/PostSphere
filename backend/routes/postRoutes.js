import express from "express";

import {
  createPost,
  getAllPosts,
  getMyPosts,
  updatePost,
  deletePost,
  toggleLike,
  addComment,
  getComments,
  deleteComment,
  toggleSavePost,
  getSavedPosts,
  getPostById,
} from "../controllers/postController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Get all posts
router.get("/", authMiddleware, getAllPosts);

// Get logged-in user's posts
router.get("/my-posts", authMiddleware, getMyPosts);

// Get saved posts
router.get("/saved", authMiddleware, getSavedPosts);

// Create post
router.post("/", authMiddleware, upload.single("image"), createPost);

// Like / Unlike post
router.patch("/:id/like", authMiddleware, toggleLike);
router.patch("/:id/unlike", authMiddleware, toggleLike);

// Get Saved Posts
router.get("/saved", authMiddleware, getSavedPosts);

// Save / Unsave Post
router.patch("/:id/save", authMiddleware, toggleSavePost);

// Add comment
router.post("/:id/comments", authMiddleware, addComment);

// Get comments
router.get("/:id/comments", authMiddleware, getComments);

// Delete own comment
router.delete("/:id/comments/:commentId", authMiddleware, deleteComment);

// Get single post
router.get("/:id", authMiddleware, getPostById);

// Update post
router.put("/:id", authMiddleware, upload.single("image"), updatePost);

// Delete post
router.delete("/:id", authMiddleware, deletePost);

export default router;
