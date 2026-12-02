import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";

import { FiGrid, FiUsers, FiFileText, FiUser, FiLogOut } from "react-icons/fi";

import API from "../services/api";
import { logout } from "../features/auth/authSlice";
import "./AdminSidebar.css";

function AdminSidebar() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const menuItems = [
    { name: "Dashboard", path: "/admin", icon: <FiGrid /> },
    { name: "Manage Users", path: "/admin/users", icon: <FiUsers /> },
    { name: "Manage Posts", path: "/admin/posts", icon: <FiFileText /> },
  ];

  const handleLogout = async () => {
    try {
      await API.post("/auth/logout");
    } catch (error) {
      console.log("Logout error:", error);
    } finally {
      dispatch(logout());
      toast.success("Logged out successfully!");
      navigate("/login");
    }
  };

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-brand">
        <h2>PostSphere.</h2>
        <span>ADMIN PANEL</span>
      </div>

      <nav className="admin-sidebar-menu">
        <p className="admin-menu-heading">MAIN MENU</p>

        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/admin"}
            className={({ isActive }) =>
              `admin-menu-item ${isActive ? "active" : ""}`
            }
          >
            {item.icon}
            <span>{item.name}</span>
          </NavLink>
        ))}

        <p className="admin-menu-heading">ACCOUNT</p>

        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `admin-menu-item ${isActive ? "active" : ""}`
          }
        >
          <FiUser />
          <span>My Profile</span>
        </NavLink>
      </nav>

      <button className="admin-menu-item admin-logout" onClick={handleLogout}>
        <FiLogOut />
        <span>Logout</span>
      </button>
    </aside>
  );
}

export default AdminSidebar;
