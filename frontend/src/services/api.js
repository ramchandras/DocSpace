
import axios from "axios";

// Demo user: Alex Morgan
export const CURRENT_USER_ID = "2baed98b-1262-4d20-9473-edabe16d3863";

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
