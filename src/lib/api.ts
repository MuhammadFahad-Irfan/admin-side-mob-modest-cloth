import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import { storage } from './storage';

/**
 * API client for the ModestWear backend.
 *
 * Reads the base URL from EXPO_PUBLIC_API_URL.
 *
 * Auth model (from the API contract):
 *   - Mobile clients send `Authorization: Bearer <JWT>` on every admin call.
 *   - The web app uses an httpOnly cookie; cookies don't apply to native apps.
 *   - On 401, callers should clear the stored token and route to login.
 */

const API_URL =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '');
const api = axios.create({
  baseURL: API_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    // Required when the backend is exposed via an ngrok-free tunnel —
    // without it ngrok intercepts the first request with an HTML interstitial.
    'ngrok-skip-browser-warning': 'true',
  },
});

// Request interceptor — attach the admin JWT if one is stored
api.interceptors.request.use(async (config) => {
  const token = await storage.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor — normalize error shape so screens can rely on .message
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; errors?: Record<string, string> }>) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'Network error. Please check your connection and the API URL in Settings.';
    return Promise.reject({
      message,
      errors: error.response?.data?.errors,
      status: error.response?.status,
    });
  }
);

/**
 * Backend wraps successful responses as { success, message, data }.
 * These helpers automatically unwrap `data`, and reject if the response is
 * not the expected JSON envelope (e.g. an ngrok/HTML interstitial).
 */

function unwrap<T>(data: unknown): T {
  if (typeof data !== 'object' || data === null) {
    throw {
      message:
        'Unexpected non-JSON response from the API. Check that EXPO_PUBLIC_API_URL points at the API and that the tunnel is reachable.',
      status: 0,
    };
  }
  const payload = data as { data?: unknown };
  return (payload.data ?? data) as T;
}

export async function apiGet<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const { data } = await api.get(url, config);
  return unwrap<T>(data);
}

export async function apiPost<T>(
  url: string,
  body?: unknown,
  config?: AxiosRequestConfig
): Promise<T> {
  const { data } = await api.post(url, body, config);
  return unwrap<T>(data);
}

export async function apiPut<T>(url: string, body?: unknown): Promise<T> {
  const { data } = await api.put(url, body);
  return unwrap<T>(data);
}

export async function apiPatch<T>(url: string, body?: unknown): Promise<T> {
  const { data } = await api.patch(url, body);
  return unwrap<T>(data);
}

export async function apiDelete<T>(url: string, body?: unknown): Promise<T> {
  // Axios sends a DELETE body via the `data` field (not the second arg).
  const { data } = await api.delete(url, body !== undefined ? { data: body } : undefined);
  return unwrap<T>(data);
}

export { API_URL };
export default api;
