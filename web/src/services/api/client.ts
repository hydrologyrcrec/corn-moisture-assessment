import { APP_CONSTANTS } from "@/constants/AppConstants";
export async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  if (!APP_CONSTANTS.API.BASE_URL)
    throw new Error("NEXT_PUBLIC_API_BASE_URL is not configured.");
  const controller = new AbortController();
  const timeout = window.setTimeout(
    () => controller.abort(),
    APP_CONSTANTS.API.TIMEOUT_MS
  );
  try {
    const response = await fetch(`${APP_CONSTANTS.API.BASE_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(options?.headers || {}),
      },
      ...options,
      signal: controller.signal,
    });
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`API ${response.status}: ${text}`);
    }
    return (await response.json()) as T;
  } finally {
    window.clearTimeout(timeout);
  }
}
