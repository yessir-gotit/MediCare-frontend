const BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1").replace(/\/+$/, "");

export async function apiGet(path, params) {
  const url = new URL(`${BASE_URL}${path}`);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }
  const res = await fetch(url.toString(), {
    headers: { "Content-Type": "application/json" },
  });
  if (!res.ok) {
    const error = new Error(`Request failed with status ${res.status}`);
    error.status = res.status;
    throw error;
  }
  return res.json();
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
