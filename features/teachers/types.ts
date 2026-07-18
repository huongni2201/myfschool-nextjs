export type TeacherStatus = "ACTIVE" | "INACTIVE" | "ON_LEAVE";

export type Teacher = {
  id: string;
  teacherCode: string;
  fullName: string;
  departmentId: string | null;
  departmentName: string;
  email: string | null;
  phoneNumber: string | null;
  status: TeacherStatus;
};

export type TeacherDepartment = {
  id: string;
  name: string;
};
