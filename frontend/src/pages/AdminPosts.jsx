import { useEffect, useState } from "react";
import API from "../services/api";
import "./AdminDashboard.css";

function AdminPosts() {
  const [allPosts, setAllPosts] = useState([]);
  const [allPostsLoading, setAllPostsLoading] = useState(false);

  const fetchAllPosts = async () => {
    try {
      setAllPostsLoading(true);

      const response = await API.get("/posts");

      setAllPosts(response.data.posts || []);
    } catch (err) {
      console.log("Fetch All Posts Error:", err);
    } finally {
      setAllPostsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllPosts();
  }, []);

  return (
    <div className="admin-dashboard">
      <section className="admin-posts-section">
        <div className="admin-posts-heading">
          <div>
            <h2>Post Management</h2>
            <p>View and manage all users' posts</p>
          </div>

          <button onClick={fetchAllPosts}>↻ Refresh Posts</button>
        </div>

        {allPostsLoading ? (
          <p>Loading all posts...</p>
        ) : allPosts.length === 0 ? (
          <p>No posts available.</p>
        ) : (
          <div className="admin-posts-grid">
            {allPosts.map((post) => (
              <div className="admin-post-card" key={post._id}>
                <img src={post.imageUrl} alt="Post" />

                <div className="admin-post-content">
                  <p>{post.caption}</p>

                  <small>
                    Posted: {new Date(post.createdAt).toLocaleDateString()}
                  </small>

                  <p>
                    User ID:{" "}
                    {typeof post.userId === "object"
                      ? post.userId?._id
                      : post.userId}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminPosts;
