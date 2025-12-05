// lib/api.js
import axios from "axios";

const API_BASE = "http://10.121.115.249:5000"; // <- REPLACE with your backend host+port

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
