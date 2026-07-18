export type SubjectStatus = "ACTIVE" | "INACTIVE";

export type SubjectRow = {
  id: string;
  subjectCode: string;
  name: string;
  gradeLevels: number[];
  lessonsPerWeek: number;
  status: SubjectStatus;
};
