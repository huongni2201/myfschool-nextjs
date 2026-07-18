import { backendApiGet } from "@/services/backend-api";
import type { RecentNotification } from "@/features/dashboard/types";

export function getRecentNotifications(limit = 5) {
  return backendApiGet<RecentNotification[]>("/api/v1/dashboard/recent-notifications", {
    searchParams: {
      limit,
    },
  });
}
