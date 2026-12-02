import axios, { AxiosError } from "axios";
import type { ApiError } from "../types";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001/api";
const SERVER_ORIGIN = API_URL.replace(/\/api\/?$/, "");

export const apiClient = axios.create({
  baseURL: API_URL,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.dispatchEvent(new Event("auth-logout"));
    }
    return Promise.reject(error);
  },
);

export const getImageUrl = (
  photo: string | null | undefined,
): string | null => {
  if (!photo) return null;
  if (photo.startsWith("http://") || photo.startsWith("https://")) {
    return photo;
  }
  return `${SERVER_ORIGIN}${photo.startsWith("/") ? "" : "/"}${photo}`;
};

export const getErrorMessage = (
  error: unknown,
  fallback = "Щось пішло не так",
): string => {
  if (axios.isAxiosError<ApiError>(error)) {
    return error.response?.data?.error || fallback;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
};
