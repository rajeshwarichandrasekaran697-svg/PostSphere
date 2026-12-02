import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

function ProtectedRoute({ children, allowedRole }) {
  const { user, isLoggedIn } = useSelector((state) => state.auth);

  if (!isLoggedIn || !user) {
    return <Navigate to="/" replace />;
  }

  // Check role only when allowedRole is provided
  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to={user.role === "admin" ? "/admin" : "/user"} replace />;
  }

  return children;
}

export default ProtectedRoute;
