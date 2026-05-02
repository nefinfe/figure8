"use client";

/**
 * Client-side fetch helper that automatically includes Telegram initData
 * in the X-Tg-Init-Data header.
 */
export async function apiFetch<T = unknown>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const initData =
    typeof window !== "undefined" ? window.Telegram?.WebApp?.initData ?? "" : "";

  const headers = new Headers(options.headers);
  if (initData) headers.set("x-tg-init-data", initData);
  if (options.body && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }

  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API ${res.status}: ${text || res.statusText}`);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}
