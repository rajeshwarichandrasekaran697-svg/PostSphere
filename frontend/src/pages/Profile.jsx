import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import API from "../services/api";
import { setCredentials } from "../features/auth/authSlice";
import "./Profile.css";

function Profile() {
  const dispatch = useDispatch();

  const { user, accessToken } = useSelector((state) => state.auth);

  const [name, setName] = useState(user?.name || "");
  const [selectedImage, setSelectedImage] = useState(null);
  const [preview, setPreview] = useState(user?.profileImage || "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setName(user?.name || "");
    setPreview(user?.profileImage || "");
  }, [user]);

  // Image preview
  useEffect(() => {
    if (!selectedImage) return;

    const imageUrl = URL.createObjectURL(selectedImage);
    setPreview(imageUrl);

    return () => URL.revokeObjectURL(imageUrl);
  }, [selectedImage]);

  // Select image
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    console.log("SELECTED FILE:", file);

    setMessage("");
    setError("");

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed");
      setSelectedImage(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be below 5MB");
      setSelectedImage(null);
      return;
    }

    setSelectedImage(file);
  };

  // Update profile
  const handleUpdate = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!name.trim()) {
      setError("Name is required");
      return;
    }

    try {
      setLoading(true);

      let response;

      if (selectedImage) {
        const formData = new FormData();

        formData.append("name", name.trim());
        formData.append("profileImage", selectedImage);

        console.log("FORM DATA:");
        for (const [key, value] of formData.entries()) {
          console.log(key, value);
        }

        response = await API.patch("/users/me", formData);
      } else {
        response = await API.patch("/users/me", {
          name: name.trim(),
        });
      }

      const updatedUser = response.data.user;

      dispatch(
        setCredentials({
          user: updatedUser,
          accessToken,
        }),
      );

      setSelectedImage(null);
      setPreview(updatedUser.profileImage || "");

      setMessage("Profile updated successfully!");
    } catch (err) {
      console.error("PROFILE UPDATE ERROR:", err);

      setError(err.response?.data?.message || "Profile update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-container">
      <div className="profile-card">
        <h1>My Profile</h1>

        <p className="profile-subtitle">View and update your account details</p>

        {/* Profile Image Preview */}
        <div className="profile-avatar">
          {preview ? (
            <img src={preview} alt="Profile" />
          ) : name ? (
            name.charAt(0).toUpperCase()
          ) : (
            "U"
          )}
        </div>

        {/* Single Image Input */}
        <label htmlFor="profileImage">Change Profile Picture</label>

        <input
          id="profileImage"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleImageChange}
        />

        {selectedImage && (
          <p className="selected-image-name">{selectedImage.name}</p>
        )}

        <form onSubmit={handleUpdate}>
          <label>Name</label>

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
          />

          <label>Email</label>

          <input type="email" value={user?.email || ""} disabled />

          <label>Role</label>

          <input type="text" value={user?.role || "user"} disabled />

          {message && <p className="profile-success">{message}</p>}

          {error && <p className="profile-error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Updating..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Profile;
