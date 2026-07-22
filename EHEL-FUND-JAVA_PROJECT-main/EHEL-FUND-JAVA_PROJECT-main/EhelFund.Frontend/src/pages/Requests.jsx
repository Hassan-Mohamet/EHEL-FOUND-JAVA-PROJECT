import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../config/axiosConfig";
import ConfirmModal from "../components/ConfirmModal";

function Requests() {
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

  const [showForm, setShowForm] = useState(false);
  const [requests, setRequests] = useState([]);
  const [members, setMembers] = useState([]);

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState("");

  const [loading, setLoading] = useState(false);

  const [fetchingData, setFetchingData] =
    useState(true);

  const [confirmOpen, setConfirmOpen] =
    useState(false);

  const [
    selectedRequestId,
    setSelectedRequestId,
  ] = useState(null);

  const initialFormData = {
    memberId: "",
    reason: "",
    amount: "",
    status: "PENDING",
  };

  const [formData, setFormData] =
    useState(initialFormData);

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
      console.error(
        "FETCH MEMBERS ERROR:",
        error
      );

      toast.error(
        getErrorMessage(
          error,
          "Failed to load members."
        )
      );
    }
  };

  const fetchRequests = async () => {
    try {
      const response = await api.get("/requests");

      const requestsData = extractArray(
        response.data,
        "requests"
      );

      setRequests(requestsData);
    } catch (error) {
      console.error(
        "FETCH REQUESTS ERROR:",
        error
      );

      toast.error(
        getErrorMessage(
          error,
          "Failed to load requests."
        )
      );
    }
  };

  const loadPageData = async () => {
    try {
      setFetchingData(true);

      await Promise.all([
        fetchMembers(),
        fetchRequests(),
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
      reason: "",
      amount: "",
      status: "PENDING",
    });
  };

  const validateForm = () => {
    if (!formData.memberId) {
      toast.warning("Please select a member.");
      return false;
    }

    if (!formData.reason.trim()) {
      toast.warning(
        "Request reason is required."
      );
      return false;
    }

    if (!String(formData.amount).trim()) {
      toast.warning(
        "Request amount is required."
      );
      return false;
    }

    const amount = Number(formData.amount);

    if (Number.isNaN(amount) || amount <= 0) {
      toast.warning(
        "Request amount must be greater than zero."
      );
      return false;
    }

    if (!formData.status) {
      toast.warning(
        "Please select request status."
      );
      return false;
    }

    return true;
  };

  const addRequest = async () => {
    if (!validateForm()) {
      return;
    }

    const requestData = {
      memberId: Number(formData.memberId),
      reason: formData.reason.trim(),
      amount: Number(formData.amount),
      status: formData.status,
    };

    try {
      setLoading(true);

      await api.post("/requests", requestData);

      toast.success(
        "Request created successfully."
      );

      resetForm();
      setShowForm(false);

      await fetchRequests();
    } catch (error) {
      console.error(
        "CREATE REQUEST ERROR:",
        error
      );

      toast.error(
        getErrorMessage(
          error,
          "Failed to create request."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const getRequestMemberId = (request) => {
    return (
      request.memberId ||
      request.member?.id ||
      null
    );
  };

  const updateStatus = async (
    request,
    newStatus
  ) => {
    const memberId =
      getRequestMemberId(request);

    if (!memberId) {
      toast.error(
        "The request member could not be identified."
      );
      return;
    }

    const requestData = {
      memberId: Number(memberId),
      reason:
        request.reason ||
        request.description ||
        request.title ||
        "",
      amount: Number(request.amount),
      status: newStatus,
    };

    try {
      setLoading(true);

      await api.put(
        `/requests/${request.id}`,
        requestData
      );

      toast.success(
        `Request ${newStatus.toLowerCase()} successfully.`
      );

      await fetchRequests();
    } catch (error) {
      console.error(
        "UPDATE REQUEST STATUS ERROR:",
        error
      );

      toast.error(
        getErrorMessage(
          error,
          "Failed to update request status."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const openDeleteConfirm = (id) => {
    setSelectedRequestId(id);
    setConfirmOpen(true);
  };

  const closeDeleteConfirm = () => {
    setSelectedRequestId(null);
    setConfirmOpen(false);
  };

  const confirmDeleteRequest = async () => {
    if (!selectedRequestId) {
      closeDeleteConfirm();
      return;
    }

    try {
      setLoading(true);

      await api.delete(
        `/requests/${selectedRequestId}`
      );

      toast.success(
        "Request deleted successfully."
      );

      await fetchRequests();
    } catch (error) {
      console.error(
        "DELETE REQUEST ERROR:",
        error
      );

      toast.error(
        getErrorMessage(
          error,
          "Failed to delete request."
        )
      );
    } finally {
      setLoading(false);
      closeDeleteConfirm();
    }
  };

  const getMemberName = (request) => {
    return (
      request.member?.fullName ||
      request.memberName ||
      request.fullName ||
      "-"
    );
  };

  const getReason = (request) => {
    return (
      request.reason ||
      request.description ||
      request.title ||
      "-"
    );
  };

  const pendingCount = requests.filter(
    (item) => item.status === "PENDING"
  ).length;

  const approvedCount = requests.filter(
    (item) => item.status === "APPROVED"
  ).length;

  const rejectedCount = requests.filter(
    (item) => item.status === "REJECTED"
  ).length;

  const totalAmount = requests.reduce(
    (sum, item) =>
      sum + Number(item.amount || 0),
    0
  );

  const filteredRequests = requests.filter(
    (request) => {
      const keyword = search
        .trim()
        .toLowerCase();

      const memberName =
        getMemberName(request).toLowerCase();

      const reason =
        getReason(request).toLowerCase();

      const amount = String(
        request.amount || ""
      );

      const status = String(
        request.status || ""
      ).toLowerCase();

      const matchesSearch =
        !keyword ||
        memberName.includes(keyword) ||
        reason.includes(keyword) ||
        amount.includes(keyword) ||
        status.includes(keyword);

      const matchesStatus =
        !statusFilter ||
        request.status === statusFilter;

      return (
        matchesSearch && matchesStatus
      );
    }
  );

  const getStatusClass = (status) => {
    if (status === "APPROVED") {
      return "status-pill status-approved";
    }

    if (status === "REJECTED") {
      return "status-pill status-rejected";
    }

    return "status-pill status-pending";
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

  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString(
      undefined,
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    );
  };

  const formatDate = (value) => {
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
          <h1>Emergency Requests</h1>

          <p>
            Total Requests: {requests.length}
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
              : "+ New Request"}
          </button>
        )}
      </div>

      <div
        className="cards"
        style={{ marginBottom: "20px" }}
      >
        <div className="card">
          <h3>Total Requests</h3>
          <p>{requests.length}</p>
        </div>

        <div className="card">
          <h3>Pending</h3>
          <p>{pendingCount}</p>
        </div>

        <div className="card">
          <h3>Approved</h3>
          <p>{approvedCount}</p>
        </div>

        <div className="card">
          <h3>Rejected</h3>
          <p>{rejectedCount}</p>
        </div>

        <div className="card">
          <h3>Total Amount</h3>
          <p>${formatAmount(totalAmount)}</p>
        </div>
      </div>

      {showForm && canManage && (
        <div className="form-card">
          <h3>New Emergency Request</h3>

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
              name="reason"
              placeholder="Request Reason"
              value={formData.reason}
              onChange={handleChange}
              maxLength={500}
              disabled={loading}
            />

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
              name="status"
              value={formData.status}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="PENDING">
                Pending
              </option>

              <option value="APPROVED">
                Approved
              </option>

              <option value="REJECTED">
                Rejected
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
              adding an emergency request.
            </p>
          )}

          <button
            type="button"
            className="primary-btn"
            onClick={addRequest}
            disabled={
              loading ||
              members.length === 0
            }
          >
            {loading
              ? "Saving..."
              : "Save Request"}
          </button>
        </div>
      )}

      <div className="form-card">
        <h3>Search & Filter Requests</h3>

        <div className="form-grid">
          <input
            type="text"
            placeholder="Search member, reason, amount or status..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value
              )
            }
          >
            <option value="">
              All Statuses
            </option>

            <option value="PENDING">
              Pending
            </option>

            <option value="APPROVED">
              Approved
            </option>

            <option value="REJECTED">
              Rejected
            </option>
          </select>
        </div>
      </div>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Member</th>
              <th>Reason</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Created</th>

              {canManage && <th>Action</th>}
            </tr>
          </thead>

          <tbody>
            {fetchingData ? (
              <tr>
                <td
                  colSpan={canManage ? 7 : 6}
                  style={{
                    textAlign: "center",
                    padding: "30px",
                  }}
                >
                  Loading requests...
                </td>
              </tr>
            ) : filteredRequests.length > 0 ? (
              filteredRequests.map(
                (request, index) => (
                  <tr key={request.id}>
                    <td>{index + 1}</td>

                    <td>
                      {getMemberName(request)}
                    </td>

                    <td>
                      {getReason(request)}
                    </td>

                    <td>
                      $
                      {formatAmount(
                        request.amount
                      )}
                    </td>

                    <td>
                      <span
                        className={getStatusClass(
                          request.status
                        )}
                      >
                        {formatEnumValue(
                          request.status
                        )}
                      </span>
                    </td>

                    <td>
                      {formatDate(
                        request.createdAt
                      )}
                    </td>

                    {canManage && (
                      <td>
                        {request.status !==
                          "APPROVED" && (
                          <button
                            type="button"
                            className="edit-btn"
                            onClick={() =>
                              updateStatus(
                                request,
                                "APPROVED"
                              )
                            }
                            disabled={loading}
                          >
                            Approve
                          </button>
                        )}

                        {request.status !==
                          "REJECTED" && (
                          <button
                            type="button"
                            className="delete-btn"
                            onClick={() =>
                              updateStatus(
                                request,
                                "REJECTED"
                              )
                            }
                            disabled={loading}
                          >
                            Reject
                          </button>
                        )}

                        {canDelete && (
                          <button
                            type="button"
                            className="delete-btn"
                            onClick={() =>
                              openDeleteConfirm(
                                request.id
                              )
                            }
                            disabled={loading}
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                )
              )
            ) : (
              <tr>
                <td
                  colSpan={canManage ? 7 : 6}
                  style={{
                    textAlign: "center",
                    padding: "30px",
                  }}
                >
                  No requests found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="Delete Request"
        message="Are you sure you want to delete this request? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={confirmDeleteRequest}
        onCancel={closeDeleteConfirm}
      />
    </div>
  );
}

export default Requests;