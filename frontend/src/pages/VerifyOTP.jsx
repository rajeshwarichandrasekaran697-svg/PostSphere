import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import API from "../services/api";
import { setCredentials } from "../features/auth/authSlice";

import "./VerifyOTP.css";

function VerifyOTP() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const email = location.state?.email || "";
  const userId = location.state?.userId || "";

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email || !userId) {
      setError("Please login again");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("Enter a valid 6-digit OTP");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("/auth/verify-otp", {
        userId,
        otp,
      });

      const { user, accessToken } = response.data;

      dispatch(setCredentials({ user, accessToken }));

      toast.success("Login successful! Welcome to PostSphere.");

      navigate(user.role === "admin" ? "/admin" : "/user");
    } catch (err) {
      setError(err.response?.data?.message || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setError("");
    setSuccess("");

    if (!userId) {
      setError("Please login again");
      return;
    }

    try {
      setResendLoading(true);

      const response = await API.post("/auth/resend-otp", {
        userId,
      });

      setSuccess(response.data.message || "New OTP sent successfully");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to resend OTP");
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="otp-page">
      <div className="otp-card">
        <h1 className="otp-logo">PostSphere.</h1>

        <h2 className="otp-heading">Verify Your Email</h2>

        <p className="otp-description">
          We've sent a 6-digit verification code to
          <br />
          <strong>{email}</strong>
        </p>

        <form className="otp-form" onSubmit={handleVerify}>
          <input
            className="otp-input"
            type="text"
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            placeholder="000000"
            maxLength={6}
            inputMode="numeric"
          />

          {error && <p className="otp-error">{error}</p>}
          {success && <p className="otp-success">{success}</p>}

          <button
            className="otp-verify-button"
            type="submit"
            disabled={loading}
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>

        <button
          className="otp-resend-button"
          type="button"
          onClick={handleResendOTP}
          disabled={resendLoading}
        >
          {resendLoading ? "Sending..." : "Resend OTP"}
        </button>
      </div>
    </div>
  );
}

export default VerifyOTP;
