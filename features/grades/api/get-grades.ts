import { backendApiGet } from "@/services/backend-api";
import type { GradeRow } from "@/features/grades/types";

export type GetGradesParams = {
  classId: string;
  semesterId: string;
  subjectId: string;
  search?: string;
};

export function getGrades(params: GetGradesParams) {
  return backendApiGet<GradeRow[]>("/api/v1/grades", {
    searchParams: params,
  });
}
