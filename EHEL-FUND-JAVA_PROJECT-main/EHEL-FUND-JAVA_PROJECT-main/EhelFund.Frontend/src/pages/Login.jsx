import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../config/axiosConfig";
import { toast } from "react-toastify";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState(
    localStorage.getItem("rememberEmail") || ""
  );

  const [password, setPassword] = useState("");

  const [rememberMe, setRememberMe] = useState(
    Boolean(localStorage.getItem("rememberEmail"))
  );

  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState({
    email: "",
    password: "",
  });

  const validateForm = (showToast = true) => {
    let valid = true;

    const newErrors = {
      email: "",
      password: "",
    };

    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      newErrors.email = "Email is required";
      valid = false;
    } else if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      newErrors.email = "Invalid email address";
      valid = false;
    }

    if (!password.trim()) {
      newErrors.password = "Password is required";
      valid = false;
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
      valid = false;
    }

    setErrors(newErrors);

    if (!valid && showToast) {
      toast.warning("Please fix the form errors.");
    }

    return valid;
  };

  const handleLogin = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      const normalizedEmail = email.trim().toLowerCase();

      const response = await api.post("/auth/login", {
        email: normalizedEmail,
        password,
      });

      const { token, user } = response.data;

      if (!token || !user) {
        throw new Error("Invalid login response from the server.");
      }

      sessionStorage.setItem("token", token);
      sessionStorage.setItem("user", JSON.stringify(user));
      sessionStorage.setItem("isAuthenticated", "true");

      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("isAuthenticated");

      if (rememberMe) {
        localStorage.setItem("rememberEmail", normalizedEmail);
      } else {
        localStorage.removeItem("rememberEmail");
      }

      window.dispatchEvent(new Event("auth-change"));

      toast.success("Login successful");

      navigate("/dashboard", {
        replace: true,
      });
    } catch (error) {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
      sessionStorage.removeItem("isAuthenticated");

      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("isAuthenticated");

      const backendMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message;

      if (error.response?.status === 401) {
        toast.error("Invalid email or password.");
      } else if (error.response?.status === 403) {
        toast.error("Your account is not allowed to log in.");
      } else if (!error.response) {
        toast.error(
          "Unable to connect to the Spring Boot server. Make sure the backend is running on port 8080."
        );
      } else {
        toast.error(backendMessage || "Login failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  const clearFieldError = (field) => {
    setErrors((previousErrors) => ({
      ...previousErrors,
      [field]: "",
    }));
  };

  const isFormValid =
    email.trim() &&
    /^\S+@\S+\.\S+$/.test(email.trim()) &&
    password.trim() &&
    password.length >= 6;

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>EHEL FUND</h1>

        <p className="login-subtitle">
          Community Contribution Management System
        </p>

        <div>
          <input
            type="email"
            placeholder="Email address"
            value={email}
            className={errors.email ? "input-error" : ""}
            autoComplete="email"
            disabled={loading}
            onChange={(event) => {
              setEmail(event.target.value);
              clearFieldError("email");
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                handleLogin();
              }
            }}
          />

          {errors.email && (
            <small className="field-error">{errors.email}</small>
          )}
        </div>

        <div>
          <input
            type="password"
            placeholder="Password"
            value={password}
            className={errors.password ? "input-error" : ""}
            autoComplete="current-password"
            disabled={loading}
            onChange={(event) => {
              setPassword(event.target.value);
              clearFieldError("password");
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                handleLogin();
              }
            }}
          />

          {errors.password && (
            <small className="field-error">{errors.password}</small>
          )}
        </div>

        <div className="login-options">
          <label className="remember-me">
            <input
              type="checkbox"
              checked={rememberMe}
              disabled={loading}
              onChange={(event) => {
                setRememberMe(event.target.checked);
              }}
            />
            Remember email
          </label>

          <button
            type="button"
            className="forgot-link"
            disabled={loading}
            onClick={() => {
              toast.info("Forgot password feature will be added later.");
            }}
          >
            Forgot password?
          </button>
        </div>

        <button
          type="button"
          className="btn login-btn"
          onClick={handleLogin}
          disabled={!isFormValid || loading}
        >
          {loading ? "Signing in..." : "Login"}
        </button>
      </div>
    </div>
  );
}

export default Login;