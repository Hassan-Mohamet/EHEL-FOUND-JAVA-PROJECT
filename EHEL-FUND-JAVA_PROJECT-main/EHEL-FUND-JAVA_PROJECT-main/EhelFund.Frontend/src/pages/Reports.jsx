import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { exportCSV } from "../utils/exportCSV";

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

function Reports() {
  const initialReport = {
    totalMembers: 0,
    activeMembers: 0,
    inactiveMembers: 0,
    totalContributions: 0,
    paidContributions: 0,
    pendingContributions: 0,
    totalRequests: 0,
    approvedRequests: 0,
    rejectedRequests: 0,
    pendingRequests: 0,
  };

  const [report, setReport] = useState(initialReport);

  const [members, setMembers] = useState([]);
  const [contributions, setContributions] = useState([]);
  const [requests, setRequests] = useState([]);

  const [search, setSearch] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [loading, setLoading] = useState(true);

  const extractArray = (responseData, propertyName) => {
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

  const getErrorMessage = (
    error,
    fallbackMessage
  ) => {
    const responseData = error.response?.data;

    if (
      typeof responseData === "string" &&
      responseData.trim()
    ) {
      return responseData;
    }

    if (responseData?.message) {
      return responseData.message;
    }

    if (responseData?.error) {
      return responseData.error;
    }

    if (responseData?.errors) {
      if (Array.isArray(responseData.errors)) {
        return responseData.errors.join(", ");
      }

      if (
        typeof responseData.errors === "object"
      ) {
        return Object.values(
          responseData.errors
        ).join(", ");
      }
    }

    return fallbackMessage;
  };

  const getMemberName = (item) => {
    return (
      item?.member?.fullName ||
      item?.memberName ||
      item?.fullName ||
      "-"
    );
  };

  const getRequestTitle = (request) => {
    return (
      request?.title ||
      request?.reason ||
      "Emergency Request"
    );
  };

  const loadReport = async () => {
    try {
      setLoading(true);

      const [
        membersResponse,
        contributionsResponse,
        requestsResponse,
      ] = await Promise.all([
        api.get("/members"),
        api.get("/contributions"),
        api.get("/requests"),
      ]);

      const membersData = extractArray(
        membersResponse.data,
        "members"
      );

      const contributionsData = extractArray(
        contributionsResponse.data,
        "contributions"
      );

      const requestsData = extractArray(
        requestsResponse.data,
        "requests"
      );

      setMembers(membersData);
      setContributions(contributionsData);
      setRequests(requestsData);

      const totalContributionAmount =
        contributionsData.reduce(
          (sum, item) =>
            sum + Number(item.amount || 0),
          0
        );

      setReport({
        totalMembers: membersData.length,

        activeMembers: membersData.filter(
          (item) =>
            String(item.status).toUpperCase() ===
            "ACTIVE"
        ).length,

        inactiveMembers: membersData.filter(
          (item) =>
            String(item.status).toUpperCase() ===
            "INACTIVE"
        ).length,

        totalContributions:
          totalContributionAmount,

        paidContributions:
          contributionsData.filter(
            (item) =>
              String(item.status).toUpperCase() ===
              "PAID"
          ).length,

        pendingContributions:
          contributionsData.filter(
            (item) =>
              String(item.status).toUpperCase() ===
              "PENDING"
          ).length,

        totalRequests: requestsData.length,

        approvedRequests: requestsData.filter(
          (item) =>
            String(item.status).toUpperCase() ===
            "APPROVED"
        ).length,

        rejectedRequests: requestsData.filter(
          (item) =>
            String(item.status).toUpperCase() ===
            "REJECTED"
        ).length,

        pendingRequests: requestsData.filter(
          (item) =>
            String(item.status).toUpperCase() ===
            "PENDING"
        ).length,
      });
    } catch (error) {
      console.error(
        "LOAD REPORT ERROR:",
        error
      );

      toast.error(
        getErrorMessage(
          error,
          "Failed to load reports."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, []);

  const printReport = () => {
    window.print();
  };

  const exportFullReport = () => {
    const reportData = {
      generatedAt: new Date().toLocaleString(),
      summary: report,
      members,
      contributions,
      requests,
    };

    const blob = new Blob(
      [JSON.stringify(reportData, null, 2)],
      {
        type: "application/json",
      }
    );

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download =
      "ehel-fund-full-report.json";

    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    URL.revokeObjectURL(url);

    toast.success(
      "Full report exported successfully."
    );
  };

  const filteredContributions =
    contributions.filter((item) => {
      const keyword = search
        .trim()
        .toLowerCase();

      const memberName = getMemberName(item)
        .toLowerCase();

      const month = String(
        item.month || ""
      ).toLowerCase();

      const status = String(
        item.status || ""
      ).toLowerCase();

      const year = String(item.year || "");

      const amount = String(
        item.amount || ""
      );

      const matchesSearch =
        !keyword ||
        memberName.includes(keyword) ||
        month.includes(keyword) ||
        status.includes(keyword) ||
        year.includes(keyword) ||
        amount.includes(keyword);

      const matchesYear =
        !yearFilter ||
        String(item.year) ===
          String(yearFilter);

      const matchesStatus =
        !statusFilter ||
        item.status === statusFilter;

      return (
        matchesSearch &&
        matchesYear &&
        matchesStatus
      );
    });

  const filteredRequests = requests.filter(
    (item) => {
      const keyword = search
        .trim()
        .toLowerCase();

      if (!keyword) {
        return true;
      }

      const title = getRequestTitle(item)
        .toLowerCase();

      const memberName = getMemberName(item)
        .toLowerCase();

      const status = String(
        item.status || ""
      ).toLowerCase();

      const amount = String(
        item.amount || ""
      );

      return (
        title.includes(keyword) ||
        memberName.includes(keyword) ||
        status.includes(keyword) ||
        amount.includes(keyword)
      );
    }
  );

  const requestChartData = [
    {
      name: "Approved",
      value: report.approvedRequests,
    },
    {
      name: "Rejected",
      value: report.rejectedRequests,
    },
    {
      name: "Pending",
      value: report.pendingRequests,
    },
  ];

  const memberChartData = [
    {
      name: "Active",
      value: report.activeMembers,
    },
    {
      name: "Inactive",
      value: report.inactiveMembers,
    },
  ];

  const contributionChartData = [
    {
      name: "Paid",
      value: report.paidContributions,
    },
    {
      name: "Pending",
      value: report.pendingContributions,
    },
  ];

  const COLORS = [
    "#10b981",
    "#ef4444",
    "#f59e0b",
    "#2563eb",
  ];

  const years = [
    ...new Set(
      contributions
        .map((item) => item.year)
        .filter(Boolean)
    ),
  ].sort((firstYear, secondYear) =>
    Number(secondYear) - Number(firstYear)
  );

  const formatAmount = (amount) => {
    const numericAmount = Number(amount || 0);

    return numericAmount.toLocaleString(
      undefined,
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    );
  };

  const formatEnumValue = (value) => {
    if (!value) {
      return "-";
    }

    return String(value)
      .toLowerCase()
      .split("_")
      .map(
        (word) =>
          word.charAt(0).toUpperCase() +
          word.slice(1)
      )
      .join(" ");
  };

  const resetFilters = () => {
    setSearch("");
    setYearFilter("");
    setStatusFilter("");
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Reports</h1>

          <p>
            View summaries, analytics, and
            export reports.
          </p>
        </div>

        <div className="report-actions">
          <button
            type="button"
            className="primary-btn"
            onClick={printReport}
            disabled={loading}
          >
            🖨️ Print
          </button>

          <button
            type="button"
            className="primary-btn"
            onClick={exportFullReport}
            disabled={loading}
          >
            📦 Export JSON
          </button>
        </div>
      </div>

      <div className="cards">
        <div className="card">
          <h3>Total Members</h3>
          <p>
            {loading
              ? "..."
              : report.totalMembers}
          </p>
        </div>

        <div className="card">
          <h3>Total Contributions</h3>
          <p>
            $
            {loading
              ? "..."
              : formatAmount(
                  report.totalContributions
                )}
          </p>
        </div>

        <div className="card">
          <h3>Total Requests</h3>
          <p>
            {loading
              ? "..."
              : report.totalRequests}
          </p>
        </div>

        <div className="card">
          <h3>Pending Requests</h3>
          <p>
            {loading
              ? "..."
              : report.pendingRequests}
          </p>
        </div>
      </div>

      <div
        className="form-card"
        style={{ marginTop: "20px" }}
      >
        <h3>Report Filters</h3>

        <div className="form-grid">
          <input
            type="text"
            placeholder="Search report data..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />

          <select
            value={yearFilter}
            onChange={(event) =>
              setYearFilter(
                event.target.value
              )
            }
          >
            <option value="">
              All Years
            </option>

            {years.map((year) => (
              <option
                key={year}
                value={year}
              >
                {year}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value
              )
            }
          >
            <option value="">
              All Contribution Status
            </option>

            <option value="PAID">
              Paid
            </option>

            <option value="PENDING">
              Pending
            </option>
          </select>

          <button
            type="button"
            className="primary-btn"
            onClick={resetFilters}
          >
            Reset Filters
          </button>
        </div>
      </div>

      <div className="report-grid">
        <div className="card">
          <h2>Request Status</h2>

          <ResponsiveContainer
            width="100%"
            height={280}
          >
            <PieChart>
              <Pie
                data={requestChartData}
                dataKey="value"
                nameKey="name"
                outerRadius={90}
              >
                {requestChartData.map(
                  (entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={
                        COLORS[
                          index %
                            COLORS.length
                        ]
                      }
                    />
                  )
                )}
              </Pie>

              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2>Members Status</h2>

          <ResponsiveContainer
            width="100%"
            height={280}
          >
            <BarChart
              data={memberChartData}
            >
              <XAxis dataKey="name" />

              <YAxis allowDecimals={false} />

              <Tooltip />

              <Bar
                dataKey="value"
                fill="#2563eb"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="report-grid">
        <div className="card">
          <h2>Contribution Status</h2>

          <ResponsiveContainer
            width="100%"
            height={280}
          >
            <BarChart
              data={
                contributionChartData
              }
            >
              <XAxis dataKey="name" />

              <YAxis allowDecimals={false} />

              <Tooltip />

              <Bar
                dataKey="value"
                fill="#10b981"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2>Request Analytics</h2>

          <div className="report-list">
            <p>
              ✅ Approved Requests:{" "}
              <strong>
                {report.approvedRequests}
              </strong>
            </p>

            <p>
              ❌ Rejected Requests:{" "}
              <strong>
                {report.rejectedRequests}
              </strong>
            </p>

            <p>
              ⏳ Pending Requests:{" "}
              <strong>
                {report.pendingRequests}
              </strong>
            </p>

            <p>
              💰 Paid Contributions:{" "}
              <strong>
                {
                  report.paidContributions
                }
              </strong>
            </p>

            <p>
              🧾 Pending Contributions:{" "}
              <strong>
                {
                  report.pendingContributions
                }
              </strong>
            </p>
          </div>
        </div>
      </div>

      <div
        className="form-card"
        style={{ marginTop: "20px" }}
      >
        <h3>Export CSV</h3>

        <div className="report-actions">
          <button
            type="button"
            className="primary-btn"
            onClick={() =>
              exportCSV(
                members,
                "members"
              )
            }
            disabled={
              loading ||
              members.length === 0
            }
          >
            Export Members
          </button>

          <button
            type="button"
            className="primary-btn"
            onClick={() =>
              exportCSV(
                filteredContributions,
                "contributions"
              )
            }
            disabled={
              loading ||
              filteredContributions.length ===
                0
            }
          >
            Export Contributions
          </button>

          <button
            type="button"
            className="primary-btn"
            onClick={() =>
              exportCSV(
                filteredRequests,
                "requests"
              )
            }
            disabled={
              loading ||
              filteredRequests.length === 0
            }
          >
            Export Requests
          </button>
        </div>
      </div>

      <div className="report-grid">
        <div className="table-card">
          <table>
            <thead>
              <tr>
                <th>Member</th>
                <th>Amount</th>
                <th>Month</th>
                <th>Year</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    style={{
                      textAlign: "center",
                      padding: "25px",
                    }}
                  >
                    Loading contribution
                    records...
                  </td>
                </tr>
              ) : filteredContributions
                  .length > 0 ? (
                filteredContributions
                  .slice(0, 8)
                  .map((item) => (
                    <tr key={item.id}>
                      <td>
                        {getMemberName(
                          item
                        )}
                      </td>

                      <td>
                        $
                        {formatAmount(
                          item.amount
                        )}
                      </td>

                      <td>
                        {formatEnumValue(
                          item.month
                        )}
                      </td>

                      <td>
                        {item.year || "-"}
                      </td>

                      <td>
                        <span
                          className={
                            item.status ===
                            "PAID"
                              ? "status-pill status-paid"
                              : "status-pill status-pending"
                          }
                        >
                          {formatEnumValue(
                            item.status
                          )}
                        </span>
                      </td>
                    </tr>
                  ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    style={{
                      textAlign: "center",
                      padding: "25px",
                    }}
                  >
                    No contribution records
                    found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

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
              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    style={{
                      textAlign: "center",
                      padding: "25px",
                    }}
                  >
                    Loading request records...
                  </td>
                </tr>
              ) : filteredRequests.length >
                0 ? (
                filteredRequests
                  .slice(0, 8)
                  .map((item) => (
                    <tr key={item.id}>
                      <td>
                        {getRequestTitle(
                          item
                        )}
                      </td>

                      <td>
                        {getMemberName(
                          item
                        )}
                      </td>

                      <td>
                        $
                        {formatAmount(
                          item.amount
                        )}
                      </td>

                      <td>
                        <span
                          className={
                            item.status ===
                            "APPROVED"
                              ? "status-pill status-approved"
                              : item.status ===
                                "REJECTED"
                              ? "status-pill status-rejected"
                              : "status-pill status-pending"
                          }
                        >
                          {formatEnumValue(
                            item.status
                          )}
                        </span>
                      </td>
                    </tr>
                  ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    style={{
                      textAlign: "center",
                      padding: "25px",
                    }}
                  >
                    No request records found.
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

export default Reports;