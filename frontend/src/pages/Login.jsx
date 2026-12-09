import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";

import API from "../services/api";
import { setLoading, setError } from "../features/auth/authSlice";

import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLocalLoading] = useState(false);
  const [error, setLocalError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");

    if (!email.trim() || !password) {
      setLocalError("Email and password are required");
      return;
    }

    try {
      setLocalLoading(true);
      dispatch(setLoading(true));
      dispatch(setError(null));

      const response = await API.post("/auth/login", {
        email: email.trim(),
        password,
      });

      navigate("/verify-otp", {
        state: { email: email.trim(), userId: response.data.userId },
      });
    } catch (err) {
      console.log("LOGIN ERROR:", err);
      console.log("ERROR RESPONSE:", err.response);
      console.log("ERROR MESSAGE:", err.message);
      const message = err.response?.data?.message || "Login failed";

      setLocalError(message);
      dispatch(setError(message));
    } finally {
      setLocalLoading(false);
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h1 className="login-logo">PostSphere.</h1>

        <h2 className="login-heading">Welcome Back!</h2>

        <p className="login-subtitle">Login to connect with your community</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <div>
            <label>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
            />
          </div>

          <div>
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
          </div>

          <div className="forgot-password-link">
            <Link to="/forgot-password">Forgot Password?</Link>
          </div>

          {error && <p className="login-error">{error}</p>}

          <button className="login-button" type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="login-footer">
          Don't have an account? <Link to="/register">Create Account</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
