import { useState, useEffect } from "react";
import api from "../service/api";

const useAuth = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(null);

  useEffect(() => {
    const sessionExpired = () => setIsLoggedIn(false);

    window.addEventListener("admin:logout", sessionExpired);

    api
      .get("/auth/me")
      .then(() => setIsLoggedIn(true))
      .catch(sessionExpired);

    return () => window.removeEventListener("admin:logout", sessionExpired);
  }, []);

  const logout = async () => {
    try {
      await api.post("/auth/logout");
      setIsLoggedIn(false);
    } catch {
      alert("Logout failed. Please try again.");
    }
  };

  return {
    isLoggedIn,
    login: () => setIsLoggedIn(true),
    logout,
  };
};

export default useAuth;
