import { useLocation, useNavigate } from "react-router-dom";

import {
  MdNotifications,
  MdMenu,
  MdDarkMode,
  MdLightMode,
  MdSettings,
  MdLogout,
  MdPerson,
} from "react-icons/md";

function Navbar({ darkMode, setDarkMode, collapsed, setCollapsed }) {
  const navigate = useNavigate();
  const location = useLocation();

  let user = null;

  try {
    const storedUser = sessionStorage.getItem("user");

    if (storedUser) {
      user = JSON.parse(storedUser);
    }
  } catch {
    sessionStorage.removeItem("user");
  }

  const role = user?.role || "";

  // The profile picture may remain in localStorage
  // because it can persist between browser sessions.
  const profilePicture = localStorage.getItem("profilePicture");

  const titles = {
    "/dashboard": "Dashboard",
    "/users": "Users",
    "/members": "Members",
    "/contributions": "Contributions",
    "/requests": "Requests",
    "/reports": "Reports",
    "/settings": "Settings",
    "/profile": "My Profile",
  };

  const pageTitle = titles[location.pathname] || "Dashboard";

  const formatRole = (roleName) => {
    if (!roleName) {
      return "System User";
    }

    return roleName
      .toLowerCase()
      .split("_")
      .map((word) => {
        return word.charAt(0).toUpperCase() + word.slice(1);
      })
      .join(" ");
  };

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("isAuthenticated");

    // Remove any old authentication left from the previous localStorage setup.
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("isAuthenticated");

    window.dispatchEvent(new Event("auth-change"));

    navigate("/login", {
      replace: true,
    });
  };

  return (
    <div className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="menu-toggle"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <MdMenu />
        </button>

        <div>
          <h2>{pageTitle}</h2>

          <p className="navbar-subtitle">
            Welcome back, {user?.fullName || "Admin"}
          </p>
        </div>
      </div>

      <div className="navbar-right">
        <div className="notification">
          <MdNotifications />

          <span className="notification-badge">3</span>

          <div className="notification-dropdown">
            <h4>Notifications</h4>

            <div className="notification-item">
              👥 New member added
            </div>

            <div className="notification-item">
              💰 Contribution received
            </div>

            <div className="notification-item">
              📄 New request submitted
            </div>
          </div>
        </div>

        <button
          type="button"
          className="theme-btn"
          onClick={() => setDarkMode(!darkMode)}
          aria-label={darkMode ? "Enable light mode" : "Enable dark mode"}
        >
          {darkMode ? <MdLightMode /> : <MdDarkMode />}
        </button>

        <div className="profile-menu">
          <div className="navbar-profile">
            {profilePicture ? (
              <img
                src={profilePicture}
                alt="Profile"
                className="navbar-profile-img"
              />
            ) : (
              <div className="avatar">
                {user?.fullName
                  ? user.fullName.charAt(0).toUpperCase()
                  : "A"}
              </div>
            )}

            <div className="navbar-user-info">
              <strong>{user?.fullName || "Admin User"}</strong>
              <span>{formatRole(role)}</span>
            </div>
          </div>

          <div className="profile-dropdown">
            <div className="profile-dropdown-header">
              <strong>{user?.fullName || "Admin User"}</strong>

              <span>
                {user?.email || "admin@ehelfund.com"}
              </span>
            </div>

            <div
              className="profile-item"
              onClick={() => navigate("/profile")}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  navigate("/profile");
                }
              }}
            >
              <MdPerson />
              My Profile
            </div>

            {role === "SUPER_ADMIN" && (
              <div
                className="profile-item"
                onClick={() => navigate("/settings")}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    navigate("/settings");
                  }
                }}
              >
                <MdSettings />
                Settings
              </div>
            )}

            <div
              className="profile-item logout-item"
              onClick={handleLogout}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  handleLogout();
                }
              }}
            >
              <MdLogout />
              Logout
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Navbar;