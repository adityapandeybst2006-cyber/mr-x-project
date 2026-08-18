import axios from "axios";

const defaultApiUrl =
  typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : "https://mr-x-project-8.onrender.com";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || defaultApiUrl,

  // Render free-tier services can take 30–50 seconds to wake up.
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("mrx_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Retry once after three seconds only for a timeout or connection failure.
// API responses such as 400/401/500 are intentionally not retried.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    const isNetworkFailure =
      !error.response ||
      ["ECONNABORTED", "ETIMEDOUT", "ERR_NETWORK"].includes(error.code);

    if (config && !config.__mrxRetried && isNetworkFailure) {
      config.__mrxRetried = true;
      await wait(3000);
      return api(config);
    }

    return Promise.reject(error);
  },
);

export const friendlyError = (error) => {
  if (
    !error.response ||
    ["ECONNABORTED", "ETIMEDOUT", "ERR_NETWORK"].includes(error.code)
  ) {
    return "Server is waking up, this may take up to a minute. We retried once; if it still does not respond, please try again shortly.";
  }
  return (
    error.response?.data?.error ||
    "Could not complete the request. Please check your connection and try again."
  );
};

export default api;
