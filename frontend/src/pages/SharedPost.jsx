import { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import API from "../services/api";
import "./SharedPost.css";

function SharedPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [showComments, setShowComments] = useState(false);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchComments = async () => {
    try {
      setCommentsLoading(true);

      const response = await API.get(`/posts/${id}/comments`);
      setComments(response.data.comments || []);
    } catch (error) {
      console.error("Get comments error:", error);
    } finally {
      setCommentsLoading(false);
    }
  };

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        setError("");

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

  useEffect(() => {
    if (!loading && searchParams.get("comments") === "true") {
      setShowComments(true);
      fetchComments();
    }
  }, [loading, id, searchParams]);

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

        <button
          className="shared-back"
          onClick={() => {
            const nextState = !showComments;
            setShowComments(nextState);

            if (nextState) fetchComments();
          }}
        >
          {showComments ? "Hide Comments" : "View Comments"}
        </button>

        {showComments && (
          <div className="post-comments-section">
            <h4>Comments</h4>

            {commentsLoading ? (
              <p>Loading comments...</p>
            ) : comments.length === 0 ? (
              <p className="no-comments">No comments yet.</p>
            ) : (
              <div className="post-comments-list">
                {comments.map((comment) => (
                  <div className="post-comment" key={comment._id}>
                    <div className="comment-content">
                      <strong>{comment.userId?.name || "User"}</strong>
                      <p>{comment.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </article>
    </div>
  );
}

export default SharedPost;
