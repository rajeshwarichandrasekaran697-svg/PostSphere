import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

import "./ForgotPassword.css";

function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("/auth/forgot-password", {
        email: email.trim(),
      });

      navigate("/verify-reset-otp", {
        state: { email: email.trim() },
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to send OTP. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-page">
      <div className="forgot-card">
        <h1 className="forgot-logo">PostSphere.</h1>

        <h2>Forgot Password?</h2>

        <p>Enter your registered email address to receive a reset OTP.</p>

        <form onSubmit={handleSubmit}>
          <label>Email Address</label>

          <input
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          {error && <p className="forgot-error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Sending OTP..." : "Send OTP"}
          </button>
        </form>

        <Link to="/">Back to Login</Link>
      </div>
    </div>
  );
}

export default ForgotPassword;
