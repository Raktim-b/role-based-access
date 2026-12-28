import { useState } from "react";
import api from "../service/api";

const Login = ({ onLogin }) => {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(e.currentTarget));

    try {
      setBusy(true);
      setError("");

      await api.post("/auth/login", data);

      onLogin();
    } catch (error) {
      const message = error.response?.data?.message;

      setError(typeof message === "string" ? message : "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <h3 className="text-center mb-4">Admin Login</h3>

        <form onSubmit={handleSubmit}>
          {error && <p className="text-danger">{error}</p>}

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

          <div className="mb-4">
            <label htmlFor="password" className="form-label">
              Password
            </label>

            <input
              type="password"
              id="password"
              name="password"
              className="form-control"
              placeholder="Enter password"
              autoComplete="current-password"
              required
            />
          </div>

          <button
            type="submit"
            className="btn admin-login-btn w-100"
            disabled={busy}
          >
            {busy ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
