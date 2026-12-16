// Axios instance with auth interceptors. Docs: https://axios-http.com/docs/interceptors
import axios from "axios";

import { getStorageItem, TOKEN_KEY } from "./storage";

export const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  timeout: 15000,
});

// Attach the stored token to every request.
api.interceptors.request.use(async (config) => {
  const token = await getStorageItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Let the auth provider react to 401s (expired/invalid token).
let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) onUnauthorized?.();
    return Promise.reject(error);
  },
);
