export type StudentGender = "MALE" | "FEMALE" | "OTHER";

export type StudentStatus = "ACTIVE" | "INACTIVE" | "TRANSFERRED" | "GRADUATED";

export type Student = {
  id: string;
  studentCode: string;
  fullName: string;
  classId: string | null;
  className: string;
  dateOfBirth: string | null;
  gender: StudentGender;
  contactPhoneNumber: string | null;
  status: StudentStatus;
};

export type StudentClassOption = {
  id: string;
  name: string;
  gradeLevel?: number;
};
