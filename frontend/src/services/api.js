
import axios from "axios";

// Demo user: Alex Morgan
export const CURRENT_USER_ID = "39ce1dcb-e4bf-40db-a822-f6d2db3877a2";

const api = axios.create({
  baseURL: "https://docspace-api-7m2e.onrender.com/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Demo authentication
api.interceptors.request.use((config) => {
  config.headers["x-user-id"] = CURRENT_USER_ID;
  return config;
});

export default api;
