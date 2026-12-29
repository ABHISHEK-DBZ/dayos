// API client for DAYOS Web Dashboard

const ENV_API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// APK users can point the app at their own backend at runtime (Settings -> Backend API URL).
export const API_BASE =
  typeof window !== "undefined"
    ? window.localStorage.getItem("dayos_api_base") || ENV_API_BASE
    : ENV_API_BASE;

export async function fetchFromApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const token =
    typeof window !== "undefined"
      ? window.localStorage.getItem("dayos_access_token") ||
        window.sessionStorage.getItem("dayos_access_token")
      : null;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options?.headers as Record<string, string> | undefined),
  };
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await fetch(url, {
      ...options,
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      const detail = errJson?.detail
        ? typeof errJson.detail === "string"
          ? errJson.detail
          : JSON.stringify(errJson.detail)
        : res.statusText || `HTTP ${res.status}`;
      throw new Error(detail);
    }

    return await res.json();
  } catch (error) {
    console.warn(`Falling back for endpoint ${endpoint}:`, error);
    throw error;
  }
}
