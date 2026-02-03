import axios from "axios";
import { env } from "@/utils/env";

export function createHttpClient({ getAccessToken }) {
  const http = axios.create({
    baseURL: env.VITE_API_BASE_URL,
    timeout: 15_000,
    headers: {
      "Content-Type": "application/json"
    }
  });

  http.interceptors.request.use((config) => {
    const token = getAccessToken?.();
    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  return http;
}

