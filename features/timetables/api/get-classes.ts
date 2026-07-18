import { backendApiGet } from "@/services/backend-api";
import type { SchoolClass } from "@/features/timetables/types";

type GetClassesOptions = {
  semesterId?: string;
  scope?: "TIMETABLE";
};

export function getClasses(gradeLevel: number, options: GetClassesOptions = {}) {
  return backendApiGet<SchoolClass[]>("/api/v1/classes", {
    searchParams: {
      gradeLevel,
      semesterId: options.semesterId,
      scope: options.scope,
    },
  });
}
