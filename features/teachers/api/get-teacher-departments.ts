import { backendApiGet } from "@/services/backend-api";
import type { TeacherDepartment } from "@/features/teachers/types";

export function getTeacherDepartments() {
  return backendApiGet<TeacherDepartment[]>("/api/v1/teachers/departments");
}
