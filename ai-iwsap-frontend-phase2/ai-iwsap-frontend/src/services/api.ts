// Centralized HTTP client for talking to the Flask backend.
// No component should ever hard-code the backend URL or call fetch/axios
// directly — everything goes through this module (or the feature-specific
// *Api.ts files built on top of it in later phases).

import type { ApiError } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string | undefined;

if (!API_BASE_URL) {
  // Fails loudly in dev rather than silently calling the wrong host.
  console.warn(
    "VITE_API_BASE_URL is not set. Copy .env.example to .env and set it."
  );
}

export class ApiRequestError extends Error {
  status: number;
  payload?: ApiError;

  constructor(message: string, status: number, payload?: ApiError) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.payload = payload;
  }
}

interface RequestOptions extends RequestInit {
  authToken?: string | null;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { authToken, headers, ...rest } = options;

  const response = await fetch(`${API_BASE_URL ?? ""}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...headers,
    },
  });

  if (!response.ok) {
    let payload: ApiError | undefined;
    try {
      payload = await response.json();
    } catch {
      // Backend did not return JSON (e.g. a raw 502) — never surface that
      // to the UI as a stack trace, just fall back to a generic message.
    }
    throw new ApiRequestError(
      payload?.message ?? `Request failed with status ${response.status}`,
      response.status,
      payload
    );
  }

  // Some endpoints (e.g. logout) may return no content.
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "GET" }),

  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, {
      ...options,
      method: "POST",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),

  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, {
      ...options,
      method: "PUT",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),

  delete: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "DELETE" }),
};
