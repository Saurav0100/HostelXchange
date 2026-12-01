
import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from "../services/api";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const fetchNotifications = useCallback(async () => {
    try {
      setError("");
      const data = await getMyNotifications(token);

      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      setError(err.message || "Unable to load notifications.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleMarkAsRead = async (id) => {
    try {
      await markNotificationAsRead(id, token);

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id ? { ...item, isRead: true } : item
        )
      );

      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (err) {
      setError(err.message || "Unable to update notification.");
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsAsRead(token);

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true }))
      );

      setUnreadCount(0);
    } catch (err) {
      setError(err.message || "Unable to update notifications.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteNotification(id, token);

      const deletedNotification = notifications.find(
        (item) => item._id === id
      );

      setNotifications((previous) =>
        previous.filter((item) => item._id !== id)
      );

      if (deletedNotification && !deletedNotification.isRead) {
        setUnreadCount((count) => Math.max(0, count - 1));
      }
    } catch (err) {
      setError(err.message || "Unable to delete notification.");
    }
  };

  return (
    <main className="notifications-page">
      <div className="notifications-container">
        <div className="notifications-heading">
          <div>
            <p className="notifications-eyebrow">YOUR ACTIVITY</p>
            <h1>Notifications</h1>
            <p>Stay updated with your HostelXChange activity.</p>
          </div>

          <span className="notifications-count">
            {unreadCount} unread
          </span>
        </div>

        <div className="notifications-toolbar">
          <h2>All Notifications</h2>

          {unreadCount > 0 && (
            <button
              type="button"
              className="notifications-mark-all"
              onClick={handleMarkAllAsRead}
            >
              Mark all as read
            </button>
          )}
        </div>

        {error && (
          <div className="notifications-error">
            {error}
          </div>
        )}

        {loading ? (
          <div className="notifications-empty">
            Loading notifications...
          </div>
        ) : notifications.length === 0 ? (
          <div className="notifications-empty">
            <div className="notifications-empty-icon">🔔</div>
            <h3>You're all caught up!</h3>
            <p>You don't have any notifications yet.</p>
            <Link to="/marketplace">Explore Marketplace</Link>
          </div>
        ) : (
          <div className="notifications-list">
            {notifications.map((notification) => (
              <article
                key={notification._id}
                className={`notifications-card ${
                  notification.isRead ? "read" : "unread"
                }`}
              >
                <div className="notifications-card-icon">
                  {notification.type === "NEW_REQUEST"
                    ? "📩"
                    : notification.type === "REQUEST_ACCEPTED"
                    ? "✅"
                    : notification.type === "REQUEST_REJECTED"
                    ? "❌"
                    : notification.type === "REQUEST_CANCELLED"
                    ? "↩️"
                    : notification.type === "TRANSACTION_COMPLETED"
                    ? "🎉"
                    : "🔔"}
                </div>

                <div className="notifications-card-content">
                  <div className="notifications-card-title">
                    <h3>{notification.title}</h3>

                    {!notification.isRead && (
                      <span className="notifications-unread-dot" />
                    )}
                  </div>

                  <p>{notification.message}</p>

                  <small>
                    {new Date(notification.createdAt).toLocaleString()}
                  </small>

                  <div className="notifications-card-actions">
                    {!notification.isRead && (
                      <button
                        type="button"
                        onClick={() => handleMarkAsRead(notification._id)}
                      >
                        Mark as read
                      </button>
                    )}

                    <button
                      type="button"
                      className="notifications-delete"
                      onClick={() => handleDelete(notification._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default Notifications;
