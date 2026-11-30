const BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1").replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function buildUrl(path, params) {
  const url = new URL(`${BASE_URL}${path}`);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

async function parse(res) {
  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(payload?.message || `Request failed (${res.status})`, res.status);
  }
  return payload;
}

// Server-safe read used by server components and loaders.
export async function apiGet(path, params) {
  const res = await fetch(buildUrl(path, params), { cache: "no-store" });
  return parse(res);
}

// Client request with optional bearer token. A 401 on a token request clears
// the session so the UI can drop back to the logged-out state.
export async function apiRequest(path, { method = "GET", body, params, token, responseType = "json" } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(buildUrl(path, params), {
    method,
    headers,
    credentials: "include",
    cache: responseType === "blob" ? "no-store" : undefined,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (res.status === 401 && token && typeof window !== "undefined") {
    window.dispatchEvent(new Event("medicare:unauthorized"));
  }
  if (responseType === "blob" && res.ok) return res.blob();
  return parse(res);
}

export function initials(name) {
  if (!name) return "MC";
  const clean = String(name).replace(/^dr\.?\s+/i, "").trim();
  if (!clean) return "MC";
  const parts = clean.split(/\s+/);
  const first = parts[0]?.[0] ?? "M";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export function formatFee(amount) {
  if (amount === null || amount === undefined) return "Fee on request";
  return `\u09F3${Number(amount).toLocaleString("en-US")}`;
}

export function formatRating(avg, total) {
  if (!total) return "New on MediCare";
  return `${Number(avg).toFixed(1)} \u00B7 ${total} review${total === 1 ? "" : "s"}`;
}

export function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
