import { useState, useEffect } from "react";
import api from "../service/api";

const useAuth = () => {
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    const sessionExpired = () => setUser(null);

    window.addEventListener("admin:logout", sessionExpired);

    api
      .get("/auth/me")
      .then((res) => setUser(res.data.data))
      .catch(sessionExpired);

    return () => {
      window.removeEventListener("admin:logout", sessionExpired);
    };
  }, []);

  const logout = async () => {
    try {
      await api.post("/auth/logout");

      setUser(null);
    } catch {
      alert("Logout failed. Please try again.");
    }
  };

  return {
    user,
    isLoggedIn: user === undefined ? null : Boolean(user),
    login: (data) => setUser(data),
    logout,
  };
};

export default useAuth;
