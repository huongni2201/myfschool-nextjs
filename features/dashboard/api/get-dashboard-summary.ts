import { backendApiGet } from "@/services/backend-api";
import type { DashboardSummary } from "@/features/dashboard/types";

export function getDashboardSummary() {
  return backendApiGet<DashboardSummary>("/api/v1/dashboard/summary");
}
