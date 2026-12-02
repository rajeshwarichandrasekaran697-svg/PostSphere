import User from "../models/User.js";
import Post from "../models/Post.js";

export const getAdminStats = async (req, res, next) => {
  try {
    const [totalUsers, totalAdmins, totalPosts, userPosts, adminPosts] =
      await Promise.all([
        User.countDocuments({ role: "user" }),
        User.countDocuments({ role: "admin" }),
        Post.countDocuments(),
        Post.aggregate([
          {
            $lookup: {
              from: "users",
              localField: "userId",
              foreignField: "_id",
              as: "author",
            },
          },
          { $unwind: "$author" },
          { $match: { "author.role": "user" } },
          { $count: "total" },
        ]),
        Post.aggregate([
          {
            $lookup: {
              from: "users",
              localField: "userId",
              foreignField: "_id",
              as: "author",
            },
          },
          { $unwind: "$author" },
          { $match: { "author.role": "admin" } },
          { $count: "total" },
        ]),
      ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalAdmins,
        totalPosts,
        userPosts: userPosts[0]?.total || 0,
        adminPosts: adminPosts[0]?.total || 0,
      },
    });
  } catch (error) {
    next(error);
  }
};
