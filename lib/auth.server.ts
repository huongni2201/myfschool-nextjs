import { cookies } from "next/headers";
import { AUTH_COOKIE_NAMES } from "@/constants/auth";
import type { AuthenticatedUser } from "@/features/auth/types";
import { normalizeAuthRole } from "@/lib/auth-shared";
import type { CurrentUser } from "@/lib/auth-shared";

function parseUserCookie(value: string): CurrentUser | null {
  try {
    const parsedUser = JSON.parse(value) as Partial<AuthenticatedUser>;

    if (!parsedUser.role || !parsedUser.userId) {
      return null;
    }

    return {
      role: normalizeAuthRole(parsedUser.role),
      userId: parsedUser.userId,
      fullName: parsedUser.fullName ?? "Nguoi dung",
      className: parsedUser.className ?? null,
    };
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const cookieStore = await cookies();
  const userCookie = cookieStore.get(AUTH_COOKIE_NAMES.user)?.value;

  if (!userCookie) {
    return null;
  }

  const parsedUser = parseUserCookie(userCookie);

  if (parsedUser) {
    return parsedUser;
  }

  try {
    return parseUserCookie(decodeURIComponent(userCookie));
  } catch {
    return null;
  }
}
