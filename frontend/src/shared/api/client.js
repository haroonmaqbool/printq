// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// All calls to the Django API go through apiRequest (uses fetch).

export const apiBase = (import.meta.env?.VITE_API_URL || "http://localhost:8000/api").replace(/\/+$/, "");

// error with the HTTP status, a message to show, and the errors for each form field
export class ApiError extends Error {
  constructor(status, detail, fields = {}) {
    super(detail);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
    this.fields = fields;
  }
}

export async function apiRequest(path, { method = "GET", body, token, onUnauthorized, download = false, signal } = {}) {
  const headers = new Headers({ Accept: download ? "*/*" : "application/json" });
  if (token) headers.set("Authorization", `Token ${token}`);
  // files are sent as FormData, everything else as JSON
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
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your connection and try again.");
  }

  // 401 means the token is not valid any more, so the user is logged out
  if (response.status === 401 && token) onUnauthorized?.(token);

  if (response.ok && download) {
    return { blob: await response.blob(), disposition: response.headers.get("Content-Disposition") };
  }

  // 204 (after a delete) has no body.
  const isJson = response.headers.get("Content-Type")?.includes("application/json");
  let data = null;
  if (response.status !== 204 && isJson) {
    try {
      data = await response.json();
    } catch {
      throw new ApiError(response.status, "The server response could not be read. Please try again.");
    }
  }

  if (!response.ok) {
    // DRF sends {"detail": "..."} or {"field": ["error"]}
    const { detail, non_field_errors, ...fields } = data && !Array.isArray(data) ? data : {};
    const message = detail || non_field_errors?.[0] || "Something went wrong. Please try again.";
    throw new ApiError(response.status, message, fields);
  }
  if (response.status !== 204 && data === null) {
    throw new ApiError(response.status, "The server returned an unexpected response. Please try again.");
  }
  return data;
}
