import { DashboardShellClient } from "@/components/dashboard-shell-client";
import { getCurrentUser } from "@/lib/auth.server";
import { getDefaultAuthenticatedPath } from "@/lib/auth-shared";

export async function DashboardShell({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  return (
    <DashboardShellClient defaultPath={getDefaultAuthenticatedPath(user?.role)} user={user}>
      {children}
    </DashboardShellClient>
  );
}
