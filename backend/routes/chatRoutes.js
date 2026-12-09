import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
  createConversation,
  getConversations,
  getMessages,
  sendMessage,
  getUnreadCount,
} from "../controllers/chatController.js";

const router = express.Router();

// All chat routes require authentication
router.use(authMiddleware);

// Create or get conversation
router.post("/conversation", createConversation);

// Get all conversations
router.get("/conversations", getConversations);

// Get messages
router.get("/:conversationId/messages", getMessages);

// Send message
router.post("/:conversationId/messages", sendMessage);

//unread-count
router.get("/unread-count", protect, getUnreadCount);
export default router;
