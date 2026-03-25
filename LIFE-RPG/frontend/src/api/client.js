function pickApiBase(raw) {
  const candidates = String(raw || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (!candidates.length) return "http://localhost:4000";

  // If we're on localhost, prefer the first candidate; otherwise prefer the first non-localhost candidate.
  const host = typeof window !== "undefined" ? window.location.hostname : "";
  const isLocal = host === "localhost" || host === "127.0.0.1";
  return (
    candidates.find((c) => (isLocal ? true : !c.includes("localhost") && !c.includes("127.0.0.1"))) ||
    candidates[0]
  );
}

const API_BASE = pickApiBase(
  import.meta.env.VITE_API_BASE || import.meta.env.VITE_API_URL || "http://localhost:4000"
);

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

function getToken() {
  return localStorage.getItem("lifeRpgToken");
}

export async function apiFetch(path, { method = "GET", body, token, query } = {}) {
  const url = new URL(API_BASE + path);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v === undefined || v === null) continue;
      url.searchParams.set(k, String(v));
    }
  }

  const authToken = token || getToken();
  const res = await fetch(url.toString(), {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  const data = text ? safeJson(text) : null;
  if (!res.ok) {
    throw new ApiError(data?.message || `Request failed (${res.status})`, res.status, data);
  }
  return data;
}

function safeJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}

