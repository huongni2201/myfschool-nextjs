export type AcademicYear = {
  id: string;
  name: string;
  isCurrent: boolean;
};

export type Semester = {
  id: string;
  name: string;
  academicYearId: string;
  startDate: string;
  endDate: string;
};

export type GradeLevel = {
  value: number;
  label: string;
};

export type SchoolClass = {
  id: string;
  name: string;
  gradeLevel: number;
};

export type TimetableLesson = {
  classId?: string | null;
  className?: string | null;
  gradeLevel?: number | null;
  period: number;
  startTime: string;
  endTime: string;
  subjectId: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
  room: string;
};

export type TimetableDay = {
  dayOfWeek: number;
  dayName: string;
  lessons: TimetableLesson[];
};

export type Timetable = {
  academicYear: Pick<AcademicYear, "id" | "name"> | null;
  semester: Pick<Semester, "id" | "name"> | null;
  classInfo: SchoolClass | null;
  days: TimetableDay[];
};

export type TimetableImportError = {
  rowNumber: number;
  column: string;
  message: string;
};

export type TimetableImportResult = {
  importId: string;
  fileName: string;
  totalRows: number;
  successRows: number;
  failedRows: number;
  status: "SUCCESS" | "PARTIAL_SUCCESS" | "FAILED";
  errors: TimetableImportError[];
};
