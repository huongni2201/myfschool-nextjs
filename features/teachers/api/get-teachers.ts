import { backendApiGet } from "@/services/backend-api";
import type { Teacher, TeacherStatus } from "@/features/teachers/types";
import type { PageResponse } from "@/types/api";

export type GetTeachersParams = {
  page: number;
  size: number;
  search?: string;
  departmentId?: string;
  status?: TeacherStatus;
};

export function getTeachers(params: GetTeachersParams) {
  return backendApiGet<PageResponse<Teacher>>("/api/v1/teachers", {
    searchParams: params,
  });
}
