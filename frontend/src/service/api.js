import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

let refreshRequest = null;

api.interceptors.response.use(
  (res) => res,

  async (error) => {
    const request = error.config;

    const authRoutes = ["/auth/login", "/auth/refresh", "/auth/logout"];

    if (
      error.response?.status !== 401 ||
      !request ||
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
    } catch (error) {
      window.dispatchEvent(new Event("admin:logout"));
      throw error;
    }

    return api(request);
  },
);

export default api;
