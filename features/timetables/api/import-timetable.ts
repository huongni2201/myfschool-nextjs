import type { TimetableImportResult } from "@/features/timetables/types";
import type { ApiResponse } from "@/types/api";

export type ImportTimetableRequest = {
  file: File;
  academicYearId: string;
  semesterId: string;
  classId: string;
};

export async function importTimetable(request: ImportTimetableRequest): Promise<TimetableImportResult> {
  const formData = new FormData();
  formData.append("file", request.file);
  formData.append("academicYearId", request.academicYearId);
  formData.append("semesterId", request.semesterId);
  formData.append("classId", request.classId);

  const response = await fetch("/api/timetables/import", {
    method: "POST",
    body: formData,
  });

  const payload = (await response.json()) as ApiResponse<TimetableImportResult | null>;

  if (!response.ok || !payload.success || !payload.data) {
    throw new Error(payload.message ?? "Import thời khóa biểu thất bại");
  }

  return payload.data;
}
