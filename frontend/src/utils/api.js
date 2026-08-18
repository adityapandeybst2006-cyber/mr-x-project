import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL || "https://mr-x-project-8.onrender.com",

  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("mrx_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const friendlyError = (error) => {
  if (error.code === "ECONNABORTED")
    return "Server is taking longer than expected. Please try again.";
  return (
    error.response?.data?.error ||
    "Could not complete the request. Please check your connection and try again."
  );
};

export default api;
