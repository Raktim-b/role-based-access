import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import api from "../service/api";

const Login = ({ onLogin }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");
    setBusy(true);

    const data = Object.fromEntries(new FormData(e.currentTarget));

    try {
      if (isRegister) {
        await api.post("/auth/register", data);

        setIsRegister(false);
        setShowPassword(false);
        setMessage("Registration successful. Please login.");
      } else {
        const res = await api.post("/auth/login", data);

        onLogin(res.data.data);
      }
    } catch (error) {
      setError(error.response?.data?.message || "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const toggleForm = () => {
    setIsRegister(!isRegister);
    setShowPassword(false);
    setError("");
    setMessage("");
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <h2>{isRegister ? "Register" : "Admin Login"}</h2>

        {error && (
          <div className="login-error" role="alert">
            {error}
          </div>
        )}

        {message && (
          <div className="login-success" role="status">
            {message}
          </div>
        )}

        <form key={isRegister ? "register" : "login"} onSubmit={handleSubmit}>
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
                autoComplete={isRegister ? "new-password" : "current-password"}
                minLength={isRegister ? 8 : undefined}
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

          <button type="submit" className="admin-login-btn" disabled={busy}>
            {busy ? "Please wait..." : isRegister ? "Register" : "Login"}
          </button>
        </form>

        {import.meta.env.DEV && (
          <div className="auth-toggle">
            {isRegister ? "Already have an account?" : "Don't have an account?"}

            <button type="button" onClick={toggleForm} disabled={busy}>
              {isRegister ? "Login" : "Register"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
