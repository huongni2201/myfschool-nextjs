import type { AuthenticatedUser } from "@/features/auth/types";

export type AuthRole = "ADMIN" | "TEACHER" | string;

export type CurrentUser = Pick<AuthenticatedUser, "role" | "userId" | "fullName" | "className">;

export function normalizeAuthRole(role?: AuthRole | null) {
  const normalizedRole = role?.trim().toUpperCase().replace(/^ROLE_/, "");

  if (normalizedRole === "TEACHER" || normalizedRole === "ADMIN") {
    return normalizedRole;
  }

  return role?.trim() ?? "";
}

export function getDefaultAuthenticatedPath(role?: AuthRole | null) {
  return normalizeAuthRole(role) === "TEACHER" ? "/timetables" : "/dashboard";
}
