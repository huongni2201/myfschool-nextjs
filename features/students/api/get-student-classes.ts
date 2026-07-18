import { backendApiGet } from "@/services/backend-api";
import type { StudentClassOption } from "@/features/students/types";

export function getStudentClasses() {
  return backendApiGet<StudentClassOption[]>("/api/v1/classes");
}
