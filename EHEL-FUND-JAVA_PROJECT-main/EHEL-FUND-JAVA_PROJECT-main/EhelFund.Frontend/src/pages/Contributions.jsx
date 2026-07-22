import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../config/axiosConfig";
import ConfirmModal from "../components/ConfirmModal";

function Contributions() {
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

  const canManage =
    role === "SUPER_ADMIN" ||
    role === "CHAIRMAN" ||
    role === "TREASURER";

  const canDelete = role === "SUPER_ADMIN";

  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;

  const monthOptions = [
    { value: 1, label: "January" },
    { value: 2, label: "February" },
    { value: 3, label: "March" },
    { value: 4, label: "April" },
    { value: 5, label: "May" },
    { value: 6, label: "June" },
    { value: 7, label: "July" },
    { value: 8, label: "August" },
    { value: 9, label: "September" },
    { value: 10, label: "October" },
    { value: 11, label: "November" },
    { value: 12, label: "December" },
  ];

  const [showForm, setShowForm] = useState(false);
  const [members, setMembers] = useState([]);
  const [contributions, setContributions] =
    useState([]);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] =
    useState(true);

  const [confirmOpen, setConfirmOpen] =
    useState(false);

  const [
    selectedContributionId,
    setSelectedContributionId,
  ] = useState(null);

  const [formData, setFormData] = useState({
    memberId: "",
    amount: "",
    month: String(currentMonth),
    year: String(currentYear),
    status: "PAID",
  });

  const extractArray = (
    responseData,
    propertyName
  ) => {
    if (Array.isArray(responseData)) {
      return responseData;
    }

    if (
      Array.isArray(
        responseData?.[propertyName]
      )
    ) {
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

  const fetchMembers = async () => {
    try {
      const response = await api.get("/members");

      const membersData = extractArray(
        response.data,
        "members"
      );

      setMembers(membersData);

      setFormData((previousData) => {
        if (
          previousData.memberId ||
          membersData.length === 0
        ) {
          return previousData;
        }

        return {
          ...previousData,
          memberId: String(membersData[0].id),
        };
      });
    } catch (error) {
      console.error("FETCH MEMBERS ERROR:", error);

      toast.error(
        getErrorMessage(
          error,
          "Failed to load members."
        )
      );
    }
  };

  const fetchContributions = async () => {
    try {
      const response = await api.get(
        "/contributions"
      );

      const contributionsData = extractArray(
        response.data,
        "contributions"
      );

      setContributions(contributionsData);
    } catch (error) {
      console.error(
        "FETCH CONTRIBUTIONS ERROR:",
        error
      );

      toast.error(
        getErrorMessage(
          error,
          "Failed to load contributions."
        )
      );
    }
  };

  const loadPageData = async () => {
    try {
      setFetchingData(true);

      await Promise.all([
        fetchMembers(),
        fetchContributions(),
      ]);
    } finally {
      setFetchingData(false);
    }
  };

  useEffect(() => {
    loadPageData();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    let updatedValue = value;

    if (name === "amount") {
      updatedValue = value.replace(
        /[^0-9.]/g,
        ""
      );

      const parts = updatedValue.split(".");

      if (parts.length > 2) {
        updatedValue = `${parts[0]}.${parts
          .slice(1)
          .join("")}`;
      }
    }

    if (name === "year") {
      updatedValue = value.replace(/\D/g, "");
    }

    setFormData((previousData) => ({
      ...previousData,
      [name]: updatedValue,
    }));
  };

  const resetForm = () => {
    setFormData({
      memberId:
        members.length > 0
          ? String(members[0].id)
          : "",
      amount: "",
      month: String(currentMonth),
      year: String(currentYear),
      status: "PAID",
    });
  };

  const validateForm = () => {
    if (!formData.memberId) {
      toast.warning("Please select a member.");
      return false;
    }

    if (!String(formData.amount).trim()) {
      toast.warning(
        "Contribution amount is required."
      );
      return false;
    }

    const amount = Number(formData.amount);

    if (Number.isNaN(amount) || amount <= 0) {
      toast.warning(
        "Contribution amount must be greater than zero."
      );
      return false;
    }

    const month = Number(formData.month);

    if (
      !Number.isInteger(month) ||
      month < 1 ||
      month > 12
    ) {
      toast.warning(
        "Please select a valid month."
      );
      return false;
    }

    const year = Number(formData.year);

    if (
      !Number.isInteger(year) ||
      year < 2000
    ) {
      toast.warning(
        "Please enter a valid year."
      );
      return false;
    }

    return true;
  };

  const addContribution = async () => {
    if (!validateForm()) {
      return;
    }

    const requestData = {
      memberId: Number(formData.memberId),
      amount: Number(formData.amount),
      month: Number(formData.month),
      year: Number(formData.year),
      status: formData.status,
      paymentDate: null,
    };

    try {
      setLoading(true);

      await api.post(
        "/contributions",
        requestData
      );

      toast.success(
        "Contribution saved successfully."
      );

      resetForm();
      setShowForm(false);

      await fetchContributions();
    } catch (error) {
      console.error(
        "SAVE CONTRIBUTION ERROR:",
        error
      );

      toast.error(
        getErrorMessage(
          error,
          "Failed to save contribution."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const openDeleteConfirm = (id) => {
    setSelectedContributionId(id);
    setConfirmOpen(true);
  };

  const closeDeleteConfirm = () => {
    setSelectedContributionId(null);
    setConfirmOpen(false);
  };

  const confirmDeleteContribution = async () => {
    if (!selectedContributionId) {
      closeDeleteConfirm();
      return;
    }

    try {
      setLoading(true);

      await api.delete(
        `/contributions/${selectedContributionId}`
      );

      toast.success(
        "Contribution deleted successfully."
      );

      await fetchContributions();
    } catch (error) {
      console.error(
        "DELETE CONTRIBUTION ERROR:",
        error
      );

      toast.error(
        getErrorMessage(
          error,
          "Failed to delete contribution."
        )
      );
    } finally {
      setLoading(false);
      closeDeleteConfirm();
    }
  };

  const getMemberName = (contribution) => {
    return (
      contribution.member?.fullName ||
      contribution.memberName ||
      contribution.fullName ||
      "-"
    );
  };

  const getMonthName = (monthNumber) => {
    const month = monthOptions.find(
      (item) =>
        item.value === Number(monthNumber)
    );

    return month?.label || "-";
  };

  const totalAmount = contributions.reduce(
    (sum, item) =>
      sum + Number(item.amount || 0),
    0
  );

  const paidCount = contributions.filter(
    (item) => item.status === "PAID"
  ).length;

  const pendingCount = contributions.filter(
    (item) => item.status === "PENDING"
  ).length;

  const filteredContributions =
    contributions.filter((item) => {
      const keyword = search
        .trim()
        .toLowerCase();

      if (!keyword) {
        return true;
      }

      const memberName =
        getMemberName(item).toLowerCase();

      const monthName = getMonthName(
        item.month
      ).toLowerCase();

      const monthNumber = String(
        item.month || ""
      );

      const status = String(
        item.status || ""
      ).toLowerCase();

      const year = String(item.year || "");

      const amount = String(item.amount || "");

      return (
        memberName.includes(keyword) ||
        monthName.includes(keyword) ||
        monthNumber.includes(keyword) ||
        status.includes(keyword) ||
        year.includes(keyword) ||
        amount.includes(keyword)
      );
    });

  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString(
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

  const formatPaymentDate = (value) => {
    if (!value) {
      return "-";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleDateString();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Contributions</h1>

          <p>
            Total Records: {contributions.length}
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            className="primary-btn"
            onClick={() =>
              setShowForm(
                (previousValue) =>
                  !previousValue
              )
            }
            disabled={loading}
          >
            {showForm
              ? "Close Form"
              : "+ Add Contribution"}
          </button>
        )}
      </div>

      <div
        className="cards"
        style={{ marginBottom: "20px" }}
      >
        <div className="card">
          <h3>Total Contributions</h3>
          <p>${formatAmount(totalAmount)}</p>
        </div>

        <div className="card">
          <h3>Paid Records</h3>
          <p>{paidCount}</p>
        </div>

        <div className="card">
          <h3>Pending Records</h3>
          <p>{pendingCount}</p>
        </div>

        <div className="card">
          <h3>Members</h3>
          <p>{members.length}</p>
        </div>
      </div>

      {showForm && canManage && (
        <div className="form-card">
          <h3>Add Contribution</h3>

          <div className="form-grid">
            <select
              name="memberId"
              value={formData.memberId}
              onChange={handleChange}
              disabled={
                loading ||
                members.length === 0
              }
            >
              <option value="">
                Select Member
              </option>

              {members.map((member) => (
                <option
                  key={member.id}
                  value={member.id}
                >
                  {member.fullName}
                </option>
              ))}
            </select>

            <input
              type="text"
              name="amount"
              placeholder="Amount"
              value={formData.amount}
              onChange={handleChange}
              inputMode="decimal"
              disabled={loading}
            />

            <select
              name="month"
              value={formData.month}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="">
                Select Month
              </option>

              {monthOptions.map((month) => (
                <option
                  key={month.value}
                  value={month.value}
                >
                  {month.label}
                </option>
              ))}
            </select>

            <input
              type="text"
              name="year"
              placeholder="Year"
              value={formData.year}
              onChange={handleChange}
              inputMode="numeric"
              maxLength={4}
              disabled={loading}
            />

            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="PAID">Paid</option>

              <option value="PENDING">
                Pending
              </option>
            </select>
          </div>

          {members.length === 0 && (
            <p
              style={{
                marginBottom: "15px",
                color: "#b45309",
              }}
            >
              Create at least one member before
              adding a contribution.
            </p>
          )}

          <button
            type="button"
            className="primary-btn"
            onClick={addContribution}
            disabled={
              loading ||
              members.length === 0
            }
          >
            {loading
              ? "Saving..."
              : "Save Contribution"}
          </button>
        </div>
      )}

      <div className="form-card">
        <h3>Search Contributions</h3>

        <div className="form-grid">
          <input
            type="text"
            placeholder="Search by member, amount, month, year or status..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>
      </div>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Member</th>
              <th>Amount</th>
              <th>Month</th>
              <th>Year</th>
              <th>Status</th>
              <th>Payment Date</th>

              {canManage && <th>Action</th>}
            </tr>
          </thead>

          <tbody>
            {fetchingData ? (
              <tr>
                <td
                  colSpan={canManage ? 8 : 7}
                  style={{
                    textAlign: "center",
                    padding: "30px",
                  }}
                >
                  Loading contributions...
                </td>
              </tr>
            ) : filteredContributions.length >
              0 ? (
              filteredContributions.map(
                (item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>

                    <td>
                      {getMemberName(item)}
                    </td>

                    <td>
                      ${formatAmount(item.amount)}
                    </td>

                    <td>
                      {getMonthName(item.month)}
                    </td>

                    <td>{item.year || "-"}</td>

                    <td>
                      <span
                        className={
                          item.status === "PAID"
                            ? "status-pill status-paid"
                            : "status-pill status-pending"
                        }
                      >
                        {formatEnumValue(
                          item.status
                        )}
                      </span>
                    </td>

                    <td>
                      {formatPaymentDate(
                        item.paymentDate
                      )}
                    </td>

                    {canManage && (
                      <td>
                        {canDelete ? (
                          <button
                            type="button"
                            className="delete-btn"
                            onClick={() =>
                              openDeleteConfirm(
                                item.id
                              )
                            }
                            disabled={loading}
                          >
                            Delete
                          </button>
                        ) : (
                          "-"
                        )}
                      </td>
                    )}
                  </tr>
                )
              )
            ) : (
              <tr>
                <td
                  colSpan={canManage ? 8 : 7}
                  style={{
                    textAlign: "center",
                    padding: "30px",
                  }}
                >
                  No contributions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="Delete Contribution"
        message="Are you sure you want to delete this contribution? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={
          confirmDeleteContribution
        }
        onCancel={closeDeleteConfirm}
      />
    </div>
  );
}

export default Contributions;