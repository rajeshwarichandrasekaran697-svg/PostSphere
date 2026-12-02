import { useEffect, useState } from "react";
import API from "../services/api";
import "./NotificationBell.css";

function NotificationBell() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);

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

      fetchUnreadCount();
    } catch (error) {
      console.error("Unable to mark notification as read", error);
    }
  };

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
                  onClick={() => handleMarkAsRead(item._id)}
                >
                  <div className="notification-message">
                    <strong>{item.senderId?.name || "PostSphere"}</strong>
                    <p>{item.message}</p>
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
