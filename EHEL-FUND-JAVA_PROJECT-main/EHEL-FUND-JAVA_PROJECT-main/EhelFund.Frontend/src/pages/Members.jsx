import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../config/axiosConfig";
import ConfirmModal from "../components/ConfirmModal";

function Members() {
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
    role === "CHAIRMAN";

  const canDelete = role === "SUPER_ADMIN";

  const [members, setMembers] = useState([]);

  const [search, setSearch] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const [fetchingMembers, setFetchingMembers] =
    useState(true);

  const [confirmOpen, setConfirmOpen] = useState(false);

  const [selectedMember, setSelectedMember] =
    useState(null);

  const [currentPage, setCurrentPage] = useState(1);

  const membersPerPage = 10;

  const initialFormData = {
    fullName: "",
    phone: "",
    clan: "",
    subClan: "",
    gender: "",
    address: "",
    status: "ACTIVE",
  };

  const [formData, setFormData] =
    useState(initialFormData);

  useEffect(() => {
    fetchMembers();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, genderFilter, statusFilter]);

  const extractMembers = (responseData) => {
    if (Array.isArray(responseData)) {
      return responseData;
    }

    if (Array.isArray(responseData?.members)) {
      return responseData.members;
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

      if (typeof responseData.errors === "object") {
        return Object.values(
          responseData.errors
        ).join(", ");
      }
    }

    return fallbackMessage;
  };

  const fetchMembers = async () => {
    try {
      setFetchingMembers(true);

      const response = await api.get("/members");

      setMembers(extractMembers(response.data));
    } catch (error) {
      console.error("FETCH MEMBERS ERROR:", error);

      toast.error(
        getErrorMessage(
          error,
          "Failed to load members."
        )
      );
    } finally {
      setFetchingMembers(false);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    let updatedValue = value;

    if (name === "phone") {
      updatedValue = value.replace(/\D/g, "");
    }

    if (
      name === "fullName" ||
      name === "clan" ||
      name === "subClan"
    ) {
      updatedValue = value.replace(/[0-9]/g, "");
    }

    if (name === "address") {
      updatedValue = value.replace(/[0-9]/g, "");
    }

    setFormData((previousData) => ({
      ...previousData,
      [name]: updatedValue,
    }));
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData(initialFormData);
  };

  const validateForm = () => {
    const lettersPattern = /^[\p{L}\s.'-]+$/u;
    const addressPattern = /^[\p{L}\s,.'/-]+$/u;
    const phonePattern = /^\d+$/;

    if (!formData.fullName.trim()) {
      toast.warning("Member full name is required.");
      return false;
    }

    if (
      !lettersPattern.test(formData.fullName.trim())
    ) {
      toast.warning(
        "Member full name must contain letters only."
      );
      return false;
    }

    if (!formData.phone.trim()) {
      toast.warning("Phone number is required.");
      return false;
    }

    if (!phonePattern.test(formData.phone.trim())) {
      toast.warning(
        "Phone number must contain numbers only."
      );
      return false;
    }

    if (formData.phone.trim().length > 30) {
      toast.warning(
        "Phone number cannot exceed 30 digits."
      );
      return false;
    }

    if (!formData.clan.trim()) {
      toast.warning("Clan is required.");
      return false;
    }

    if (!lettersPattern.test(formData.clan.trim())) {
      toast.warning(
        "Clan must contain letters only."
      );
      return false;
    }

    if (
      formData.subClan.trim() &&
      !lettersPattern.test(formData.subClan.trim())
    ) {
      toast.warning(
        "Sub Clan must contain letters only."
      );
      return false;
    }

    if (!formData.gender) {
      toast.warning("Please select gender.");
      return false;
    }

    if (
      formData.address.trim() &&
      !addressPattern.test(formData.address.trim())
    ) {
      toast.warning(
        "Address cannot contain numbers."
      );
      return false;
    }

    if (!formData.status) {
      toast.warning(
        "Please select member status."
      );
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    const requestData = {
      fullName: formData.fullName.trim(),
      phone: formData.phone.trim(),
      clan: formData.clan.trim(),
      subClan: formData.subClan.trim() || null,
      gender: formData.gender,
      address: formData.address.trim() || null,
      status: formData.status,
    };

    try {
      setLoading(true);

      if (editingId) {
        await api.put(
          `/members/${editingId}`,
          requestData
        );

        toast.success(
          "Member updated successfully."
        );
      } else {
        await api.post("/members", requestData);

        toast.success(
          "Member created successfully."
        );
      }

      resetForm();
      await fetchMembers();
    } catch (error) {
      console.error("SAVE MEMBER ERROR:", error);

      toast.error(
        getErrorMessage(
          error,
          editingId
            ? "Failed to update member."
            : "Failed to create member."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (member) => {
    setEditingId(member.id);

    setFormData({
      fullName: member.fullName || "",
      phone: member.phone || "",
      clan: member.clan || "",
      subClan: member.subClan || "",
      gender: member.gender || "",
      address: member.address || "",
      status: member.status || "ACTIVE",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const openDeleteConfirm = (member) => {
    setSelectedMember(member);
    setConfirmOpen(true);
  };

  const closeDeleteConfirm = () => {
    setSelectedMember(null);
    setConfirmOpen(false);
  };

  const confirmDeleteMember = async () => {
    if (!selectedMember?.id) {
      closeDeleteConfirm();
      return;
    }

    try {
      setLoading(true);

      await api.delete(
        `/members/${selectedMember.id}`
      );

      toast.success(
        "Member deleted successfully."
      );

      if (editingId === selectedMember.id) {
        resetForm();
      }

      await fetchMembers();
    } catch (error) {
      console.error("DELETE MEMBER ERROR:", error);

      toast.error(
        getErrorMessage(
          error,
          "Failed to delete member."
        )
      );
    } finally {
      setLoading(false);
      closeDeleteConfirm();
    }
  };

  const filteredMembers = members.filter(
    (member) => {
      const keyword = search.trim().toLowerCase();

      const fullName =
        member.fullName?.toLowerCase() || "";

      const phone =
        member.phone?.toLowerCase() || "";

      const clan =
        member.clan?.toLowerCase() || "";

      const subClan =
        member.subClan?.toLowerCase() || "";

      const address =
        member.address?.toLowerCase() || "";

      const matchesSearch =
        !keyword ||
        fullName.includes(keyword) ||
        phone.includes(keyword) ||
        clan.includes(keyword) ||
        subClan.includes(keyword) ||
        address.includes(keyword);

      const matchesGender =
        !genderFilter ||
        member.gender === genderFilter;

      const matchesStatus =
        !statusFilter ||
        member.status === statusFilter;

      return (
        matchesSearch &&
        matchesGender &&
        matchesStatus
      );
    }
  );

  const totalPages = Math.ceil(
    filteredMembers.length / membersPerPage
  );

  const safeCurrentPage =
    totalPages > 0
      ? Math.min(currentPage, totalPages)
      : 1;

  const indexOfLast =
    safeCurrentPage * membersPerPage;

  const indexOfFirst =
    indexOfLast - membersPerPage;

  const currentMembers = filteredMembers.slice(
    indexOfFirst,
    indexOfLast
  );

  const activeMembers = members.filter(
    (member) => member.status === "ACTIVE"
  ).length;

  const inactiveMembers = members.filter(
    (member) => member.status === "INACTIVE"
  ).length;

  const maleMembers = members.filter(
    (member) => member.gender === "MALE"
  ).length;

  const femaleMembers = members.filter(
    (member) => member.gender === "FEMALE"
  ).length;

  const formatEnumValue = (value) => {
    if (!value) {
      return "-";
    }

    return value
      .toLowerCase()
      .split("_")
      .map(
        (word) =>
          word.charAt(0).toUpperCase() +
          word.slice(1)
      )
      .join(" ");
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Members Management</h1>

          <p>Total Members: {members.length}</p>
        </div>
      </div>

      <div
        className="cards"
        style={{
          marginBottom: "20px",
        }}
      >
        <div className="card">
          <h3>Total Members</h3>
          <p>{members.length}</p>
        </div>

        <div className="card">
          <h3>Active</h3>
          <p>{activeMembers}</p>
        </div>

        <div className="card">
          <h3>Inactive</h3>
          <p>{inactiveMembers}</p>
        </div>

        <div className="card">
          <h3>Male</h3>
          <p>{maleMembers}</p>
        </div>

        <div className="card">
          <h3>Female</h3>
          <p>{femaleMembers}</p>
        </div>
      </div>

      {canManage && (
        <div className="form-card">
          <h3>
            {editingId
              ? "Edit Member"
              : "Add Member"}
          </h3>

          <div className="form-grid">
            <input
              type="text"
              name="fullName"
              placeholder="Member Name"
              value={formData.fullName}
              onChange={handleChange}
              maxLength={150}
              disabled={loading}
            />

            <input
              type="text"
              name="phone"
              placeholder="Phone Number"
              value={formData.phone}
              onChange={handleChange}
              maxLength={30}
              inputMode="numeric"
              disabled={loading}
            />

            <input
              type="text"
              name="clan"
              placeholder="Clan"
              value={formData.clan}
              onChange={handleChange}
              maxLength={100}
              disabled={loading}
            />

            <input
              type="text"
              name="subClan"
              placeholder="Sub Clan"
              value={formData.subClan}
              onChange={handleChange}
              maxLength={100}
              disabled={loading}
            />

            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="">
                Select Gender
              </option>

              <option value="MALE">Male</option>

              <option value="FEMALE">
                Female
              </option>
            </select>

            <input
              type="text"
              name="address"
              placeholder="Address"
              value={formData.address}
              onChange={handleChange}
              maxLength={255}
              disabled={loading}
            />

            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="ACTIVE">
                Active
              </option>

              <option value="INACTIVE">
                Inactive
              </option>
            </select>
          </div>

          <button
            type="button"
            className="primary-btn"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading
              ? "Saving..."
              : editingId
              ? "Update Member"
              : "Create Member"}
          </button>

          {editingId && (
            <button
              type="button"
              className="delete-btn"
              onClick={resetForm}
              disabled={loading}
              style={{
                marginLeft: "10px",
              }}
            >
              Cancel
            </button>
          )}
        </div>
      )}

      <div className="form-card">
        <h3>Search & Filters</h3>

        <div className="form-grid">
          <input
            type="text"
            placeholder="Search by name, phone, clan, sub clan or address..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />

          <select
            value={genderFilter}
            onChange={(event) =>
              setGenderFilter(event.target.value)
            }
          >
            <option value="">
              All Genders
            </option>

            <option value="MALE">Male</option>

            <option value="FEMALE">
              Female
            </option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
          >
            <option value="">
              All Statuses
            </option>

            <option value="ACTIVE">
              Active
            </option>

            <option value="INACTIVE">
              Inactive
            </option>
          </select>
        </div>
      </div>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Full Name</th>
              <th>Phone</th>
              <th>Clan</th>
              <th>Sub Clan</th>
              <th>Gender</th>
              <th>Address</th>
              <th>Status</th>

              {canManage && <th>Action</th>}
            </tr>
          </thead>

          <tbody>
            {fetchingMembers ? (
              <tr>
                <td
                  colSpan={canManage ? 9 : 8}
                  style={{
                    textAlign: "center",
                    padding: "25px",
                  }}
                >
                  Loading members...
                </td>
              </tr>
            ) : currentMembers.length > 0 ? (
              currentMembers.map(
                (member, index) => (
                  <tr key={member.id}>
                    <td>
                      {indexOfFirst + index + 1}
                    </td>

                    <td>
                      {member.fullName || "-"}
                    </td>

                    <td>
                      {member.phone || "-"}
                    </td>

                    <td>
                      {member.clan || "-"}
                    </td>

                    <td>
                      {member.subClan || "-"}
                    </td>

                    <td>
                      {formatEnumValue(
                        member.gender
                      )}
                    </td>

                    <td>
                      {member.address || "-"}
                    </td>

                    <td>
                      <span
                        className={
                          member.status === "ACTIVE"
                            ? "status-pill status-active"
                            : "status-pill status-inactive"
                        }
                      >
                        {formatEnumValue(
                          member.status
                        )}
                      </span>
                    </td>

                    {canManage && (
                      <td>
                        <button
                          type="button"
                          className="edit-btn"
                          onClick={() =>
                            handleEdit(member)
                          }
                          disabled={loading}
                        >
                          Edit
                        </button>

                        {canDelete && (
                          <button
                            type="button"
                            className="delete-btn"
                            onClick={() =>
                              openDeleteConfirm(
                                member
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
                  colSpan={canManage ? 9 : 8}
                  style={{
                    textAlign: "center",
                    padding: "25px",
                  }}
                >
                  No Members Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: "20px",
        }}
      >
        <p>
          Showing {currentMembers.length} of{" "}
          {filteredMembers.length} Members
        </p>

        <div
          style={{
            display: "flex",
            gap: "10px",
          }}
        >
          <button
            type="button"
            className="primary-btn"
            disabled={safeCurrentPage === 1}
            onClick={() =>
              setCurrentPage((page) =>
                Math.max(page - 1, 1)
              )
            }
          >
            Previous
          </button>

          <span
            style={{
              padding: "10px 15px",
              fontWeight: "bold",
            }}
          >
            {safeCurrentPage} / {totalPages || 1}
          </span>

          <button
            type="button"
            className="primary-btn"
            disabled={
              totalPages === 0 ||
              safeCurrentPage === totalPages
            }
            onClick={() =>
              setCurrentPage((page) =>
                Math.min(
                  page + 1,
                  totalPages
                )
              )
            }
          >
            Next
          </button>
        </div>
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="Delete Member"
        message={
          selectedMember
            ? `Are you sure you want to delete ${selectedMember.fullName}? This action cannot be undone.`
            : "Are you sure you want to delete this member?"
        }
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={confirmDeleteMember}
        onCancel={closeDeleteConfirm}
      />
    </div>
  );
}

export default Members;