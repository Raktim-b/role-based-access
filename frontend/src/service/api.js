import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

let refreshRequest = null;

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const request = error.config;

    const authRoutes = [
      "/auth/login",
      "/auth/register",
      "/auth/refresh",
      "/auth/logout",
    ];

    if (
      !request ||
      error.response?.status !== 401 ||
      authRoutes.includes(request.url)
    ) {
      throw error;
    }

    if (request._retry) {
      window.dispatchEvent(new Event("admin:logout"));
      throw error;
    }

    request._retry = true;

    try {
      if (!refreshRequest) {
        refreshRequest = api.post("/auth/refresh").finally(() => {
          refreshRequest = null;
        });
      }

      await refreshRequest;
    } catch {
      window.dispatchEvent(new Event("admin:logout"));

      throw error;
    }

    return api(request);
  },
);

export default api;
