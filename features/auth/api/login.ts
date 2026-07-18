import type { ApiResponse } from "@/types/api";
import type { LoginFormValues } from "@/features/auth/schemas/login-schema";
import type { AuthenticatedUser } from "@/features/auth/types";

export async function login(credentials: LoginFormValues): Promise<AuthenticatedUser> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  const payload = (await response.json()) as ApiResponse<AuthenticatedUser | null>;

  if (!response.ok || !payload.success || !payload.data) {
    throw new Error(payload.message ?? "Đăng nhập thất bại");
  }

  return payload.data;
}
