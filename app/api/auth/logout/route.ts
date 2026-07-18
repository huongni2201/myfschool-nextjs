import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAMES } from "@/constants/auth";
import type { ApiResponse } from "@/types/api";

const expiredCookieOptions = {
  httpOnly: true,
  maxAge: 0,
  path: "/",
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
};

export async function POST() {
  const response = NextResponse.json<ApiResponse<null>>({
    success: true,
    data: null,
    message: null,
  });

  response.cookies.set(AUTH_COOKIE_NAMES.accessToken, "", expiredCookieOptions);
  response.cookies.set(AUTH_COOKIE_NAMES.refreshToken, "", expiredCookieOptions);
  response.cookies.set(AUTH_COOKIE_NAMES.user, "", expiredCookieOptions);

  return response;
}
