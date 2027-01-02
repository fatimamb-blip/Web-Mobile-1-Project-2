const SERVER = "http://127.0.0.1:3001";

export async function apiRequest(path, { method = "GET", body, userId, signal } = {}) {
  const headers = {};
  if (userId) headers["X-User-Id"] = userId;
  if (body) headers["Content-Type"] = "application/json";

  let response;
  try {
    response = await fetch(SERVER + "/api" + path, {
      method,
      headers,
      signal,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("Cannot reach the backend. Is it running on port 3001?");
  }

  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(result?.error?.message ?? "Something went wrong.");
    error.status = response.status;
    error.details = result?.error?.details ?? {};
    throw error;
  }
  return result;
}

export function imageUrl(path) {
  return path.startsWith("/") ? SERVER + path : path;
}