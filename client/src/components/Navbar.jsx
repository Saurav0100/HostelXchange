import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getMyNotifications, markNotificationAsRead } from "../services/api";

function Navbar() {
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  const userName = user?.name || user?.fullName || "Student";
  const userEmail = user?.email || "";

  const initials = userName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  const fetchNotifications = async () => {
    if (!token) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    try {
      const data = await getMyNotifications(token);
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (error) {
      console.error("Failed to fetch notifications:", error.message);
    }
  };

  useEffect(() => {
    fetchNotifications();

    if (!token) return;

    const interval = setInterval(fetchNotifications, 30000);

    return () => clearInterval(interval);
  }, [token]);

  const closeMenus = () => {
    setDashboardOpen(false);
    setProfileOpen(false);
    setNotificationOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    closeMenus();
    navigate("/login");
  };

  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.isRead) {
        await markNotificationAsRead(notification._id, token);

        setNotifications((previous) =>
          previous.map((item) =>
            item._id === notification._id ? { ...item, isRead: true } : item,
          ),
        );

        setUnreadCount((count) => Math.max(0, count - 1));
      }

      closeMenus();
      navigate("/notifications");
    } catch (error) {
      console.error("Failed to mark notification as read:", error.message);
    }
  };

  return (
    <nav className="navbar">
      <div className="container navbar-content">
        <Link to="/" className="logo" onClick={closeMenus}>
          <img
            src={`${import.meta.env.BASE_URL}hostelxchange-logo.png`}
            alt="HostelXChange - Have It. Need It. Exchange It."
            className="brand-logo"
          />
        </Link>

        <div className="nav-links">
          <Link to="/" onClick={closeMenus}>
            Home
          </Link>

          <Link to="/marketplace" onClick={closeMenus}>
            Marketplace
          </Link>

          <Link to="/compare" onClick={closeMenus}>
            Exchange
          </Link>

          {token && (
            <div className="dashboard-dropdown">
              <button
                type="button"
                className="dashboard-dropdown-btn"
                onClick={() => {
                  setDashboardOpen(!dashboardOpen);
                  setProfileOpen(false);
                  setNotificationOpen(false);
                }}
                aria-expanded={dashboardOpen}
              >
                Dashboard
                <span>{dashboardOpen ? "▲" : "▼"}</span>
              </button>

              {dashboardOpen && (
                <div className="dashboard-dropdown-menu">
                  <Link to="/student-dashboard" onClick={closeMenus}>
                    Student Dashboard
                  </Link>

                  <Link to="/seller-dashboard" onClick={closeMenus}>
                    Seller Dashboard
                  </Link>

                  <Link to="/add-product" onClick={closeMenus}>
                    Add Product
                  </Link>
                </div>
              )}
            </div>
          )}

          <Link to="/about" onClick={closeMenus}>
            About
          </Link>
        </div>

        <div className="nav-actions">
          {token ? (
            <>
              <div className="notification-dropdown">
                <button
                  type="button"
                  className="notification-bell-btn"
                  onClick={() => {
                    setNotificationOpen(!notificationOpen);
                    setDashboardOpen(false);
                    setProfileOpen(false);

                    if (!notificationOpen) {
                      fetchNotifications();
                    }
                  }}
                  aria-label={`Notifications, ${unreadCount} unread`}
                  aria-expanded={notificationOpen}
                >
                  <span>🔔</span>

                  {unreadCount > 0 && (
                    <span className="notification-badge">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </button>

                {notificationOpen && (
                  <div className="notification-dropdown-menu">
                    <div className="notification-menu-header">
                      <strong>Notifications</strong>
                      <span>{unreadCount} unread</span>
                    </div>

                    <div className="notification-menu-list">
                      {notifications.length === 0 ? (
                        <p className="notification-empty">
                          You're all caught up!
                        </p>
                      ) : (
                        notifications.slice(0, 5).map((notification) => (
                          <button
                            type="button"
                            key={notification._id}
                            className={`notification-item ${
                              notification.isRead ? "" : "unread"
                            }`}
                            onClick={() =>
                              handleNotificationClick(notification)
                            }
                          >
                            <strong>{notification.title}</strong>
                            <span>{notification.message}</span>
                            <small>
                              {new Date(
                                notification.createdAt,
                              ).toLocaleString()}
                            </small>
                          </button>
                        ))
                      )}
                    </div>

                    <Link
                      to="/notifications"
                      className="view-all-notifications"
                      onClick={closeMenus}
                    >
                      View All Notifications
                    </Link>
                  </div>
                )}
              </div>

              <div className="profile-dropdown">
                <button
                  type="button"
                  className="profile-avatar-btn"
                  onClick={() => {
                    setProfileOpen(!profileOpen);
                    setDashboardOpen(false);
                    setNotificationOpen(false);
                  }}
                  aria-label="Open profile menu"
                  aria-expanded={profileOpen}
                >
                  {initials || "U"}
                </button>

                {profileOpen && (
                  <div className="profile-dropdown-menu">
                    <div className="profile-menu-header">
                      <div className="profile-menu-avatar">
                        {initials || "U"}
                      </div>

                      <div className="profile-menu-user">
                        <strong>{userName}</strong>
                        <span>{userEmail || "Student account"}</span>
                      </div>
                    </div>

                    <div className="profile-menu-divider" />

                    <Link to="/profile" onClick={closeMenus}>
                      <span>👤</span> My Profile
                    </Link>

                    <Link to="/settings" onClick={closeMenus}>
                      <span>⚙️</span> Settings
                    </Link>

                    <Link to="/seller-dashboard" onClick={closeMenus}>
                      <span>📦</span> My Listings
                    </Link>

                    <Link to="/student-dashboard" onClick={closeMenus}>
                      <span>📋</span> Transaction History
                    </Link>

                    <div className="profile-menu-divider" />

                    <button
                      type="button"
                      className="profile-logout-btn"
                      onClick={handleLogout}
                    >
                      <span>↪</span> Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="login-link">
                Login
              </Link>

              <Link to="/register" className="register-btn">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
