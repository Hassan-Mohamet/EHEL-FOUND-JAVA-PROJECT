import { NavLink } from "react-router-dom";

import {
  MdDashboard,
  MdPeople,
  MdAttachMoney,
  MdRequestPage,
  MdBarChart,
  MdSettings,
  MdGroup,
} from "react-icons/md";

function Sidebar({ collapsed }) {
  let user = null;

  try {
    user = JSON.parse(sessionStorage.getItem("user"));
  } catch {
    sessionStorage.removeItem("user");
  }

  const role = user?.role || "";

  const canAccess = (allowedRoles) => {
    return allowedRoles.includes(role);
  };

  const allRoles = [
    "SUPER_ADMIN",
    "CHAIRMAN",
    "TREASURER",
    "FAMILY_REPRESENTATIVE",
    "HOUSEHOLD_HEAD",
    "MEMBER",
  ];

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

  const mainMenu = [
    {
      path: "/dashboard",
      name: "Dashboard",
      icon: <MdDashboard />,
      roles: allRoles,
    },
    {
      path: "/users",
      name: "Users",
      icon: <MdGroup />,
      roles: ["SUPER_ADMIN"],
    },
    {
      path: "/members",
      name: "Members",
      icon: <MdPeople />,
      roles: allRoles,
    },
    {
      path: "/contributions",
      name: "Contributions",
      icon: <MdAttachMoney />,
      roles: allRoles,
    },
    {
      path: "/requests",
      name: "Requests",
      icon: <MdRequestPage />,
      roles: requestRoles,
    },
    {
      path: "/reports",
      name: "Reports",
      icon: <MdBarChart />,
      roles: reportRoles,
    },
  ];

  return (
    <div className={collapsed ? "sidebar collapsed" : "sidebar"}>
      <div
        style={{
          paddingBottom: "25px",
          marginBottom: "20px",
          borderBottom: "1px solid rgba(255,255,255,.12)",
          textAlign: collapsed ? "center" : "left",
        }}
      >
        <h2
          className="logo"
          style={{
            marginBottom: 0,
            fontSize: collapsed ? "24px" : "30px",
            fontWeight: "700",
            letterSpacing: "1px",
          }}
        >
          {collapsed ? "EF" : "EHEL FUND"}
        </h2>
      </div>

      <div className="menu">
        {mainMenu
          .filter((item) => canAccess(item.roles))
          .map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                isActive ? "menu-item active" : "menu-item"
              }
            >
              <span className="menu-icon">{item.icon}</span>

              {!collapsed && <span>{item.name}</span>}
            </NavLink>
          ))}
      </div>

      {role === "SUPER_ADMIN" && (
        <div className="bottom-menu">
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              isActive ? "menu-item active" : "menu-item"
            }
          >
            <span className="menu-icon">
              <MdSettings />
            </span>

            {!collapsed && <span>Settings</span>}
          </NavLink>
        </div>
      )}
    </div>
  );
}

export default Sidebar;