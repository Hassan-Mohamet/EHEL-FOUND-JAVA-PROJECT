import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../config/axiosConfig";

import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function Dashboard() {
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    totalMembers: 0,
    totalContributions: 0,
    totalRequests: 0,
    pendingRequests: 0,
  });

  const [recentMembers, setRecentMembers] = useState([]);
  const [recentContributions, setRecentContributions] = useState([]);
  const [recentRequests, setRecentRequests] = useState([]);

  useEffect(() => {
    loadDashboard();
  }, []);

  const getArrayData = (responseData, propertyName) => {
    if (Array.isArray(responseData)) {
      return responseData;
    }

    if (Array.isArray(responseData?.[propertyName])) {
      return responseData[propertyName];
    }

    if (Array.isArray(responseData?.content)) {
      return responseData.content;
    }

    return [];
  };

  const loadDashboard = async () => {
    try {
      setLoading(true);

      const [membersResponse, contributionsResponse, requestsResponse] =
        await Promise.all([
          api.get("/members"),
          api.get("/contributions"),
          api.get("/requests"),
        ]);

      const membersData = getArrayData(
        membersResponse.data,
        "members"
      );

      const contributionsData = getArrayData(
        contributionsResponse.data,
        "contributions"
      );

      const requestsData = getArrayData(
        requestsResponse.data,
        "requests"
      );

      const totalContributionAmount = contributionsData.reduce(
        (total, contribution) => {
          return total + Number(contribution.amount || 0);
        },
        0
      );

      const pendingRequests = requestsData.filter((request) => {
        return request.status?.toUpperCase() === "PENDING";
      }).length;

      setStats({
        totalMembers: membersData.length,
        totalContributions: totalContributionAmount,
        totalRequests: requestsData.length,
        pendingRequests,
      });

      setRecentMembers(
        [...membersData]
          .sort((firstMember, secondMember) => {
            return Number(secondMember.id || 0) - Number(firstMember.id || 0);
          })
          .slice(0, 5)
      );

      setRecentContributions(
        [...contributionsData]
          .sort((firstContribution, secondContribution) => {
            return (
              Number(secondContribution.id || 0) -
              Number(firstContribution.id || 0)
            );
          })
          .slice(0, 5)
      );

      setRecentRequests(
        [...requestsData]
          .sort((firstRequest, secondRequest) => {
            return Number(secondRequest.id || 0) - Number(firstRequest.id || 0);
          })
          .slice(0, 5)
      );
    } catch (error) {
      console.error("DASHBOARD ERROR:", error);

      const backendMessage =
        error.response?.data?.message ||
        error.response?.data?.error;

      toast.error(backendMessage || "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  const analyticsData = [
    {
      name: "Members",
      value: stats.totalMembers,
    },
    {
      name: "Requests",
      value: stats.totalRequests,
    },
    {
      name: "Pending",
      value: stats.pendingRequests,
    },
  ];

  const pieChartData = analyticsData.filter((item) => item.value > 0);

  const COLORS = ["#2563eb", "#10b981", "#f59e0b"];

  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString(undefined, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  };

  const getMemberName = (item) => {
    return (
      item?.member?.fullName ||
      item?.member?.name ||
      item?.memberName ||
      "-"
    );
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="cards dashboard-cards">
          <div className="skeleton-card"></div>
          <div className="skeleton-card"></div>
          <div className="skeleton-card"></div>
          <div className="skeleton-card"></div>
        </div>

        <div className="dashboard-grid">
          <div className="skeleton-panel"></div>
          <div className="skeleton-panel"></div>
        </div>

        <div className="dashboard-grid">
          <div className="skeleton-panel"></div>
          <div className="skeleton-panel"></div>
        </div>

        <div
          className="skeleton-panel"
          style={{ marginTop: "20px" }}
        ></div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="cards dashboard-cards">
        <div className="card">
          <h3>Total Members</h3>
          <p>{stats.totalMembers}</p>
        </div>

        <div className="card">
          <h3>Total Contributions</h3>
          <p>${formatAmount(stats.totalContributions)}</p>
        </div>

        <div className="card">
          <h3>Total Requests</h3>
          <p>{stats.totalRequests}</p>
        </div>

        <div className="card">
          <h3>Pending Requests</h3>
          <p>{stats.pendingRequests}</p>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card dashboard-chart-card">
          <h2>System Analytics</h2>

          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={analyticsData}>
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#2563eb" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card dashboard-chart-card">
          <h2>Overview</h2>

          {pieChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={pieChartData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={90}
                >
                  {pieChartData.map((entry, index) => (
                    <Cell
                      key={`${entry.name}-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div
              style={{
                height: "280px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              No data available
            </div>
          )}
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card dashboard-table-card">
          <h2>Recent Members</h2>

          <div className="table-card">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                </tr>
              </thead>

              <tbody>
                {recentMembers.length > 0 ? (
                  recentMembers.map((member) => (
                    <tr key={member.id}>
                      <td>{member.fullName || member.name || "-"}</td>
                      <td>{member.phone || "-"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="2" style={{ textAlign: "center" }}>
                      No Members
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card dashboard-table-card">
          <h2>Recent Contributions</h2>

          <div className="table-card">
            <table>
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Amount</th>
                </tr>
              </thead>

              <tbody>
                {recentContributions.length > 0 ? (
                  recentContributions.map((contribution) => (
                    <tr key={contribution.id}>
                      <td>{getMemberName(contribution)}</td>
                      <td>${formatAmount(contribution.amount)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="2" style={{ textAlign: "center" }}>
                      No Contributions
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card dashboard-table-card">
        <h2>Recent Requests</h2>

        <div className="table-card">
          <table>
            <thead>
              <tr>
                <th>Reason</th>
                <th>Member</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {recentRequests.length > 0 ? (
                recentRequests.map((request) => (
                  <tr key={request.id}>
                    <td>{request.reason || request.title || "-"}</td>
                    <td>{getMemberName(request)}</td>
                    <td>${formatAmount(request.amount)}</td>
                    <td>
                      <span
                        className={
                          request.status === "APPROVED"
                            ? "status-pill status-approved"
                            : request.status === "REJECTED"
                            ? "status-pill status-rejected"
                            : "status-pill status-pending"
                        }
                      >
                        {request.status || "PENDING"}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" style={{ textAlign: "center" }}>
                    No Requests
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;