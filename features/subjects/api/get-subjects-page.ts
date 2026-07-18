import { backendApiGet } from "@/services/backend-api";
import type { SubjectRow, SubjectStatus } from "@/features/subjects/types";
import type { PageResponse } from "@/types/api";

export type GetSubjectsPageParams = {
  page: number;
  size: number;
  search?: string;
  gradeLevel?: number;
  status?: SubjectStatus;
};

export function getSubjectsPage(params: GetSubjectsPageParams) {
  return backendApiGet<PageResponse<SubjectRow>>("/api/v1/subjects", {
    searchParams: params,
  });
}
