export type ClassStatus = "ACTIVE" | "INACTIVE" | "ARCHIVED";

export type ClassRow = {
  id: string;
  classCode?: string | null;
  name: string;
  gradeLevel: number;
  studentCount?: number | null;
  homeroomTeacherId?: string | null;
  homeroomTeacherCode?: string | null;
  homeroomTeacherName?: string | null;
  status?: ClassStatus | null;
};
