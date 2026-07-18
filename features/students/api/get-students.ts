import { backendApiGet } from "@/services/backend-api";
import type { Student, StudentStatus } from "@/features/students/types";
import type { PageResponse } from "@/types/api";

export type GetStudentsParams = {
  page: number;
  size: number;
  search?: string;
  classId?: string;
  status?: StudentStatus;
};

export function getStudents(params: GetStudentsParams) {
  return backendApiGet<PageResponse<Student>>("/api/v1/students", {
    searchParams: params,
  });
}
