import express from "express";
import "dotenv/config";
import connectDB from "./config/db.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import authRoutes from "./routes/authRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import helmet from "helmet";
import errorMiddleware from "./middleware/errorMiddleware.js";
import { apiLimiter, authLimiter } from "./middleware/rateLimiter.js";
import notficationRoutes from "./routes/notificationRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import jwt from "jsonwebtoken";
import Conversation from "./models/Conversation.js";
const app = express();
app.set("trust proxy", 1);
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL,
    credentials: true,
  },
});
app.set("io", io);
// Socket.IO JWT Authentication
io.use((socket, next) => {
  try {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error("Access token required"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    socket.userId = decoded.userId;

    next();
  } catch (error) {
    next(new Error("Invalid or expired token"));
  }
});

io.on("connection", (socket) => {
  console.log("Authenticated user connected:", socket.userId);
  socket.join(socket.userId.toString());
  socket.on("joinConversation", async (conversationId) => {
    try {
      const conversation = await Conversation.findOne({
        _id: conversationId,
        participants: socket.userId,
      });

      if (!conversation) {
        return socket.emit("chatError", "Unauthorized conversation");
      }

      socket.join(conversationId);
      console.log("Joined conversation:", conversationId);
    } catch (error) {
      socket.emit("chatError", "Unable to join conversation");
    }
  });

  socket.on("typing", async (conversationId) => {
    try {
      const conversation = await Conversation.findOne({
        _id: conversationId,
        participants: socket.userId,
      });

      if (!conversation) return;

      socket.to(conversationId).emit("userTyping", {
        userId: socket.userId,
      });
    } catch (error) {
      console.log("Typing event error:", error);
    }
  });

  socket.on("stopTyping", async (conversationId) => {
    try {
      const conversation = await Conversation.findOne({
        _id: conversationId,
        participants: socket.userId,
      });

      if (!conversation) return;

      socket.to(conversationId).emit("userStoppedTyping", {
        userId: socket.userId,
      });
    } catch (error) {
      console.log("Stop typing error:", error);
    }
  });
  console.log("Typing event received:", socket.userId);

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.userId);
  });
});

app.use(helmet());

app.use(express.json());

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);

app.use(cookieParser());

app.use("/api/posts", postRoutes);
app.use("/api/auth", apiLimiter);
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/users", userRoutes);
console.log("USER ROUTES MOUNTED");
app.use("/api/notifications", notficationRoutes);
app.use("/api/chat", chatRoutes);
app.use(errorMiddleware);

const PORT = process.env.PORT || 3002;

const startServer = async () => {
  await connectDB();

  httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log("CORS Client URL:", process.env.CLIENT_URL);
  });
};

startServer();
