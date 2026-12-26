import axios from "axios";
import { authClient } from "@/lib/auth-client";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const publicApiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(async (config) => {
  const { data, error } = await authClient.token();

  if (error) {
    throw new Error(
      error.message || "Authentication token could not be retrieved."
    );
  }

  if (!data?.token) {
    throw new Error("Please sign in to continue.");
  }

  config.headers.Authorization = `Bearer ${data.token}`;

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      typeof window !== "undefined" &&
      axios.isAxiosError(error) &&
      error.response?.status === 401
    ) {
      const currentPath = window.location.pathname;
      if (currentPath !== "/login" && currentPath !== "/register") {
        window.location.assign(
          new URL(
            `/login?next=${encodeURIComponent(currentPath)}`,
            window.location.origin
          ).toString()
        );
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
