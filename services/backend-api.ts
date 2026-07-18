import { cookies } from "next/headers";
import { AUTH_COOKIE_NAMES } from "@/constants/auth";
import type { ApiResponse } from "@/types/api";

const BACKEND_API_URL = process.env.BACKEND_API_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

type BackendRequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  searchParams?: Record<string, string | number | undefined>;
};

export class BackendApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "BackendApiError";
    this.status = status;
  }
}

function buildBackendUrl(path: string, searchParams?: BackendRequestOptions["searchParams"]) {
  const url = new URL(path, BACKEND_API_URL);

  Object.entries(searchParams ?? {}).forEach(([key, value]) => {
    if (value !== undefined) {
      url.searchParams.set(key, String(value));
    }
  });

  return url.toString();
}

export async function backendApiGet<T>(path: string, options: BackendRequestOptions = {}): Promise<T> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(AUTH_COOKIE_NAMES.accessToken)?.value;

  const response = await fetch(buildBackendUrl(path, options.searchParams), {
    method: options.method ?? "GET",
    headers: {
      Accept: "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    cache: "no-store",
  });

  const payload = (await response.json().catch(() => null)) as ApiResponse<T | null> | null;

  if (!response.ok || !payload?.success || payload.data === null) {
    throw new BackendApiError(payload?.message ?? "Không thể tải dữ liệu", response.status);
  }

  return payload.data;
}
