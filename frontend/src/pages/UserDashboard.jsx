import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import API from "../services/api";
import { logout } from "../features/auth/authSlice";

import Sidebar from "../components/SideBar";
import PostCard from "../components/PostCard";

import NotificationBell from "../components/NotificationBell";
import "./UserDashboard.css";

function UserDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth.user);

  const [posts, setPosts] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("latest");
  const [dateFilter, setDateFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Create post states
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [caption, setCaption] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState("");

  // Fetch all posts
  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/posts");
      const postData = response.data.posts;

      setPosts(Array.isArray(postData) ? postData : []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load posts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);
  const myPosts = posts.filter((post) => {
    const postUserId =
      typeof post.userId === "object" ? post.userId?._id : post.userId;

    const currentUserId = user?._id || user?.id;

    return postUserId === currentUserId;
  });

  const filteredPosts = (activeTab === "my" ? myPosts : posts).filter(
    (post) => {
      // Search by caption or username
      const username =
        post.userId?.name || post.user?.name || post.username || "";

      const searchText = searchTerm.toLowerCase();

      const matchesSearch =
        post.caption?.toLowerCase().includes(searchText) ||
        username.toLowerCase().includes(searchText);

      // Date filter
      const postDate = new Date(post.createdAt);
      const now = new Date();

      let matchesDate = true;

      if (dateFilter === "today") {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        matchesDate = postDate >= today;
      } else if (dateFilter === "week") {
        const weekStart = new Date();
        weekStart.setDate(weekStart.getDate() - 7);
        weekStart.setHours(0, 0, 0, 0);

        matchesDate = postDate >= weekStart && postDate <= now;
      } else if (dateFilter === "month") {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

        matchesDate = postDate >= monthStart && postDate <= now;
      }

      return matchesSearch && matchesDate;
    },
  );

  // Sort posts
  const displayedPosts = [...filteredPosts].sort((a, b) => {
    if (sortBy === "latest") {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }

    if (sortBy === "oldest") {
      return new Date(a.createdAt) - new Date(b.createdAt);
    }

    if (sortBy === "mostLiked") {
      return (b.likes?.length || 0) - (a.likes?.length || 0);
    }

    return 0;
  });

  // Edit own post
  const handleEditPost = async (post) => {
    const newCaption = window.prompt("Edit your caption:", post.caption);

    if (newCaption === null) return;

    if (!newCaption.trim()) {
      alert("Caption cannot be empty");
      return;
    }

    try {
      await API.put(`/posts/${post._id}`, {
        caption: newCaption.trim(),
      });

      alert("Post updated successfully!");
      await fetchPosts();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to update post");
    }
  };

  // Delete own post
  const handleDeletePost = async (postId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this post?",
    );

    if (!confirmed) return;

    try {
      await API.delete(`/posts/${postId}`);

      alert("Post deleted successfully!");
      await fetchPosts();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to delete post");
    }
  };

  // Create post
  const handleCreatePost = async (e) => {
    e.preventDefault();

    setCreateError("");
    setCreateSuccess("");

    if (!caption.trim()) {
      setCreateError("Please enter a caption");
      return;
    }

    if (!imageFile) {
      setCreateError("Please select an image");
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(imageFile.type)) {
      setCreateError("Only JPG, PNG and WEBP images are allowed");
      return;
    }

    if (imageFile.size > 5 * 1024 * 1024) {
      setCreateError("Image size must be below 5MB");
      return;
    }

    try {
      setCreating(true);

      const formData = new FormData();

      formData.append("caption", caption.trim());
      formData.append("image", imageFile);

      const response = await API.post("/posts", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setCreateSuccess(response.data.message || "Post created successfully!");

      setCaption("");
      setImageFile(null);

      const fileInput = document.getElementById("post-image");

      if (fileInput) {
        fileInput.value = "";
      }

      await fetchPosts();

      setTimeout(() => {
        setShowCreateForm(false);
        setCreateSuccess("");
      }, 1200);
    } catch (err) {
      setCreateError(err.response?.data?.message || "Unable to create post");
    } finally {
      setCreating(false);
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      await API.post("/auth/logout");
    } catch (err) {
      console.log("Logout API error:", err.message);
    } finally {
      dispatch(logout());
      navigate("/");
    }
  };

  return (
    <div className="user-dashboard instagram-layout">
      {/* Sidebar */}
      <Sidebar
        onCreatePost={() => {
          setShowCreateForm(true);
          setCreateError("");
          setCreateSuccess("");
        }}
        onLogout={handleLogout}
      />

      <main className="instagram-main">
        {/* Welcome Section */}
        {/* <section className="user-welcome">
          <div>
            <h1>Welcome, {user?.name || "User"}!</h1>

            <p>Share your thoughts and explore posts from everyone.</p>
          </div>

          <button
            className="create-post-btn"
            onClick={() => {
              setShowCreateForm(!showCreateForm);
              setCreateError("");
              setCreateSuccess("");
            }}
          >
            {showCreateForm ? "Close Form" : "+ Create Post"}
          </button>
        </section> */}

        {/* Welcome Section */}
        <section className="user-welcome">
          <div>
            <h1>Welcome, {user?.name || "User"}!</h1>

            <p>Share your thoughts and explore posts from everyone.</p>
          </div>

          <div className="welcome-actions">
            <NotificationBell />

            <button
              className="create-post-btn"
              onClick={() => {
                setShowCreateForm(!showCreateForm);
                setCreateError("");
                setCreateSuccess("");
              }}
            >
              {showCreateForm ? "Close Form" : "+ Create Post"}
            </button>
          </div>
        </section>

        {/* Create Post Form */}
        {showCreateForm && (
          <section className="create-post-section">
            <h2>Create a New Post</h2>

            <form onSubmit={handleCreatePost}>
              <label>Caption</label>

              <textarea
                placeholder="What's on your mind?"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                maxLength={500}
                rows={4}
              />

              <label>Upload Image</label>

              <input
                id="post-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />

              {imageFile && (
                <p className="selected-image">Selected: {imageFile.name}</p>
              )}

              {createError && <p className="dashboard-error">{createError}</p>}

              {createSuccess && (
                <p className="dashboard-success">{createSuccess}</p>
              )}

              <button type="submit" disabled={creating}>
                {creating ? "Uploading..." : "Publish Post"}
              </button>
            </form>
          </section>
        )}

        {/* All Posts Section */}
        <section className="posts-section">
          <div className="posts-heading">
            <button
              className={activeTab === "all" ? "active-tab" : ""}
              onClick={() => setActiveTab("all")}
            >
              Explore Posts
            </button>

            <button
              className={activeTab === "my" ? "active-tab" : ""}
              onClick={() => setActiveTab("my")}
            >
              My Posts
            </button>

            <span>{displayedPosts.length} Posts</span>
          </div>

          {/* Post Filters */}
          <div className="post-filters">
            <input
              type="text"
              placeholder="Search posts or username..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="post-search-input"
            />

            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="latest">Latest</option>
              <option value="oldest">Oldest</option>
              <option value="mostLiked">Most Liked</option>
            </select>

            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>

            <button
              className="reset-filter-btn"
              onClick={() => {
                setSearchTerm("");
                setSortBy("latest");
                setDateFilter("all");
                setActiveTab("all");
              }}
            >
              Reset
            </button>
          </div>

          {loading && <p className="dashboard-message">Loading posts...</p>}

          {error && <p className="dashboard-error">{error}</p>}
          {!loading && !error && displayedPosts.length === 0 && (
            <div className="empty-posts">
              <h3>No Posts Yet</h3>
              <p>
                {searchTerm || dateFilter !== "all"
                  ? "No matching posts found."
                  : activeTab === "my"
                    ? "You haven't created any posts yet."
                    : "Be the first person to share something!"}
              </p>
            </div>
          )}

          {!loading && !error && displayedPosts.length > 0 && (
            <div className="posts-grid">
              {displayedPosts.map((post) => (
                <PostCard
                  key={post._id}
                  post={post}
                  currentUser={user}
                  onEdit={handleEditPost}
                  onDelete={handleDeletePost}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default UserDashboard;
