import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AUTH_COOKIE_NAMES } from "@/constants/auth";
import { LoginForm } from "@/features/auth/components/login-form";
import { getCurrentUser } from "@/lib/auth.server";
import { getDefaultAuthenticatedPath } from "@/lib/auth-shared";

export default async function LoginPage() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(AUTH_COOKIE_NAMES.accessToken)?.value;

  if (accessToken) {
    const user = await getCurrentUser();

    redirect(getDefaultAuthenticatedPath(user?.role));
  }

  return <LoginForm />;
}
