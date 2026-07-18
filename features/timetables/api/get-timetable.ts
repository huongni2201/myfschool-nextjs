import { backendApiGet } from "@/services/backend-api";
import type { Timetable } from "@/features/timetables/types";

export type TimetableParams = {
  academicYearId: string;
  semesterId: string;
  classId?: string;
};

export function getTimetable(params: TimetableParams) {
  return backendApiGet<Timetable>("/api/v1/timetables", {
    searchParams: params,
  });
}
