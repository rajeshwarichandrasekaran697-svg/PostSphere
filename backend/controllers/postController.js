import Post from "../models/Post.js";
import User from "../models/User.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";
import Notification from "../models/Notification.js";
import sendEmail from "../utils/sendEmail.js";
import { postCreatedEmailTemplate } from "../utils/emailTemplates.js";

// CREATE POST
export const createPost = async (req, res) => {
  try {
    console.log("CONTENT TYPE:", req.headers["content-type"]);
    console.log("REQUEST BODY:", req.body);
    console.log("REQUEST FILE:", req.file);

    const { caption } = req.body;

    if (!caption || !caption.trim()) {
      return res.status(400).json({
        success: false,
        message: "Caption is required",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Post image is required",
      });
    }

    const cloudinaryResult = await uploadToCloudinary(req.file.buffer);

    const post = await Post.create({
      userId: req.user.userId,
      imageUrl: cloudinaryResult.secure_url,
      caption: caption.trim(),
    });

    const user = await User.findById(req.user.userId).select("name email");

    try {
      const notification = await Notification.create({
        userId: req.user.userId,
        postId: post._id,
        type: "POST_CREATED",
        emailStatus: "PENDING",
        message: "Your post was created successfully",
        emailStatus: "PENDING",
      });

      try {
        await sendEmail(
          user.email,
          "Post Created Successfully - PostSphere",
          postCreatedEmailTemplate(user.name, post.caption),
        );

        notification.emailStatus = "SENT";
      } catch (emailError) {
        console.log("Notification Email Failed:", emailError.message);
        notification.emailStatus = "FAILED";
      }

      await notification.save();
    } catch (notificationError) {
      console.log("Notification Creation Failed:", notificationError.message);
    }

    return res.status(201).json({
      success: true,
      message: "Post created successfully",
      post: {
        id: post._id,
        imageUrl: post.imageUrl,
        caption: post.caption,
        user,
        createdAt: post.createdAt,
      },
    });
  } catch (error) {
    console.error("Create Post Error:", error);

    return res.status(500).json({
      success: false,
      message: "Post creation failed",
    });
  }
};

// LIKE / UNLIKE POST
export const toggleLike = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const alreadyLiked = post.likes.some(
      (likeId) => likeId.toString() === userId.toString(),
    );

    if (alreadyLiked) {
      post.likes = post.likes.filter(
        (likeId) => likeId.toString() !== userId.toString(),
      );
    } else {
      post.likes.push(userId);
    }

    await post.save();

    if (!alreadyLiked && post.userId.toString() !== userId.toString()) {
      try {
        await Notification.create({
          userId: post.userId,
          senderId: userId,
          postId: post._id,
          type: "LIKE",
          message: "Someone liked your post",
        });
      } catch (notificationError) {
        console.log("Like Notification Error:", notificationError.message);
      }
    }

    return res.status(200).json({
      success: true,
      message: alreadyLiked ? "Post unliked" : "Post liked",
      liked: !alreadyLiked,
      likesCount: post.likes.length,
      likes: post.likes,
    });
  } catch (error) {
    console.error("Like Error:", error);

    return res.status(500).json({
      success: false,
      message: "Like action failed",
      error: error.message,
    });
  }
};

// Save / Unsave Post
export const toggleSavePost = async (req, res) => {
  try {
    const userId = req.user.userId;
    const postId = req.params.id;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const alreadySaved = user.savedPosts.some((id) => id.toString() === postId);

    if (alreadySaved) {
      user.savedPosts.pull(postId);
    } else {
      user.savedPosts.push(postId);
    }

    await user.save();

    return res.status(200).json({
      success: true,
      saved: !alreadySaved,
      message: alreadySaved
        ? "Post removed from saved posts"
        : "Post saved successfully",
      savedCount: user.savedPosts.length,
    });
  } catch (error) {
    console.error("Toggle save error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to save post",
    });
  }
};

// Get Saved Posts
export const getSavedPosts = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).populate({
      path: "savedPosts",
      populate: {
        path: "userId",
        select: "name profileImage",
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      savedPosts: user.savedPosts,
      count: user.savedPosts.length,
    });
  } catch (error) {
    console.error("Get saved posts error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to get saved posts",
    });
  }
};

// GET ALL POSTS
export const getAllPosts = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit) || 5));

    const skip = (page - 1) * limit;

    const totalPosts = await Post.countDocuments();

    const posts = await Post.find()
      .populate("userId", "name profileImage")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalPages = Math.ceil(totalPosts / limit);

    return res.status(200).json({
      success: true,
      message: "Posts fetched successfully",
      pagination: {
        currentPage: page,
        limit,
        totalPosts,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      posts,
    });
  } catch (error) {
    console.error("Get All Posts Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch posts",
    });
  }
};

// GET MY POSTS
export const getMyPosts = async (req, res) => {
  try {
    const userId = req.user.userId;

    const posts = await Post.find({ userId })
      .populate("userId", "name profileImage")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Your posts fetched successfully",
      totalPosts: posts.length,
      posts,
    });
  } catch (error) {
    console.error("Get My Posts Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your posts",
    });
  }
};

// UPDATE POST
export const updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { caption } = req.body;

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    if (
      req.user.role !== "admin" &&
      post.userId.toString() !== req.user.userId
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this post",
      });
    }

    if (caption !== undefined) {
      if (!caption.trim()) {
        return res.status(400).json({
          success: false,
          message: "Caption cannot be empty",
        });
      }

      if (caption.trim().length > 500) {
        return res.status(400).json({
          success: false,
          message: "Caption cannot exceed 500 characters",
        });
      }

      post.caption = caption.trim();
    }

    if (req.file) {
      const cloudinaryResult = await uploadToCloudinary(req.file.buffer);
      post.imageUrl = cloudinaryResult.secure_url;
    }

    await post.save();

    return res.status(200).json({
      success: true,
      message: "Post updated successfully",
      post,
    });
  } catch (error) {
    console.error("Update Post Error:", error);

    return res.status(500).json({
      success: false,
      message: "Post update failed",
    });
  }
};

// DELETE POST
export const deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    if (
      req.user.role !== "admin" &&
      post.userId.toString() !== req.user.userId
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this post",
      });
    }

    const imageUrl = post.imageUrl;
    const publicId = imageUrl
      .split("/")
      .slice(-2)
      .join("/")
      .replace(/\.[^/.]+$/, "");

    const cloudinary = (await import("../config/cloudinary.js")).default;

    await cloudinary.uploader.destroy(publicId);

    await post.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Post deleted successfully",
    });
  } catch (error) {
    console.error("Delete Post Error:", error);

    return res.status(500).json({
      success: false,
      message: "Post deletion failed",
    });
  }
};

// ADD COMMENT
// export const addComment = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { text } = req.body;
//     const userId = req.user.userId;

//     if (!text || !text.trim()) {
//       return res.status(400).json({
//         success: false,
//         message: "Comment cannot be empty",
//       });
//     }

//     if (text.trim().length > 500) {
//       return res.status(400).json({
//         success: false,
//         message: "Comment cannot exceed 500 characters",
//       });
//     }

//     const post = await Post.findById(id);

//     if (!post) {
//       return res.status(404).json({
//         success: false,
//         message: "Post not found",
//       });
//     }

//     post.comments.push({
//       userId,
//       text: text.trim(),
//     });

//     await post.save();

//     const updatedPost = await Post.findById(id).populate(
//       "comments.userId",
//       "name profileImage",
//     );

//     const newComment = updatedPost.comments[updatedPost.comments.length - 1];

//     return res.status(201).json({
//       success: true,
//       message: "Comment added successfully",
//       comment: newComment,
//       commentsCount: updatedPost.comments.length,
//     });
//   } catch (error) {
//     console.error("Add Comment Error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Unable to add comment",
//     });
//   }
// };

// ADD COMMENT
export const addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;
    const userId = req.user.userId;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot be empty",
      });
    }

    if (text.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot exceed 500 characters",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    post.comments.push({
      userId,
      text: text.trim(),
    });

    await post.save();

    // Create notification for post owner
    // Do not notify users about their own comments
    if (post.userId.toString() !== userId.toString()) {
      try {
        await Notification.create({
          userId: post.userId,
          senderId: userId,
          postId: post._id,
          type: "COMMENT",
          message: "Someone commented on your post",
        });
      } catch (notificationError) {
        console.log("Comment Notification Error:", notificationError.message);
      }
    }

    const updatedPost = await Post.findById(id).populate(
      "comments.userId",
      "name profileImage",
    );

    const newComment = updatedPost.comments[updatedPost.comments.length - 1];

    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      comment: newComment,
      commentsCount: updatedPost.comments.length,
    });
  } catch (error) {
    console.error("Add Comment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to add comment",
    });
  }
};

// GET COMMENTS
export const getComments = async (req, res) => {
  try {
    const { id } = req.params;

    const post = await Post.findById(id).populate(
      "comments.userId",
      "name profileImage",
    );

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    return res.status(200).json({
      success: true,
      comments: post.comments,
      commentsCount: post.comments.length,
    });
  } catch (error) {
    console.error("Get Comments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch comments",
    });
  }
};

// DELETE OWN COMMENT
export const deleteComment = async (req, res) => {
  try {
    const { id, commentId } = req.params;
    const userId = req.user.userId;

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const comment = post.comments.id(commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    if (comment.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own comment",
      });
    }

    comment.deleteOne();

    await post.save();

    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
      commentsCount: post.comments.length,
    });
  } catch (error) {
    console.error("Delete Comment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete comment",
    });
  }
};

// GET SINGLE POST BY ID
export const getPostById = async (req, res) => {
  try {
    const { id } = req.params;

    const post = await Post.findById(id)
      .populate("userId", "name profileImage")
      .populate("comments.userId", "name profileImage");

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    return res.status(200).json({
      success: true,
      post,
    });
  } catch (error) {
    console.error("Get Single Post Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch post",
    });
  }
};
