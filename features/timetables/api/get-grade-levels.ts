import { backendApiGet } from "@/services/backend-api";
import type { GradeLevel } from "@/features/timetables/types";

export function getGradeLevels() {
  return backendApiGet<GradeLevel[]>("/api/v1/grade-levels");
}
