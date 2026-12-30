import type { ApiError } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as
  | string
  | undefined;

if (!API_BASE_URL) {
  console.warn(
    "VITE_API_BASE_URL is not set. Copy .env.example to .env and set it."
  );
}

export class ApiRequestError extends Error {
  status: number;
  payload?: ApiError;

  constructor(
    message: string,
    status: number,
    payload?: ApiError
  ) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.payload = payload;
  }
}

interface RequestOptions extends RequestInit {
  authToken?: string | null;
}

function getStoredToken(): string | null {
  try {
    return sessionStorage.getItem("access_token");
  } catch {
    return null;
  }
}

function notifyAuthenticationExpired(): void {
  try {
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("auth_user");
  } catch {
    // The request still reports its 401 when browser storage is unavailable.
  }

  window.dispatchEvent(new Event("auth:expired"));
}

async function extractError(
  response: Response
): Promise<ApiRequestError> {
  let payload: ApiError | undefined;

  try {
    payload = await response.json();
  } catch {
    // Response may not contain JSON.
  }

  const errorData = payload as
    | (ApiError & { detail?: string | unknown[] })
    | undefined;

  const detailMessage =
    typeof errorData?.detail === "string"
      ? errorData.detail
      : Array.isArray(errorData?.detail)
        ? errorData.detail
            .map((item) =>
              typeof item === "object" &&
              item !== null &&
              "msg" in item
                ? String(item.msg)
                : String(item)
            )
            .join("; ")
        : undefined;

  return new ApiRequestError(
    detailMessage ??
      errorData?.message ??
      `Request failed with status ${response.status}`,
    response.status,
    payload
  );
}

function createHeaders(
  headers?: HeadersInit,
  authToken?: string | null
): Headers {
  const result = new Headers(headers);

  if (!result.has("Content-Type")) {
    result.set("Content-Type", "application/json");
  }

  const token = authToken ?? getStoredToken();

  if (token) {
    result.set("Authorization", `Bearer ${token}`);
  }

  return result;
}

async function request<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { authToken, headers, ...rest } = options;

  const response = await fetch(
    `${API_BASE_URL ?? ""}${path}`,
    {
      ...rest,
      headers: createHeaders(headers, authToken),
    }
  );

  if (!response.ok) {
    if (response.status === 401) {
      notifyAuthenticationExpired();
    }
    throw await extractError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

async function requestBlob(
  path: string,
  options: RequestOptions = {}
): Promise<Blob> {
  const { authToken, headers, ...rest } = options;

  const response = await fetch(
    `${API_BASE_URL ?? ""}${path}`,
    {
      ...rest,
      headers: createHeaders(headers, authToken),
    }
  );

  if (!response.ok) {
    if (response.status === 401) {
      notifyAuthenticationExpired();
    }
    throw await extractError(response);
  }

  return response.blob();
}

export const api = {
  get: <T>(
    path: string,
    options?: RequestOptions
  ) =>
    request<T>(path, {
      ...options,
      method: "GET",
    }),

  post: <T>(
    path: string,
    body?: unknown,
    options?: RequestOptions
  ) =>
    request<T>(path, {
      ...options,
      method: "POST",
      body:
        body !== undefined
          ? JSON.stringify(body)
          : undefined,
    }),

  put: <T>(
    path: string,
    body?: unknown,
    options?: RequestOptions
  ) =>
    request<T>(path, {
      ...options,
      method: "PUT",
      body:
        body !== undefined
          ? JSON.stringify(body)
          : undefined,
    }),

  delete: <T>(
    path: string,
    options?: RequestOptions
  ) =>
    request<T>(path, {
      ...options,
      method: "DELETE",
    }),

  getBlob: (
    path: string,
    options?: RequestOptions
  ) =>
    requestBlob(path, {
      ...options,
      method: "GET",
    }),
};
