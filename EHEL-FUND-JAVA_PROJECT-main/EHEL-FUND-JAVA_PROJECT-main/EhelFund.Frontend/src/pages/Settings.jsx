import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../config/axiosConfig";
import ConfirmModal from "../components/ConfirmModal";

function Settings() {
  const defaultSettings = {
    defaultContribution: 5,
    gracePeriodDays: 15,
    penaltyMultiplier: 2,
  };

  const [theme, setTheme] = useState(
    localStorage.getItem("themeColor") || "blue"
  );

  const [settings, setSettings] = useState(defaultSettings);

  const [loading, setLoading] = useState(false);
  const [fetchingSettings, setFetchingSettings] =
    useState(true);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("themeColor", theme);
    document.body.setAttribute("data-theme", theme);
  }, [theme]);

  const getErrorMessage = (error, fallbackMessage) => {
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
        return Object.values(responseData.errors).join(", ");
      }
    }

    return fallbackMessage;
  };

  const normalizeSettingsResponse = (responseData) => {
    const data =
      responseData?.settings ||
      responseData?.data ||
      responseData ||
      {};

    return {
      defaultContribution:
        data.defaultContribution ??
        defaultSettings.defaultContribution,

      gracePeriodDays:
        data.gracePeriodDays ??
        defaultSettings.gracePeriodDays,

      penaltyMultiplier:
        data.penaltyMultiplier ??
        defaultSettings.penaltyMultiplier,
    };
  };

  const fetchSettings = async () => {
    try {
      setFetchingSettings(true);

      const response = await api.get("/settings");

      setSettings(
        normalizeSettingsResponse(response.data)
      );
    } catch (error) {
      console.error("FETCH SETTINGS ERROR:", error);

      toast.error(
        getErrorMessage(
          error,
          "Failed to load settings."
        )
      );
    } finally {
      setFetchingSettings(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    let updatedValue = value;

    if (
      name === "defaultContribution" ||
      name === "penaltyMultiplier"
    ) {
      updatedValue = value.replace(/[^0-9.]/g, "");

      const parts = updatedValue.split(".");

      if (parts.length > 2) {
        updatedValue = `${parts[0]}.${parts
          .slice(1)
          .join("")}`;
      }
    }

    if (name === "gracePeriodDays") {
      updatedValue = value.replace(/\D/g, "");
    }

    setSettings((previousSettings) => ({
      ...previousSettings,
      [name]: updatedValue,
    }));
  };

  const validateSettings = () => {
    const defaultContribution = Number(
      settings.defaultContribution
    );

    const gracePeriodDays = Number(
      settings.gracePeriodDays
    );

    const penaltyMultiplier = Number(
      settings.penaltyMultiplier
    );

    if (
      !String(settings.defaultContribution).trim()
    ) {
      toast.warning(
        "Default contribution is required."
      );

      return false;
    }

    if (
      Number.isNaN(defaultContribution) ||
      defaultContribution <= 0
    ) {
      toast.warning(
        "Default contribution must be greater than zero."
      );

      return false;
    }

    if (!String(settings.gracePeriodDays).trim()) {
      toast.warning(
        "Grace period days are required."
      );

      return false;
    }

    if (
      !Number.isInteger(gracePeriodDays) ||
      gracePeriodDays < 0
    ) {
      toast.warning(
        "Grace period days must be zero or greater."
      );

      return false;
    }

    if (!String(settings.penaltyMultiplier).trim()) {
      toast.warning(
        "Penalty multiplier is required."
      );

      return false;
    }

    if (
      Number.isNaN(penaltyMultiplier) ||
      penaltyMultiplier < 1
    ) {
      toast.warning(
        "Penalty multiplier must be at least 1."
      );

      return false;
    }

    return true;
  };

  const buildRequestData = (values) => ({
    defaultContribution: Number(
      values.defaultContribution
    ),

    gracePeriodDays: Number(
      values.gracePeriodDays
    ),

    penaltyMultiplier: Number(
      values.penaltyMultiplier
    ),
  });

  const saveSettings = async () => {
    if (!validateSettings()) {
      return;
    }

    try {
      setLoading(true);

      const response = await api.put(
        "/settings",
        buildRequestData(settings)
      );

      setSettings(
        normalizeSettingsResponse(response.data)
      );

      toast.success(
        "Settings saved successfully."
      );
    } catch (error) {
      console.error("SAVE SETTINGS ERROR:", error);

      toast.error(
        getErrorMessage(
          error,
          "Failed to save settings."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const confirmResetSettings = async () => {
    try {
      setLoading(true);

      const response = await api.put(
        "/settings",
        buildRequestData(defaultSettings)
      );

      setSettings(
        normalizeSettingsResponse(response.data)
      );

      toast.success(
        "Settings reset successfully."
      );
    } catch (error) {
      console.error("RESET SETTINGS ERROR:", error);

      toast.error(
        getErrorMessage(
          error,
          "Failed to reset settings."
        )
      );
    } finally {
      setLoading(false);
      setConfirmOpen(false);
    }
  };

  const resetSystem = async () => {
    try {
      setLoading(true);

      await api.delete("/settings/reset-system");

      toast.success(
        "System reset successfully."
      );

      setResetOpen(false);

      await fetchSettings();
    } catch (error) {
      console.error("RESET SYSTEM ERROR:", error);

      toast.error(
        getErrorMessage(
          error,
          "Failed to reset system."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const changeTheme = (color, label) => {
    setTheme(color);

    toast.success(`${label} theme applied.`);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Settings</h1>

          <p>
            Manage system contribution rules and
            theme colors.
          </p>
        </div>
      </div>

      <div className="form-card">
        <h3>System Settings</h3>

        {fetchingSettings ? (
          <p style={{ padding: "20px 0" }}>
            Loading settings...
          </p>
        ) : (
          <>
            <div className="form-grid">
              <div>
                <label>
                  Default Contribution ($)
                </label>

                <input
                  type="text"
                  name="defaultContribution"
                  value={settings.defaultContribution}
                  onChange={handleChange}
                  inputMode="decimal"
                  disabled={loading}
                />
              </div>

              <div>
                <label>Grace Period Days</label>

                <input
                  type="text"
                  name="gracePeriodDays"
                  value={settings.gracePeriodDays}
                  onChange={handleChange}
                  inputMode="numeric"
                  disabled={loading}
                />
              </div>

              <div>
                <label>Penalty Multiplier</label>

                <input
                  type="text"
                  name="penaltyMultiplier"
                  value={settings.penaltyMultiplier}
                  onChange={handleChange}
                  inputMode="decimal"
                  disabled={loading}
                />
              </div>
            </div>

            <button
              type="button"
              className="primary-btn"
              onClick={saveSettings}
              disabled={loading}
            >
              {loading
                ? "Saving..."
                : "Save Settings"}
            </button>

            <button
              type="button"
              className="delete-btn"
              onClick={() => setConfirmOpen(true)}
              disabled={loading}
              style={{ marginLeft: "10px" }}
            >
              Reset Default
            </button>

            <button
              type="button"
              className="delete-btn"
              onClick={() => setResetOpen(true)}
              disabled={loading}
              style={{ marginLeft: "10px" }}
            >
              Reset System
            </button>
          </>
        )}
      </div>

      <div className="form-card">
        <h3>Theme Colors</h3>

        <p style={{ marginBottom: "18px" }}>
          Choose your dashboard color theme.
        </p>

        <div className="report-actions">
          <button
            type="button"
            className="primary-btn"
            onClick={() =>
              changeTheme("blue", "Blue")
            }
          >
            🔵 Blue
          </button>

          <button
            type="button"
            className="primary-btn"
            onClick={() =>
              changeTheme("green", "Green")
            }
          >
            🟢 Green
          </button>

          <button
            type="button"
            className="primary-btn"
            onClick={() =>
              changeTheme("purple", "Purple")
            }
          >
            🟣 Purple
          </button>

          <button
            type="button"
            className="primary-btn"
            onClick={() =>
              changeTheme("red", "Red")
            }
          >
            🔴 Red
          </button>
        </div>
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="Reset Settings"
        message="Are you sure you want to reset system settings to default values?"
        confirmText="Reset"
        cancelText="Cancel"
        onConfirm={confirmResetSettings}
        onCancel={() => setConfirmOpen(false)}
      />

      <ConfirmModal
        open={resetOpen}
        title="Reset Entire System"
        message="This will permanently delete all users, members, contributions and requests. This action cannot be undone."
        confirmText="Reset System"
        cancelText="Cancel"
        onConfirm={resetSystem}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
}

export default Settings;