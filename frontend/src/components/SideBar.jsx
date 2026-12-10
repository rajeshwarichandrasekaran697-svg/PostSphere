import { useEffect, useState } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";
import "./SideBar.css";

function Sidebar({ onCreatePost, onLogout }) {
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const res = await API.get("/chat/unread-count");
        setUnreadCount(res.data.unreadCount);
      } catch (error) {
        console.log("Unread count error:", error);
      }
    };

    fetchUnreadCount();
  }, []);

  return (
    <aside className="instagram-sidebar">
      <h1 className="sidebar-logo">PostSphere</h1>

      <nav className="sidebar-menu">
        <button onClick={() => navigate("/user")}>
          <span>⌂</span> Home
        </button>

        <button onClick={onCreatePost}>
          <span>＋</span> Create Post
        </button>

        <button onClick={() => navigate("/saved-posts")}>
          <span>🔖</span> Saved Posts
        </button>

        <button onClick={() => navigate("/chat")} className="chat-menu-btn">
          <span className="chat-icon-wrapper">
            💬
            {unreadCount > 0 && (
              <span className="unread-badge">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </span>
          Chat
        </button>

        <button onClick={() => navigate("/profile")}>
          <span>◉</span> Profile
        </button>

        <button onClick={onLogout}>
          <span>↪</span> Logout
        </button>
      </nav>
    </aside>
  );
}

export default Sidebar;
