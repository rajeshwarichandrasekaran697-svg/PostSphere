import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import helmet from "helmet";
import errorMiddleware from "./middleware/errorMiddleware.js";
import { apiLimiter, authLimiter } from "./middleware/rateLimiter.js";
import notficationRoutes from "./routes/notificationRoutes.js";
dotenv.config();

const app = express();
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
app.use("/api/posts", postRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/notifications", notficationRoutes);
app.use(errorMiddleware);

const PORT = process.env.PORT || 3002;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log("CORS Client URL:", process.env.CLIENT_URL);
  });
};

startServer();
