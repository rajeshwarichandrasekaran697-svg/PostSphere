import { useEffect, useState } from "react";
import API from "../services/api";
import "./AdminDashboard.css";

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [userPage, setUserPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [usersLoading, setUsersLoading] = useState(false);

  const [selectedUser, setSelectedUser] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(false);

  const fetchUsers = async (page = 1, searchValue = search) => {
    try {
      setUsersLoading(true);

      const response = await API.get(
        `/users?page=${page}&limit=5&search=${encodeURIComponent(searchValue)}`,
      );

      setUsers(response.data.users || []);
      setUserPage(response.data.currentPage || page);
      setTotalPages(response.data.totalPages || 1);
    } catch (err) {
      console.log("Users fetch error:", err);
    } finally {
      setUsersLoading(false);
    }
  };

  const fetchUserPosts = async (user) => {
    try {
      setSelectedUser(user);
      setPostsLoading(true);
      setUserPosts([]);

      const response = await API.get(`/users/${user._id}/posts?page=1&limit=5`);

      setUserPosts(response.data.posts || []);
    } catch (err) {
      console.log("User posts error:", err);
    } finally {
      setPostsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(1);
  }, []);

  return (
    <div className="admin-dashboard">
      <section className="admin-users-section" id="user-management">
        <div className="admin-users-heading">
          <div className="admin-search-box">
            <input
              type="text"
              placeholder="Search users by name or email..."
              value={search}
              onChange={(e) => {
                const value = e.target.value;
                setSearch(value);
                setUserPage(1);
                fetchUsers(1, value);
              }}
            />

            {search && (
              <button
                onClick={() => {
                  setSearch("");
                  setUserPage(1);
                  fetchUsers(1, "");
                }}
              >
                Clear
              </button>
            )}
          </div>

          <div>
            <h2>User Management</h2>
            <p>View and manage registered accounts</p>
          </div>

          <button onClick={() => fetchUsers(userPage)}>↻ Refresh Users</button>
        </div>

        {usersLoading && <p>Loading users...</p>}

        {!usersLoading && users.length === 0 && <p>No users found.</p>}

        {!usersLoading && users.length > 0 && (
          <>
            <div className="admin-users-list">
              {users.map((item) => (
                <div className="admin-user-card" key={item._id}>
                  <div className="admin-user-avatar">
                    {item.profileImage ? (
                      <img src={item.profileImage} alt={item.name} />
                    ) : (
                      item.name?.charAt(0).toUpperCase()
                    )}
                  </div>

                  <div className="admin-user-info">
                    <h3>{item.name}</h3>
                    <p>{item.email}</p>
                    <small>Posts: {item.totalPosts}</small>
                  </div>

                  <span
                    className={
                      item.role === "admin" ? "admin-role" : "user-role"
                    }
                  >
                    {item.role}
                  </span>

                  <button
                    className="view-posts-btn"
                    onClick={() => fetchUserPosts(item)}
                  >
                    View Posts
                  </button>
                </div>
              ))}
            </div>

            <div className="admin-pagination">
              <button
                disabled={userPage <= 1 || usersLoading}
                onClick={() => fetchUsers(userPage - 1)}
              >
                Previous
              </button>

              <span>
                Page {userPage} of {totalPages}
              </span>

              <button
                disabled={userPage >= totalPages || usersLoading}
                onClick={() => fetchUsers(userPage + 1)}
              >
                Next
              </button>
            </div>
          </>
        )}
      </section>

      {selectedUser && (
        <section className="user-posts-section">
          <div className="user-posts-header">
            <div>
              <h2>{selectedUser.name}'s Posts</h2>
              <p>{selectedUser.email}</p>
            </div>

            <button
              onClick={() => {
                setSelectedUser(null);
                setUserPosts([]);
              }}
            >
              Close
            </button>
          </div>

          {postsLoading ? (
            <p>Loading posts...</p>
          ) : userPosts.length === 0 ? (
            <p>This user has not created any posts yet.</p>
          ) : (
            <div className="user-posts-grid">
              {userPosts.map((post) => (
                <div className="user-post-card" key={post._id}>
                  <img src={post.imageUrl} alt="User post" />
                  <p>{post.caption}</p>
                  <small>{new Date(post.createdAt).toLocaleDateString()}</small>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default AdminUsers;
