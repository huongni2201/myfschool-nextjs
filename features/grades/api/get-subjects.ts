import { backendApiGet } from "@/services/backend-api";
import type { Subject } from "@/features/grades/types";

export type GetSubjectsParams = {
  classId?: string;
  semesterId?: string;
};

export function getSubjects(params: GetSubjectsParams = {}) {
  return backendApiGet<Subject[]>("/api/v1/subjects", {
    searchParams: params,
  });
}
