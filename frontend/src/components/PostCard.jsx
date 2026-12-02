// import { useEffect, useState } from "react";
// import API from "../services/api";
// import "./PostCard.css";

// function PostCard({ post, currentUser, onEdit, onDelete }) {
//   const author = post.userId;
//   const authorName = author?.name || "PostSphere User";

//   const authorId =
//     typeof post.userId === "object" ? post.userId?._id : post.userId;

//   const currentUserId = currentUser?._id || currentUser?.id;

//   const isOwner =
//     authorId && currentUserId && String(authorId) === String(currentUserId);

//   const [liked, setLiked] = useState(() =>
//     (post.likes || []).some(
//       (id) => String(id?._id || id) === String(currentUserId),
//     ),
//   );

//   const [likesCount, setLikesCount] = useState(post.likes?.length || 0);
//   const [likeLoading, setLikeLoading] = useState(false);

//   // Comments states
//   const [comments, setComments] = useState(post.comments || []);
//   const [commentText, setCommentText] = useState("");
//   const [showComments, setShowComments] = useState(false);
//   const [commentsLoading, setCommentsLoading] = useState(false);
//   const [commentSubmitting, setCommentSubmitting] = useState(false);

//   // Sync likes
//   useEffect(() => {
//     const likes = post.likes || [];

//     setLiked(
//       likes.some((id) => String(id?._id || id) === String(currentUserId)),
//     );

//     setLikesCount(likes.length);
//   }, [post._id, post.likes, currentUserId]);

//   // Like / Unlike
//   const handleLike = async () => {
//     if (likeLoading) return;

//     try {
//       setLikeLoading(true);

//       const response = await API.patch(`/posts/${post._id}/like`);

//       setLiked(response.data.liked);
//       setLikesCount(response.data.likesCount);
//     } catch (error) {
//       console.error("Like error:", error.response?.data || error.message);
//     } finally {
//       setLikeLoading(false);
//     }
//   };

//   // Get comments
//   const fetchComments = async () => {
//     try {
//       setCommentsLoading(true);

//       const response = await API.get(`/posts/${post._id}/comments`);

//       setComments(response.data.comments || []);
//     } catch (error) {
//       console.error(
//         "Get comments error:",
//         error.response?.data || error.message,
//       );
//     } finally {
//       setCommentsLoading(false);
//     }
//   };

//   // Toggle comments
//   const handleCommentsToggle = () => {
//     const nextState = !showComments;
//     setShowComments(nextState);

//     if (nextState) {
//       fetchComments();
//     }
//   };

//   // Add comment
//   const handleAddComment = async (e) => {
//     e.preventDefault();

//     const text = commentText.trim();

//     if (!text || commentSubmitting) return;

//     try {
//       setCommentSubmitting(true);

//       const response = await API.post(`/posts/${post._id}/comments`, { text });

//       if (response.data.comment) {
//         setComments((prev) => [...prev, response.data.comment]);
//       } else {
//         await fetchComments();
//       }

//       setCommentText("");
//     } catch (error) {
//       console.error(
//         "Add comment error:",
//         error.response?.data || error.message,
//       );
//     } finally {
//       setCommentSubmitting(false);
//     }
//   };

//   // Delete comment
//   const handleDeleteComment = async (commentId) => {
//     try {
//       await API.delete(`/posts/${post._id}/comments/${commentId}`);

//       setComments((prev) =>
//         prev.filter((comment) => comment._id !== commentId),
//       );
//     } catch (error) {
//       console.error(
//         "Delete comment error:",
//         error.response?.data || error.message,
//       );
//     }
//   };

//   return (
//     <article className="instagram-post">
//       {/* Post Header */}
//       <div className="post-header">
//         <div className="post-author">
//           <div className="post-author-avatar">
//             {author?.profileImage ? (
//               <img src={author.profileImage} alt={authorName} />
//             ) : (
//               authorName.charAt(0).toUpperCase()
//             )}
//           </div>

//           <div>
//             <h4>{authorName}</h4>
//             <small>
//               {post.createdAt
//                 ? new Date(post.createdAt).toLocaleDateString()
//                 : ""}
//             </small>
//           </div>
//         </div>

//         {isOwner && (
//           <div className="post-owner-actions">
//             <button type="button" onClick={() => onEdit(post)}>
//               Edit
//             </button>

//             <button type="button" onClick={() => onDelete(post._id)}>
//               Delete
//             </button>
//           </div>
//         )}
//       </div>

//       {/* Post Image */}
//       {post.imageUrl && (
//         <div className="instagram-post-image">
//           <img src={post.imageUrl} alt="Post" />
//         </div>
//       )}

//       {/* Post Actions */}
//       <div className="post-actions">
//         <div className="post-action-left">
//           {/* Like Image */}
//           <button
//             type="button"
//             className={liked ? "post-icon liked" : "post-icon"}
//             onClick={handleLike}
//             disabled={likeLoading}
//             aria-label={liked ? "Unlike post" : "Like post"}
//           >
//             <img src="/images/comment.png" alt="Like" />
//           </button>

//           {/* Comment Image */}
//           <button
//             type="button"
//             className="post-icon"
//             onClick={handleCommentsToggle}
//             aria-label="Comments"
//           >
//             <img src="/images/chat-balloon.png" alt="Comments" />
//           </button>

//           <button type="button" className="post-icon" aria-label="Share">
//             ➤
//           </button>
//         </div>

//         <button type="button" className="post-icon" aria-label="Save post">
//           <img src="/images/bookmark.png" alt="Save Post" />
//         </button>
//       </div>

//       {/* Post Details */}
//       <div className="instagram-post-details">
//         <p className="post-like-count">
//           {likesCount} {likesCount === 1 ? "like" : "likes"}
//         </p>

//         <p className="post-caption">
//           <strong>{authorName}</strong> {post.caption}
//         </p>

//         <small className="post-date">
//           {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : ""}
//         </small>
//       </div>

//       {/* Comments Section */}
//       {showComments && (
//         <div className="post-comments-section">
//           <h4>Comments</h4>

//           {commentsLoading ? (
//             <p>Loading comments...</p>
//           ) : comments.length === 0 ? (
//             <p className="no-comments">
//               No comments yet. Be the first to comment!
//             </p>
//           ) : (
//             <div className="post-comments-list">
//               {comments.map((comment) => {
//                 const commentUser = comment.userId;

//                 const commentUserId =
//                   typeof commentUser === "object"
//                     ? commentUser?._id
//                     : commentUser;

//                 const commentUserName = commentUser?.name || "User";

//                 const isCommentOwner =
//                   String(commentUserId) === String(currentUserId);

//                 return (
//                   <div className="post-comment" key={comment._id}>
//                     <div className="comment-content">
//                       <strong>{commentUserName}</strong>
//                       <p>{comment.text}</p>
//                     </div>

//                     {isCommentOwner && (
//                       <button
//                         type="button"
//                         className="delete-comment-btn"
//                         onClick={() => handleDeleteComment(comment._id)}
//                       >
//                         Delete
//                       </button>
//                     )}
//                   </div>
//                 );
//               })}
//             </div>
//           )}

//           {/* Add Comment */}
//           <form className="add-comment-form" onSubmit={handleAddComment}>
//             <input
//               type="text"
//               placeholder="Add a comment..."
//               value={commentText}
//               onChange={(e) => setCommentText(e.target.value)}
//               maxLength={500}
//             />

//             <button
//               type="submit"
//               disabled={!commentText.trim() || commentSubmitting}
//             >
//               {commentSubmitting ? "Posting..." : "Post"}
//             </button>
//           </form>
//         </div>
//       )}
//     </article>
//   );
// }

// export default PostCard;

import { useEffect, useState } from "react";
import API from "../services/api";
import "./PostCard.css";

function PostCard({ post, currentUser, onEdit, onDelete }) {
  const author = post.userId;
  const authorName = author?.name || "PostSphere User";

  const authorId =
    typeof post.userId === "object" ? post.userId?._id : post.userId;

  const currentUserId = currentUser?._id || currentUser?.id;

  const isOwner =
    authorId && currentUserId && String(authorId) === String(currentUserId);

  const [liked, setLiked] = useState(() =>
    (post.likes || []).some(
      (id) => String(id?._id || id) === String(currentUserId),
    ),
  );

  const [likesCount, setLikesCount] = useState(post.likes?.length || 0);
  const [likeLoading, setLikeLoading] = useState(false);

  // Save states
  const [saved, setSaved] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  // Comments states
  const [comments, setComments] = useState(post.comments || []);
  const [commentText, setCommentText] = useState("");
  const [showComments, setShowComments] = useState(false);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentSubmitting, setCommentSubmitting] = useState(false);

  // Sync likes
  useEffect(() => {
    const likes = post.likes || [];

    setLiked(
      likes.some((id) => String(id?._id || id) === String(currentUserId)),
    );

    setLikesCount(likes.length);
  }, [post._id, post.likes, currentUserId]);

  // Check saved status
  useEffect(() => {
    let active = true;

    const checkSavedStatus = async () => {
      try {
        const response = await API.get("/posts/saved");

        const savedPosts = response.data.savedPosts || [];

        const isSaved = savedPosts.some(
          (savedPost) =>
            String(savedPost?._id || savedPost) === String(post._id),
        );

        if (active) {
          setSaved(isSaved);
        }
      } catch (error) {
        console.error(
          "Check saved status error:",
          error.response?.data || error.message,
        );
      }
    };

    checkSavedStatus();

    return () => {
      active = false;
    };
  }, [post._id]);

  // Like / Unlike
  const handleLike = async () => {
    if (likeLoading) return;

    try {
      setLikeLoading(true);

      const response = await API.patch(`/posts/${post._id}/like`);

      setLiked(response.data.liked);
      setLikesCount(response.data.likesCount);
    } catch (error) {
      console.error("Like error:", error.response?.data || error.message);
    } finally {
      setLikeLoading(false);
    }
  };

  // Save / Unsave Post
  const handleSave = async () => {
    console.log("SAVE BUTTON CLICKED", post._id);
    if (saveLoading) return;

    try {
      setSaveLoading(true);

      const response = await API.patch(`/posts/${post._id}/save`);

      console.log("SAVE RESPONSE:", response.data);
      setSaved(response.data.saved);
    } catch (error) {
      console.error("Save post error:", error.response?.data || error.message);
    } finally {
      setSaveLoading(false);
    }
  };

  // Share Post
  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/post/${post._id}`;

    const shareData = {
      title: "PostSphere",
      text: `${authorName}: ${post.caption || "Check out this post on PostSphere!"}`,
      url: shareUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        alert("Post link copied successfully!");
      } else {
        window.prompt("Copy this post link:", shareUrl);
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Share error:", error);
      }
    }
  };

  // Get comments
  const fetchComments = async () => {
    try {
      setCommentsLoading(true);

      const response = await API.get(`/posts/${post._id}/comments`);

      setComments(response.data.comments || []);
    } catch (error) {
      console.error(
        "Get comments error:",
        error.response?.data || error.message,
      );
    } finally {
      setCommentsLoading(false);
    }
  };

  // Toggle comments
  const handleCommentsToggle = () => {
    const nextState = !showComments;
    setShowComments(nextState);

    if (nextState) {
      fetchComments();
    }
  };

  // Add comment
  const handleAddComment = async (e) => {
    e.preventDefault();

    const text = commentText.trim();

    if (!text || commentSubmitting) return;

    try {
      setCommentSubmitting(true);

      const response = await API.post(`/posts/${post._id}/comments`, { text });

      if (response.data.comment) {
        setComments((prev) => [...prev, response.data.comment]);
      } else {
        await fetchComments();
      }

      setCommentText("");
    } catch (error) {
      console.error(
        "Add comment error:",
        error.response?.data || error.message,
      );
    } finally {
      setCommentSubmitting(false);
    }
  };

  // Delete comment
  const handleDeleteComment = async (commentId) => {
    try {
      await API.delete(`/posts/${post._id}/comments/${commentId}`);

      setComments((prev) =>
        prev.filter((comment) => comment._id !== commentId),
      );
    } catch (error) {
      console.error(
        "Delete comment error:",
        error.response?.data || error.message,
      );
    }
  };

  return (
    <article className="instagram-post">
      {/* Post Header */}
      <div className="post-header">
        <div className="post-author">
          <div className="post-author-avatar">
            {author?.profileImage ? (
              <img src={author.profileImage} alt={authorName} />
            ) : (
              authorName.charAt(0).toUpperCase()
            )}
          </div>

          <div>
            <h4>{authorName}</h4>
            <small>
              {post.createdAt
                ? new Date(post.createdAt).toLocaleDateString()
                : ""}
            </small>
          </div>
        </div>

        {isOwner && (
          <div className="post-owner-actions">
            <button type="button" onClick={() => onEdit(post)}>
              Edit
            </button>

            <button type="button" onClick={() => onDelete(post._id)}>
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Post Image */}
      {post.imageUrl && (
        <div className="instagram-post-image">
          <img src={post.imageUrl} alt="Post" />
        </div>
      )}

      {/* Post Actions */}
      <div className="post-actions">
        <div className="post-action-left">
          {/* Like */}
          <button
            type="button"
            className={liked ? "post-icon liked" : "post-icon"}
            onClick={handleLike}
            disabled={likeLoading}
            aria-label={liked ? "Unlike post" : "Like post"}
          >
            <img src="/images/comment.png" alt="Like" />
          </button>

          {/* Comment */}
          <button
            type="button"
            className="post-icon"
            onClick={handleCommentsToggle}
            aria-label="Comments"
          >
            <img src="/images/chat-balloon.png" alt="Comments" />
          </button>

          {/* Share */}
          <button
            type="button"
            className="post-icon"
            onClick={handleShare}
            aria-label="Share post"
            title="Share post"
          >
            ➤
          </button>
        </div>

        {/* Save / Unsave */}
        <button
          type="button"
          className={saved ? "post-icon saved" : "post-icon"}
          onClick={handleSave}
          disabled={saveLoading}
          aria-label={saved ? "Unsave post" : "Save post"}
          title={saved ? "Unsave post" : "Save post"}
        >
          <img src="/images/bookmark.png" alt={saved ? "Saved" : "Save Post"} />
        </button>
      </div>

      {/* Post Details */}
      <div className="instagram-post-details">
        <p className="post-like-count">
          {likesCount} {likesCount === 1 ? "like" : "likes"}
        </p>

        <p className="post-caption">
          <strong>{authorName}</strong> {post.caption}
        </p>

        <small className="post-date">
          {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : ""}
        </small>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="post-comments-section">
          <h4>Comments</h4>

          {commentsLoading ? (
            <p>Loading comments...</p>
          ) : comments.length === 0 ? (
            <p className="no-comments">
              No comments yet. Be the first to comment!
            </p>
          ) : (
            <div className="post-comments-list">
              {comments.map((comment) => {
                const commentUser = comment.userId;

                const commentUserId =
                  typeof commentUser === "object"
                    ? commentUser?._id
                    : commentUser;

                const commentUserName = commentUser?.name || "User";

                const isCommentOwner =
                  String(commentUserId) === String(currentUserId);

                return (
                  <div className="post-comment" key={comment._id}>
                    <div className="comment-content">
                      <strong>{commentUserName}</strong>
                      <p>{comment.text}</p>
                    </div>

                    {isCommentOwner && (
                      <button
                        type="button"
                        className="delete-comment-btn"
                        onClick={() => handleDeleteComment(comment._id)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Add Comment */}
          <form className="add-comment-form" onSubmit={handleAddComment}>
            <input
              type="text"
              placeholder="Add a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              maxLength={500}
            />

            <button
              type="submit"
              disabled={!commentText.trim() || commentSubmitting}
            >
              {commentSubmitting ? "Posting..." : "Post"}
            </button>
          </form>
        </div>
      )}
    </article>
  );
}

export default PostCard;
