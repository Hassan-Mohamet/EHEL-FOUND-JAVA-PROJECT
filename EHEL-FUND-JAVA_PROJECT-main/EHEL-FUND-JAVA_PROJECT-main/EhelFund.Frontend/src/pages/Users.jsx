import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../config/axiosConfig";

function Users() {
  const [users, setUsers] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchingUsers, setFetchingUsers] = useState(true);

  const roles = [
    {
      value: "SUPER_ADMIN",
      label: "Super Admin",
    },
    {
      value: "CHAIRMAN",
      label: "Chairman",
    },
    {
      value: "TREASURER",
      label: "Treasurer",
    },
    {
      value: "FAMILY_REPRESENTATIVE",
      label: "Family Representative",
    },
    {
      value: "HOUSEHOLD_HEAD",
      label: "Household Head",
    },
    {
      value: "MEMBER",
      label: "Member",
    },
  ];

  const initialFormData = {
    fullName: "",
    email: "",
    phone: "",
    password: "",
    role: "",
    status: "ACTIVE",
  };

  const [formData, setFormData] = useState(initialFormData);

  useEffect(() => {
    fetchUsers();
  }, []);

  const extractUsers = (responseData) => {
    if (Array.isArray(responseData)) {
      return responseData;
    }

    if (Array.isArray(responseData?.users)) {
      return responseData.users;
    }

    if (Array.isArray(responseData?.content)) {
      return responseData.content;
    }

    return [];
  };

  const getErrorMessage = (error, fallbackMessage) => {
    const responseData = error.response?.data;

    if (typeof responseData === "string" && responseData.trim()) {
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
        return Object.values(responseData.errors).join(", ");
      }
    }

    return fallbackMessage;
  };

  const fetchUsers = async () => {
    try {
      setFetchingUsers(true);

      const response = await api.get("/users");

      setUsers(extractUsers(response.data));
    } catch (error) {
      console.error("FETCH USERS ERROR:", error);

      toast.error(
        getErrorMessage(error, "Failed to load users.")
      );
    } finally {
      setFetchingUsers(false);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setEditingId(null);
  };

  const validateForm = () => {
    if (!formData.fullName.trim()) {
      toast.warning("Full name is required.");
      return false;
    }

    if (!formData.email.trim()) {
      toast.warning("Email is required.");
      return false;
    }

    if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      toast.warning("Please enter a valid email address.");
      return false;
    }

    if (!formData.role) {
      toast.warning("Please select a role.");
      return false;
    }

    if (!editingId && !formData.password.trim()) {
      toast.warning("Password is required for a new user.");
      return false;
    }

    if (formData.password && formData.password.length < 6) {
      toast.warning("Password must be at least 6 characters.");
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
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim() || null,
      role: formData.role,
      status: formData.status,
    };

    if (formData.password.trim()) {
      requestData.password = formData.password;
    }

    try {
      setLoading(true);

      if (editingId) {
        await api.put(`/users/${editingId}`, requestData);
        toast.success("User updated successfully.");
      } else {
        await api.post("/users", requestData);
        toast.success("User created successfully.");
      }

      resetForm();
      await fetchUsers();
    } catch (error) {
      console.error("SAVE USER ERROR:", error);

      toast.error(
        getErrorMessage(
          error,
          editingId
            ? "Failed to update user."
            : "Failed to create user."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user) => {
    setEditingId(user.id);

    setFormData({
      fullName: user.fullName || "",
      email: user.email || "",
      phone: user.phone || "",
      password: "",
      role: user.role || "",
      status: user.status || "ACTIVE",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (user) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${user.fullName || "this user"}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/users/${user.id}`);

      toast.success("User deleted successfully.");

      if (editingId === user.id) {
        resetForm();
      }

      await fetchUsers();
    } catch (error) {
      console.error("DELETE USER ERROR:", error);

      toast.error(
        getErrorMessage(error, "Failed to delete user.")
      );
    }
  };

  const formatRole = (role) => {
    if (!role) {
      return "-";
    }

    const matchingRole = roles.find(
      (item) => item.value === role
    );

    if (matchingRole) {
      return matchingRole.label;
    }

    return role
      .toLowerCase()
      .split("_")
      .map(
        (word) =>
          word.charAt(0).toUpperCase() + word.slice(1)
      )
      .join(" ");
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Users</h1>
          <p>Manage system users and roles</p>
        </div>
      </div>

      <div className="form-card">
        <h3>{editingId ? "Edit User" : "Add User"}</h3>

        <div className="form-grid">
          <input
            type="text"
            name="fullName"
            placeholder="Full Name"
            value={formData.fullName}
            onChange={handleChange}
            disabled={loading}
          />

          <input
            type="email"
            name="email"
            placeholder="Email / Username"
            value={formData.email}
            onChange={handleChange}
            disabled={loading}
          />

          <input
            type="text"
            name="phone"
            placeholder="Phone"
            value={formData.phone}
            onChange={handleChange}
            disabled={loading}
          />

          <input
            type="password"
            name="password"
            placeholder={
              editingId
                ? "New Password (optional)"
                : "Password"
            }
            value={formData.password}
            onChange={handleChange}
            disabled={loading}
          />

          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            disabled={loading}
          >
            <option value="">Select Role / Permission</option>

            {roles.map((role) => (
              <option
                key={role.value}
                value={role.value}
              >
                {role.label}
              </option>
            ))}
          </select>

          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            disabled={loading}
          >
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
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
            ? "Update User"
            : "Create User"}
        </button>

        {editingId && (
          <button
            type="button"
            className="delete-btn"
            onClick={resetForm}
            disabled={loading}
            style={{ marginLeft: "10px" }}
          >
            Cancel
          </button>
        )}
      </div>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Full Name</th>
              <th>Email / Username</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {fetchingUsers ? (
              <tr>
                <td
                  colSpan="7"
                  style={{ textAlign: "center" }}
                >
                  Loading users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td
                  colSpan="7"
                  style={{ textAlign: "center" }}
                >
                  No users found
                </td>
              </tr>
            ) : (
              users.map((user, index) => (
                <tr key={user.id}>
                  <td>{index + 1}</td>
                  <td>{user.fullName || "-"}</td>
                  <td>{user.email || "-"}</td>
                  <td>{user.phone || "-"}</td>
                  <td>{formatRole(user.role)}</td>
                  <td>{user.status || "-"}</td>
                  <td>
                    <button
                      type="button"
                      className="edit-btn"
                      onClick={() => handleEdit(user)}
                      disabled={loading}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => handleDelete(user)}
                      disabled={loading}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Users;