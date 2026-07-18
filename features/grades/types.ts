export type Subject = {
  id: string;
  code: string;
  name: string;
};

export type GradeClassification = "Giỏi" | "Khá" | "Trung bình" | "Yếu" | "Kém";

export type GradeRow = {
  studentId: string;
  studentCode: string;
  fullName: string;
  score15Min: number | null;
  scoreOnePeriod: number | null;
  semesterScore: number | null;
  averageScore: number | null;
  classification: GradeClassification;
};
