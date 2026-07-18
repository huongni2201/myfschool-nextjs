import { backendApiGet } from "@/services/backend-api";
import type { WeeklyActivity } from "@/features/dashboard/types";

export type WeeklyActivityParams = {
  from: string;
  to: string;
};

export function getWeeklyActivity(params: WeeklyActivityParams) {
  return backendApiGet<WeeklyActivity[]>("/api/v1/dashboard/weekly-activity", {
    searchParams: params,
  });
}
