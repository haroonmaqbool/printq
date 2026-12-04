/*
 * Viva: Centralizes Fetch requests to Django, including JSON, multipart PDF uploads and file downloads.
 * It attaches the session token, preserves Django's field errors and tells the session provider when a protected request returns 401.
 */

const apiBase = (import.meta.env?.VITE_API_URL || "http://localhost:8000/api").replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(status, detail, fields = {}) {
    super(detail);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
    this.fields = fields;
  }
}

const fallbackErrors = {
  400: "Check the information you entered and try again.",
  401: "Your session has expired. Sign in again.",
  403: "You don't have access to this action.",
  404: "The requested resource could not be found.",
  502: "The service is temporarily unavailable. Try again shortly.",
};

export async function apiRequest(path, { method = "GET", body, token, signal, onUnauthorized, download = false } = {}) {
  const headers = new Headers({ Accept: download ? "*/*" : "application/json" });
  if (token) headers.set("Authorization", `Token ${token}`);
  const isForm = body instanceof FormData;
  if (body !== undefined && !isForm) headers.set("Content-Type", "application/json");

  let response;
  try {
    response = await fetch(`${apiBase}/${path.replace(/^\/+/, "")}`, {
      method,
      headers,
      body: isForm ? body : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (signal?.aborted || error.name === "AbortError") throw error;
    throw new ApiError(0, "Can't reach the server. Check your connection and try again.");
  }

  if (response.status === 401 && token) onUnauthorized?.(token);
  if (response.ok && download) {
    return { blob: await response.blob(), disposition: response.headers.get("Content-Disposition") };
  }
  const raw = response.status === 204 ? "" : await response.text();
  let data = null;
  if (raw && response.headers.get("Content-Type")?.includes("application/json")) {
    try {
      data = JSON.parse(raw);
    } catch {
      if (response.ok) throw new ApiError(response.status, "The server returned an unreadable response.");
    }
  }

  if (!response.ok) {
    const { detail, non_field_errors, ...fields } =
      data && typeof data === "object" && !Array.isArray(data) ? data : {};
    throw new ApiError(
      response.status,
      (typeof detail === "string" && detail) ||
        (typeof non_field_errors?.[0] === "string" && non_field_errors[0]) ||
        fallbackErrors[response.status] ||
        "Something went wrong. Please try again.",
      fields,
    );
  }
  if (raw && data === null) throw new ApiError(response.status, "The server returned an unreadable response.");
  return data;
}
