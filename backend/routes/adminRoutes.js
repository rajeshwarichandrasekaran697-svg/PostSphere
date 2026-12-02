import express from "express";

import { getAdminStats } from "../controllers/adminController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";
import { updatePost, deletePost } from "../controllers/postController.js";
import upload from "../middleware/uploadMiddleware.js";
const router = express.Router();

// Admin authentication + authorization
router.get("/stats", authMiddleware, adminMiddleware, getAdminStats);
// Admin can edit any user's post
router.put(
  "/posts/:id",
  authMiddleware,
  adminMiddleware,
  upload.single("image"),
  updatePost,
);
// Admin can delete any user's post
router.delete("/posts/:id", authMiddleware, adminMiddleware, deletePost);
export default router;
