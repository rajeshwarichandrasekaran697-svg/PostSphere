import User from "../models/User.js";
import Post from "../models/Post.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";

export const getChatUsers = async (req, res) => {
  try {
    const users = await User.find({
      _id: { $ne: req.user.userId },
      role: "user",
    }).select("name profileImage");

    res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    // Pagination
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));

    const skip = (page - 1) * limit;

    // Search
    const search = req.query.search?.trim();

    const filter = search
      ? {
          $or: [
            { name: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
          ],
        }
      : {};

    // Fetch users
    const [users, totalUsers] = await Promise.all([
      User.find(filter)
        .select("-password")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      User.countDocuments(filter),
    ]);

    // Get post counts for users in this page
    const userIds = users.map((user) => user._id);

    const postCounts = await Post.aggregate([
      { $match: { userId: { $in: userIds } } },
      {
        $group: {
          _id: "$userId",
          totalPosts: { $sum: 1 },
        },
      },
    ]);

    const countMap = new Map(
      postCounts.map((item) => [item._id.toString(), item.totalPosts]),
    );

    const usersWithPostCount = users.map((user) => ({
      ...user,
      totalPosts: countMap.get(user._id.toString()) || 0,
    }));

    return res.status(200).json({
      success: true,
      totalUsers,
      currentPage: page,
      totalPages: Math.ceil(totalUsers / limit),
      users: usersWithPostCount,
    });
  } catch (error) {
    console.error("Get All Users Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch users",
    });
  }
};
export const getUserPosts = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Check user exists
    const user = await User.findById(id).select("name email role profileImage");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // 2. Pagination
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit) || 5));

    const skip = (page - 1) * limit;

    // 3. Fetch user's posts
    const [posts, totalPosts] = await Promise.all([
      Post.find({ userId: id }).sort({ createdAt: -1 }).skip(skip).limit(limit),

      Post.countDocuments({ userId: id }),
    ]);

    // 4. Response
    return res.status(200).json({
      success: true,
      user,
      pagination: {
        currentPage: page,
        limit,
        totalPosts,
        totalPages: Math.ceil(totalPosts / limit),
      },
      posts,
    });
  } catch (error) {
    console.error("Get User Posts Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch user posts",
    });
  }
};

export const updateMyProfile = async (req, res, next) => {
  try {
    console.log("PROFILE BODY:", req.body);
    console.log("PROFILE FILE:", req.file);
    const { name } = req.body || {};

    // Find logged-in user
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Update name if provided
    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name cannot be empty",
        });
      }

      user.name = name.trim();
    }

    // Upload profile image if provided
    if (req.file) {
      const cloudinaryResult = await uploadToCloudinary(req.file.buffer);

      user.profileImage = cloudinaryResult.secure_url;
    }

    await user.save();

    const updatedUser = await User.findById(user._id).select("-password");

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};
