import axios from "axios";

export const publicApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL,

  timeout: 15_000,

  withCredentials: false,

  headers: {
    "Content-Type": "application/json",
  },
});
