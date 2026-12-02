import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./SavedPosts.css";

function SavedPosts() {
  const [savedPosts, setSavedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Fetch Saved Posts
  const fetchSavedPosts = async () => {
    try {
      setLoading(true);

      const response = await API.get("/posts/saved");

      setSavedPosts(response.data.savedPosts || []);
    } catch (error) {
      console.error(
        "Fetch saved posts error:",
        error.response?.data || error.message,
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedPosts();
  }, []);

  // Unsave Post
  const handleUnsave = async (postId) => {
    try {
      await API.patch(`/posts/${postId}/save`);

      setSavedPosts((prev) => prev.filter((post) => post._id !== postId));
    } catch (error) {
      console.error(
        "Unsave post error:",
        error.response?.data || error.message,
      );
    }
  };

  return (
    <div className="saved-posts-page">
      <div className="saved-posts-header">
        <button onClick={() => navigate("/user")}>← Back</button>

        <h2>Saved Posts</h2>
      </div>

      {loading ? (
        <p className="saved-loading">Loading saved posts...</p>
      ) : savedPosts.length === 0 ? (
        <div className="empty-saved">
          <h3>No Saved Posts Yet</h3>
          <p>Posts you save will appear here.</p>
        </div>
      ) : (
        <div className="saved-posts-grid">
          {savedPosts.map((post) => (
            <div className="saved-post-card" key={post._id}>
              {post.imageUrl && (
                <img
                  src={post.imageUrl}
                  alt="Saved post"
                  className="saved-post-image"
                />
              )}

              <div className="saved-post-content">
                <h4>{post.userId?.name || "PostSphere User"}</h4>

                <p>{post.caption}</p>

                <button type="button" onClick={() => handleUnsave(post._id)}>
                  Remove Saved Post
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SavedPosts;
