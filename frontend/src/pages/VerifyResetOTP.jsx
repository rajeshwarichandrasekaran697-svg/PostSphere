import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import API from "../services/api";

import "./VerifyResetOTP.css";

function VerifyResetOTP() {
  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email;

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email) {
      navigate("/forgot-password");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("Enter a valid 6-digit OTP");
      return;
    }

    try {
      setLoading(true);

      await API.post("/auth/verify-reset-otp", {
        email,
        otp,
      });

      navigate("/reset-password", {
        state: { email },
      });
    } catch (err) {
      setError(err.response?.data?.message || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reset-otp-page">
      <div className="reset-otp-card">
        <h1>PostSphere.</h1>
        <h2>Verify Reset OTP</h2>

        <p>Enter the 6-digit OTP sent to your registered email.</p>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            inputMode="numeric"
            maxLength="6"
            placeholder="Enter 6-digit OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          />

          {error && <p className="reset-otp-error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>

        <Link to="/forgot-password">Back</Link>
      </div>
    </div>
  );
}

export default VerifyResetOTP;
