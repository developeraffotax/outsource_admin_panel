import axios from "axios";
import { API_BASE_URL } from "../config/api";
import { buildAuthConfig } from "./auth";

/**
 * Axios instance for the protected admin API.
 * Every request carries the stored JWT, so callers don't pass auth config by hand.
 */
export const api = axios.create({ baseURL: API_BASE_URL });

api.interceptors.request.use((config) => {
  const auth = buildAuthConfig();
  if (auth) {
    config.headers.set("Authorization", auth.headers.Authorization);
  }
  return config;
});
