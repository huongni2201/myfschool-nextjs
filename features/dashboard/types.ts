export type DashboardSummary = {
  totalStudents: number;
  totalTeachers: number;
  totalClasses: number;
  totalSubjects: number;
  studentGrowth: number;
  teacherGrowth: number;
  classGrowth: number;
  subjectGrowth: number;
};

export type RecentNotification = {
  id: string;
  title: string;
  type: string;
  createdAt: string;
};

export type WeeklyActivity = {
  date: string;
  attendanceCount: number;
  submittedAssignmentCount: number;
  notificationCount: number;
};
