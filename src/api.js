import axios from "axios";

// Automatically picks correct API URL:
// - localhost when developing
// - Render URL when deployed
const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

// Create a reusable Axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
});

export default api;
