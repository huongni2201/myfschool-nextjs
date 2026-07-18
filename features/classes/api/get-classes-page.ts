import { backendApiGet } from "@/services/backend-api";
import type { ClassRow, ClassStatus } from "@/features/classes/types";
import type { PageResponse } from "@/types/api";

export type GetClassesPageParams = {
  page: number;
  size: number;
  search?: string;
  gradeLevel?: number;
  status?: ClassStatus;
};

export function getClassesPage(params: GetClassesPageParams) {
  return backendApiGet<PageResponse<ClassRow> | ClassRow[]>("/api/v1/classes", {
    searchParams: params,
  });
}
