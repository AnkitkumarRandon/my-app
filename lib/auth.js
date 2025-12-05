// lib/auth.js
import * as SecureStore from "expo-secure-store";
import api from "./api";

/**
 * Keys used in SecureStore
 */
const ACCESS_KEY = "accessToken";
const REFRESH_KEY = "refreshToken";
const USER_ID_KEY = "userId";
const IS_ADMIN_KEY = "isAdmin";

export async function onLogin({ userId, token, refreshToken, isAdmin = false }) {
  if (userId) await SecureStore.setItemAsync(USER_ID_KEY, String(userId));
  if (token) await SecureStore.setItemAsync(ACCESS_KEY, token);
  if (refreshToken) await SecureStore.setItemAsync(REFRESH_KEY, refreshToken);
  await SecureStore.setItemAsync(IS_ADMIN_KEY, isAdmin ? "1" : "0");
}

/** Remove all auth items */
export async function logout() {
  await SecureStore.deleteItemAsync(ACCESS_KEY);
  await SecureStore.deleteItemAsync(REFRESH_KEY);
  await SecureStore.deleteItemAsync(USER_ID_KEY);
  await SecureStore.deleteItemAsync(IS_ADMIN_KEY);
}

/** returns a boolean */
export async function isAuthenticated() {
  const token = await SecureStore.getItemAsync(ACCESS_KEY);
  return !!token;
}

/** get access token (or null) */
export async function getAccessToken() {
  return await SecureStore.getItemAsync(ACCESS_KEY);
}

/** optional helper to attach token to axios (you can set this globally if desired) */
export async function attachAuthHeader(config = {}) {
  const token = await getAccessToken();
  if (!config.headers) config.headers = {};
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}

/** helper to read isAdmin flag */
export async function getIsAdminFlag() {
  const v = await SecureStore.getItemAsync(IS_ADMIN_KEY);
  return v === "1";
}
