import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import "./SharedPost.css";

function SharedPost() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        const response = await API.get(`/posts/${id}`);
        setPost(response.data.post);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load post");
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id]);

  if (loading) return <h3 className="shared-loading">Loading post...</h3>;

  if (error || !post) {
    return (
      <div className="shared-error">
        <h2>{error || "Post not found"}</h2>
        <button onClick={() => navigate(-1)}>Go Back</button>
      </div>
    );
  }

  const author = post.userId;

  return (
    <div className="shared-post-page">
      <button className="shared-back" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <article className="shared-post-card">
        <div className="shared-post-header">
          <div className="shared-avatar">
            {author?.profileImage ? (
              <img src={author.profileImage} alt={author.name} />
            ) : (
              author?.name?.charAt(0).toUpperCase() || "U"
            )}
          </div>

          <div>
            <h3>{author?.name || "PostSphere User"}</h3>
            <small>
              {post.createdAt
                ? new Date(post.createdAt).toLocaleDateString()
                : ""}
            </small>
          </div>
        </div>

        {post.imageUrl && (
          <img
            className="shared-post-image"
            src={post.imageUrl}
            alt="Shared post"
          />
        )}

        <div className="shared-post-content">
          <p>{post.caption}</p>
          <span>{post.likes?.length || 0} likes</span>
          <span>{post.comments?.length || 0} comments</span>
        </div>
      </article>
    </div>
  );
}

export default SharedPost;
