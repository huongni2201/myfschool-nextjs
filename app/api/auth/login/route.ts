import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAMES, REFRESH_TOKEN_MAX_AGE_SECONDS } from "@/constants/auth";
import { loginSchema } from "@/features/auth/schemas/login-schema";
import type { LoginBackendData, AuthenticatedUser } from "@/features/auth/types";
import { normalizeAuthRole } from "@/lib/auth-shared";
import type { ApiResponse } from "@/types/api";

const BACKEND_API_URL = process.env.BACKEND_API_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

function getBackendLoginUrl() {
  return new URL("/api/v1/auth/login", BACKEND_API_URL).toString();
}

function getCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    maxAge,
    path: "/",
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
  };
}

function toAuthenticatedUser(data: LoginBackendData): AuthenticatedUser {
  return {
    tokenType: data.tokenType,
    expiresIn: data.expiresIn,
    role: normalizeAuthRole(data.role),
    userId: data.userId,
    studentCode: data.studentCode,
    fullName: data.fullName,
    className: data.className,
  };
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsedCredentials = loginSchema.safeParse(body);

  if (!parsedCredentials.success) {
    return NextResponse.json<ApiResponse<null>>(
      {
        success: false,
        data: null,
        message: parsedCredentials.error.issues[0]?.message ?? "Dữ liệu đăng nhập không hợp lệ",
      },
      { status: 400 }
    );
  }

  try {
    const backendResponse = await fetch(getBackendLoginUrl(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(parsedCredentials.data),
      cache: "no-store",
    });

    const backendPayload = (await backendResponse.json()) as ApiResponse<LoginBackendData | null>;

    if (!backendResponse.ok || !backendPayload.success || !backendPayload.data) {
      return NextResponse.json<ApiResponse<null>>(
        {
          success: false,
          data: null,
          message: backendPayload.message ?? "Tên đăng nhập hoặc mật khẩu không đúng",
        },
        { status: backendResponse.status }
      );
    }

    const authenticatedUser = toAuthenticatedUser(backendPayload.data);
    const response = NextResponse.json<ApiResponse<AuthenticatedUser>>({
      success: true,
      data: authenticatedUser,
      message: null,
    });

    response.cookies.set(
      AUTH_COOKIE_NAMES.accessToken,
      backendPayload.data.accessToken,
      getCookieOptions(backendPayload.data.expiresIn)
    );
    response.cookies.set(
      AUTH_COOKIE_NAMES.refreshToken,
      backendPayload.data.refreshToken,
      getCookieOptions(REFRESH_TOKEN_MAX_AGE_SECONDS)
    );
    response.cookies.set(AUTH_COOKIE_NAMES.user, JSON.stringify(authenticatedUser), getCookieOptions(backendPayload.data.expiresIn));

    return response;
  } catch {
    return NextResponse.json<ApiResponse<null>>(
      {
        success: false,
        data: null,
        message: "Không thể kết nối đến máy chủ đăng nhập",
      },
      { status: 503 }
    );
  }
}
