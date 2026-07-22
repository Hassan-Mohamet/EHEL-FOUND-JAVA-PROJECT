import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import Dashboard from "../pages/Dashboard";
import Members from "../pages/Members";
import Contributions from "../pages/Contributions";
import Requests from "../pages/Requests";
import Reports from "../pages/Reports";
import Settings from "../pages/Settings";
import Profile from "../pages/Profile";
import Users from "../pages/Users";
import Login from "../pages/Login";

const clearOldLocalStorageAuthentication = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("isAuthenticated");
};

const clearSessionAuthentication = () => {
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("user");
  sessionStorage.removeItem("isAuthenticated");
};

const getUser = () => {
  try {
    const storedUser = sessionStorage.getItem("user");

    if (!storedUser) {
      return null;
    }

    return JSON.parse(storedUser);
  } catch {
    clearSessionAuthentication();
    return null;
  }
};

const getTokenPayload = (token) => {
  try {
    const tokenParts = token.split(".");

    if (tokenParts.length !== 3) {
      return null;
    }

    const normalizedPayload = tokenParts[1]
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const decodedPayload = decodeURIComponent(
      window
        .atob(normalizedPayload)
        .split("")
        .map((character) => {
          return `%${character
            .charCodeAt(0)
            .toString(16)
            .padStart(2, "0")}`;
        })
        .join("")
    );

    return JSON.parse(decodedPayload);
  } catch {
    return null;
  }
};

const hasValidToken = () => {
  const token = sessionStorage.getItem("token");

  if (!token) {
    return false;
  }

  const payload = getTokenPayload(token);

  if (!payload || !payload.exp) {
    return false;
  }

  const currentTimeInSeconds = Math.floor(Date.now() / 1000);

  return payload.exp > currentTimeInSeconds;
};

const isLoggedIn = () => {
  const authenticated =
    sessionStorage.getItem("isAuthenticated") === "true";

  const user = getUser();
  const validToken = hasValidToken();

  if (!authenticated || !user || !validToken) {
    clearSessionAuthentication();
    return false;
  }

  return true;
};

function Forbidden() {
  return (
    <div className="error-page">
      <h1>403</h1>
      <h2>Access Denied</h2>
      <p>You do not have permission to access this page.</p>

      <Link to="/dashboard" className="primary-btn">
        Back to Dashboard
      </Link>
    </div>
  );
}

function NotFound() {
  return (
    <div className="error-page">
      <h1>404</h1>
      <h2>Page Not Found</h2>
      <p>The page you are looking for does not exist.</p>

      <Link to="/dashboard" className="primary-btn">
        Back to Dashboard
      </Link>
    </div>
  );
}

function ProtectedPage({ children, allowedRoles }) {
  const user = getUser();

  if (!isLoggedIn()) {
    return <Navigate to="/login" replace />;
  }

  if (!user?.role || !allowedRoles.includes(user.role)) {
    return <Forbidden />;
  }

  return children;
}

function AppRouter() {
  const [darkMode, setDarkMode] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    clearOldLocalStorageAuthentication();
    return isLoggedIn();
  });

  useEffect(() => {
    const checkAuth = () => {
      clearOldLocalStorageAuthentication();
      setIsAuthenticated(isLoggedIn());
    };

    window.addEventListener("storage", checkAuth);
    window.addEventListener("focus", checkAuth);
    window.addEventListener("auth-change", checkAuth);

    checkAuth();

    return () => {
      window.removeEventListener("storage", checkAuth);
      window.removeEventListener("focus", checkAuth);
      window.removeEventListener("auth-change", checkAuth);
    };
  }, []);

  const allRoles = [
    "SUPER_ADMIN",
    "CHAIRMAN",
    "TREASURER",
    "FAMILY_REPRESENTATIVE",
    "HOUSEHOLD_HEAD",
    "MEMBER",
  ];

  const superAdminOnly = ["SUPER_ADMIN"];

  const requestRoles = [
    "SUPER_ADMIN",
    "CHAIRMAN",
    "TREASURER",
    "FAMILY_REPRESENTATIVE",
    "MEMBER",
  ];

  const reportRoles = [
    "SUPER_ADMIN",
    "CHAIRMAN",
    "TREASURER",
    "FAMILY_REPRESENTATIVE",
    "HOUSEHOLD_HEAD",
  ];

  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />
        }
      />

      <Route
        path="/*"
        element={
          isAuthenticated ? (
            <div className={darkMode ? "app dark" : "app"}>
              <Sidebar collapsed={collapsed} />

              <div className="main-content">
                <Navbar
                  darkMode={darkMode}
                  setDarkMode={setDarkMode}
                  collapsed={collapsed}
                  setCollapsed={setCollapsed}
                />

                <div className="page-content">
                  <Routes>
                    <Route
                      path="/"
                      element={<Navigate to="/dashboard" replace />}
                    />

                    <Route
                      path="/dashboard"
                      element={
                        <ProtectedPage allowedRoles={allRoles}>
                          <Dashboard />
                        </ProtectedPage>
                      }
                    />

                    <Route
                      path="/users"
                      element={
                        <ProtectedPage allowedRoles={superAdminOnly}>
                          <Users />
                        </ProtectedPage>
                      }
                    />

                    <Route
                      path="/members"
                      element={
                        <ProtectedPage allowedRoles={allRoles}>
                          <Members />
                        </ProtectedPage>
                      }
                    />

                    <Route
                      path="/contributions"
                      element={
                        <ProtectedPage allowedRoles={allRoles}>
                          <Contributions />
                        </ProtectedPage>
                      }
                    />

                    <Route
                      path="/requests"
                      element={
                        <ProtectedPage allowedRoles={requestRoles}>
                          <Requests />
                        </ProtectedPage>
                      }
                    />

                    <Route
                      path="/reports"
                      element={
                        <ProtectedPage allowedRoles={reportRoles}>
                          <Reports />
                        </ProtectedPage>
                      }
                    />

                    <Route
                      path="/settings"
                      element={
                        <ProtectedPage allowedRoles={superAdminOnly}>
                          <Settings />
                        </ProtectedPage>
                      }
                    />

                    <Route
                      path="/profile"
                      element={
                        <ProtectedPage allowedRoles={allRoles}>
                          <Profile />
                        </ProtectedPage>
                      }
                    />

                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </div>
              </div>
            </div>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
    </Routes>
  );
}

export default AppRouter;