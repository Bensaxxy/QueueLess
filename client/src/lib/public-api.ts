import axios from "axios";
import { env } from "../config/env";

export const publicApi = axios.create({
  baseURL: env.API_URL,

  timeout: 15_000,

  withCredentials: false,

  headers: {
    "Content-Type": "application/json",
  },
});
