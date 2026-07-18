import { backendApiGet } from "@/services/backend-api";
import type { AcademicYear } from "@/features/timetables/types";

export function getAcademicYears() {
  return backendApiGet<AcademicYear[]>("/api/v1/academic-years");
}
