import { useNavigate } from "react-router-dom";
import "./SideBar.css";

function Sidebar({ onCreatePost, onLogout }) {
  const navigate = useNavigate();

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

        <button onClick={() => navigate("/chat")}>
          <span>💬</span> Chat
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
