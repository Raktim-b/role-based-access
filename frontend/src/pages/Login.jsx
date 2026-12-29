import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import api from "../service/api";

const Login = ({ onLogin }) => {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (busy) return;

    setError("");
    setBusy(true);

    const data = Object.fromEntries(new FormData(e.currentTarget));

    try {
      const res = await api.post("/auth/login", data);

      onLogin(res.data.data);
    } catch (error) {
      setError(error.response?.data?.message || "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <h2>Admin Login</h2>

        {error && (
          <div className="login-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Username */}
          <div className="mb-3">
            <label htmlFor="username" className="form-label">
              Username
            </label>

            <input
              type="text"
              id="username"
              name="username"
              className="form-control"
              placeholder="Enter username"
              autoComplete="username"
              required
            />
          </div>

          {/* Password */}
          <div className="mb-3">
            <label htmlFor="password" className="form-label">
              Password
            </label>

            <div className="position-relative">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                className="form-control password-input"
                placeholder="Enter password"
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-view-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Login button */}
          <button type="submit" className="admin-login-btn" disabled={busy}>
            {busy ? "Please wait..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
