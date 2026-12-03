import express from "express";

import {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteOtherNotifications,
} from "../controllers/notificationController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all notifications
router.get("/", authMiddleware, getNotifications);

// Get unread count
router.get("/unread-count", authMiddleware, getUnreadCount);

// Mark all as read
router.patch("/read-all", authMiddleware, markAllAsRead);

// Mark single notification as read
router.patch("/:id/read", authMiddleware, markAsRead);

router.delete("/except/:senderId", authMiddleware, deleteOtherNotifications);

export default router;
