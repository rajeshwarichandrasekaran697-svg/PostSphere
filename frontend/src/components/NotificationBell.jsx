import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./NotificationBell.css";

function NotificationBell() {
  const navigate = useNavigate();

  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchUnreadCount = async () => {
    try {
      const response = await API.get("/notifications/unread-count");
      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      console.error("Unable to fetch unread count", error);
    }
  };

  const fetchNotifications = async () => {
    try {
      const response = await API.get("/notifications");
      setNotifications(response.data.notifications || []);
    } catch (error) {
      console.error("Unable to fetch notifications", error);
    }
  };

  useEffect(() => {
    fetchUnreadCount();

    const interval = setInterval(fetchUnreadCount, 15000);

    return () => clearInterval(interval);
  }, []);

  const handleBellClick = async () => {
    const nextState = !showNotifications;
    setShowNotifications(nextState);

    if (nextState) {
      await fetchNotifications();
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await API.patch(`/notifications/${notificationId}/read`);

      setNotifications((prev) =>
        prev.map((item) =>
          item._id === notificationId ? { ...item, isRead: true } : item,
        ),
      );

      await fetchUnreadCount();
    } catch (error) {
      console.error("Unable to mark notification as read", error);
    }
  };

  // Notification message
  const getNotificationMessage = (item) => {
    switch (item.type) {
      case "LIKE":
        return "liked your post";

      case "COMMENT":
        return "commented on your post";

      case "POST_CREATED":
        return "created a new post";

      default:
        return item.message;
    }
  };

  // Notification click
  const handleNotificationClick = async (item) => {
    if (!item.isRead) {
      await handleMarkAsRead(item._id);
    }

    setShowNotifications(false);

    if (item.postId?._id) {
      const commentsUrl = item.type === "COMMENT" ? "?comments=true" : "";

      navigate(`/post/${item.postId._id}${commentsUrl}`);
    }
  };

  // Keep Alan notifications and delete others
  const handleKeepAlanOnly = async () => {
    const alanNotification = notifications.find(
      (item) => item.senderId?.name === "Alan",
    );

    const alanId = alanNotification?.senderId?._id;

    if (!alanId || deleteLoading) return;

    const confirmed = window.confirm(
      "Delete all notifications except Alan's notifications?",
    );

    if (!confirmed) return;

    try {
      setDeleteLoading(true);

      await API.delete(`/notifications/except/${alanId}`);

      await fetchNotifications();
      await fetchUnreadCount();
    } catch (error) {
      console.error(
        "Unable to delete other notifications",
        error.response?.data || error.message,
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  const hasOtherSenders = notifications.some(
    (item) => item.senderId?.name !== "Alan",
  );

  return (
    <div className="notification-wrapper">
      <button
        className="notification-bell"
        onClick={handleBellClick}
        aria-label="Notifications"
      >
        <span className="bell-icon"></span>
        <span className="bell-symbol">🔔</span>

        {unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {showNotifications && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <h3>Notifications</h3>
            <span>{unreadCount} unread</span>
          </div>

          {hasOtherSenders && (
            <button
              className="clear-notifications-btn"
              onClick={handleKeepAlanOnly}
              disabled={deleteLoading}
            >
              {deleteLoading ? "Deleting..." : "Keep Alan Only"}
            </button>
          )}

          {notifications.length === 0 ? (
            <p className="no-notifications">No notifications yet</p>
          ) : (
            <div className="notification-list">
              {notifications.map((item) => (
                <div
                  key={item._id}
                  className={`notification-item ${
                    !item.isRead ? "unread" : ""
                  }`}
                  onClick={() => handleNotificationClick(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleNotificationClick(item);
                    }
                  }}
                >
                  <div className="notification-message">
                    <strong>{item.senderId?.name || "PostSphere"}</strong>

                    <p>{getNotificationMessage(item)}</p>

                    {item.postId?.caption && (
                      <small>{item.postId.caption}</small>
                    )}
                  </div>

                  {!item.isRead && <span className="unread-dot"></span>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
