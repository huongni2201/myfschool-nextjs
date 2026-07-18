import { backendApiGet } from "@/services/backend-api";
import type { Semester } from "@/features/timetables/types";

export function getSemesters(academicYearId: string) {
  return backendApiGet<Semester[]>("/api/v1/semesters", {
    searchParams: {
      academicYearId,
    },
  });
}
