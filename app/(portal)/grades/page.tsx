import { Download, FileSpreadsheet, Search, Upload, Users } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { getGrades } from "@/features/grades/api/get-grades";
import { getSubjects } from "@/features/grades/api/get-subjects";
import { GradesFilterSelect } from "@/features/grades/components/grades-filter-select";
import type { GradeClassification, GradeRow, Subject } from "@/features/grades/types";
import { getAcademicYears } from "@/features/timetables/api/get-academic-years";
import { getClasses } from "@/features/timetables/api/get-classes";
import { getGradeLevels } from "@/features/timetables/api/get-grade-levels";
import { getSemesters } from "@/features/timetables/api/get-semesters";
import type { AcademicYear, GradeLevel, SchoolClass, Semester } from "@/features/timetables/types";
import { BackendApiError } from "@/services/backend-api";

type GradesPageProps = {
  searchParams: Promise<{
    academicYearId?: string;
    semesterId?: string;
    gradeLevel?: string;
    classId?: string;
    subjectId?: string;
    search?: string;
  }>;
};

const classificationClass: Record<GradeClassification, string> = {
  Giỏi: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Khá: "bg-sky-50 text-sky-700 ring-sky-200",
  "Trung bình": "bg-orange-50 text-orange-700 ring-orange-200",
  Yếu: "bg-rose-50 text-rose-700 ring-rose-200",
  Kém: "bg-red-50 text-red-700 ring-red-200",
};

function getErrorMessage(result: PromiseSettledResult<unknown>) {
  if (result.status === "rejected" && result.reason instanceof BackendApiError && result.reason.status === 403) {
    return "Bạn không có quyền xem điểm của lớp hoặc môn học này.";
  }

  if (result.status === "fulfilled") {
    return null;
  }

  return result.reason instanceof Error ? result.reason.message : "Không thể tải dữ liệu điểm số";
}

function getSelectedAcademicYear(academicYears: AcademicYear[], requestedId?: string) {
  return academicYears.find((year) => year.id === requestedId) ?? academicYears.find((year) => year.isCurrent) ?? academicYears[0] ?? null;
}

function getSelectedSemester(semesters: Semester[], requestedId?: string) {
  return semesters.find((semester) => semester.id === requestedId) ?? semesters[0] ?? null;
}

function getSelectedGradeLevel(gradeLevels: GradeLevel[], requestedValue?: string) {
  const parsedValue = requestedValue ? Number(requestedValue) : undefined;
  return gradeLevels.find((gradeLevel) => gradeLevel.value === parsedValue) ?? gradeLevels[0] ?? null;
}

function getSelectedClass(classes: SchoolClass[], requestedId?: string) {
  return classes.find((schoolClass) => schoolClass.id === requestedId) ?? classes[0] ?? null;
}

function getSelectedSubject(subjects: Subject[], requestedId?: string) {
  return subjects.find((subject) => subject.id === requestedId) ?? subjects[0] ?? null;
}

function formatScore(score: number | null | undefined) {
  return typeof score === "number" ? score.toFixed(1) : "-";
}

function getAverageScore(rows: GradeRow[]) {
  const scores = rows.map((row) => row.averageScore).filter((score): score is number => typeof score === "number");

  if (scores.length === 0) {
    return null;
  }

  return scores.reduce((sum, score) => sum + score, 0) / scores.length;
}

export default async function GradesPage({ searchParams }: GradesPageProps) {
  const query = await searchParams;
  const trimmedSearch = query.search?.trim() || undefined;
  const filtersResult = await Promise.allSettled([getAcademicYears(), getGradeLevels()]);
  const academicYears: AcademicYear[] = filtersResult[0].status === "fulfilled" ? filtersResult[0].value : [];
  const gradeLevels: GradeLevel[] = filtersResult[1].status === "fulfilled" ? filtersResult[1].value : [];
  const selectedAcademicYear = getSelectedAcademicYear(academicYears, query.academicYearId);
  const selectedGradeLevel = getSelectedGradeLevel(gradeLevels, query.gradeLevel);

  const [semestersResult, classesResult] = await Promise.allSettled([
    selectedAcademicYear ? getSemesters(selectedAcademicYear.id) : Promise.resolve<Semester[]>([]),
    selectedGradeLevel ? getClasses(selectedGradeLevel.value) : Promise.resolve<SchoolClass[]>([]),
  ]);

  const semesters: Semester[] = semestersResult.status === "fulfilled" ? semestersResult.value : [];
  const classes: SchoolClass[] = classesResult.status === "fulfilled" ? classesResult.value : [];
  const selectedSemester = getSelectedSemester(semesters, query.semesterId);
  const selectedClass = getSelectedClass(classes, query.classId);

  const [subjectsResult] = await Promise.allSettled([
    selectedSemester && selectedClass ? getSubjects({ classId: selectedClass.id, semesterId: selectedSemester.id }) : Promise.resolve<Subject[]>([]),
  ]);

  const subjects: Subject[] = subjectsResult.status === "fulfilled" ? subjectsResult.value : [];
  const selectedSubject = getSelectedSubject(subjects, query.subjectId);

  const [gradesResult] = await Promise.allSettled([
    selectedSemester && selectedClass && selectedSubject
      ? getGrades({
          classId: selectedClass.id,
          semesterId: selectedSemester.id,
          subjectId: selectedSubject.id,
          search: trimmedSearch,
        })
      : Promise.resolve<GradeRow[]>([]),
  ]);

  const gradeRows: GradeRow[] = gradesResult.status === "fulfilled" ? gradesResult.value : [];
  const errors = [...filtersResult, semestersResult, classesResult, subjectsResult, gradesResult].map(getErrorMessage).filter((message): message is string => Boolean(message));
  const goodCount = gradeRows.filter((row) => row.classification === "Giỏi").length;
  const fairCount = gradeRows.filter((row) => row.classification === "Khá").length;
  const averageScore = getAverageScore(gradeRows);
  const currentQuery = {
    academicYearId: selectedAcademicYear?.id,
    semesterId: selectedSemester?.id,
    gradeLevel: selectedGradeLevel?.value,
    classId: selectedClass?.id,
    subjectId: selectedSubject?.id,
    search: trimmedSearch,
  };

  return (
    <DashboardShell>
      <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-normal text-slate-950">Điểm số</h1>
          <p className="mt-1 text-sm text-slate-500">Trang chủ &gt; Điểm số</p>
        </div>
      </div>

      {errors.length > 0 && (
        <div className="mb-5 rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-sm font-medium text-orange-700">
          {errors[0]}
        </div>
      )}

      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-4 pt-4 sm:px-5">
          <div className="flex gap-8 text-sm font-semibold">
            <button className="border-b-2 border-orange-500 pb-3 text-orange-600" type="button">
              Bảng điểm
            </button>
            <button className="pb-3 text-slate-500 hover:text-slate-800" type="button">
              Nhập điểm theo môn
            </button>
          </div>
        </div>

        <div className="grid gap-3 border-b border-slate-100 bg-slate-50/60 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[repeat(5,minmax(132px,1fr))_minmax(220px,1.3fr)]">
          <GradesFilterSelect
            currentQuery={currentQuery}
            label="Chọn năm học"
            options={academicYears.map((academicYear) => ({ label: academicYear.name, value: academicYear.id }))}
            queryKey="academicYearId"
            resetQueryKeys={["semesterId", "subjectId"]}
            selectedValue={selectedAcademicYear?.id}
          />
          <GradesFilterSelect
            currentQuery={currentQuery}
            label="Chọn học kỳ"
            options={semesters.map((semester) => ({ label: semester.name, value: semester.id }))}
            queryKey="semesterId"
            resetQueryKeys={["subjectId"]}
            selectedValue={selectedSemester?.id}
          />
          <GradesFilterSelect
            currentQuery={currentQuery}
            label="Chọn khối lớp"
            options={gradeLevels.map((gradeLevel) => ({ label: gradeLevel.label, value: String(gradeLevel.value) }))}
            queryKey="gradeLevel"
            resetQueryKeys={["classId", "subjectId"]}
            selectedValue={selectedGradeLevel ? String(selectedGradeLevel.value) : undefined}
          />
          <GradesFilterSelect
            currentQuery={currentQuery}
            label="Chọn lớp"
            options={classes.map((schoolClass) => ({ label: schoolClass.name, value: schoolClass.id }))}
            queryKey="classId"
            resetQueryKeys={["subjectId"]}
            selectedValue={selectedClass?.id}
          />
          <GradesFilterSelect
            currentQuery={currentQuery}
            label="Chọn môn học"
            options={subjects.map((subject) => ({ label: subject.name, value: subject.id }))}
            queryKey="subjectId"
            selectedValue={selectedSubject?.id}
          />
          <form action="/grades" className="block">
            <input name="academicYearId" type="hidden" value={selectedAcademicYear?.id ?? ""} />
            <input name="semesterId" type="hidden" value={selectedSemester?.id ?? ""} />
            <input name="gradeLevel" type="hidden" value={selectedGradeLevel?.value ?? ""} />
            <input name="classId" type="hidden" value={selectedClass?.id ?? ""} />
            <input name="subjectId" type="hidden" value={selectedSubject?.id ?? ""} />
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-500">Tìm kiếm</span>
              <span className="relative block">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <input
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-orange-300 focus:ring-3 focus:ring-orange-100"
                  defaultValue={query.search ?? ""}
                  name="search"
                  placeholder="Tìm kiếm học sinh..."
                  type="search"
                />
              </span>
            </label>
          </form>
        </div>

        <div className="flex flex-col gap-4 border-b border-slate-100 px-4 py-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="grid gap-3 sm:grid-cols-3 xl:w-[560px]">
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="text-xs font-semibold text-slate-500">Sĩ số</p>
              <p className="mt-1 flex items-center gap-2 text-xl font-bold text-slate-950">
                <Users className="size-4 text-orange-500" />
                {gradeRows.length}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="text-xs font-semibold text-slate-500">Điểm TB lớp</p>
              <p className="mt-1 text-xl font-bold text-slate-950">{formatScore(averageScore)}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="text-xs font-semibold text-slate-500">Giỏi / Khá</p>
              <p className="mt-1 text-xl font-bold text-slate-950">
                {goodCount} / {fairCount}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 xl:justify-end">
            <button
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-4 text-sm font-semibold text-orange-600 hover:bg-orange-100"
              type="button"
            >
              <Upload className="size-4" />
              Import file
            </button>
            <button
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 text-sm font-semibold text-emerald-700 hover:bg-emerald-100"
              type="button"
            >
              <Download className="size-4" />
              Xuất Excel
            </button>
          </div>
        </div>

        <div className="px-4 py-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-orange-600">
            <FileSpreadsheet className="size-4" />
            Bảng điểm lớp {selectedClass?.name ?? "..."} · {selectedSubject?.name ?? "..."}
          </div>

          <div className="max-h-[620px] overflow-auto rounded-lg border border-orange-100">
            <table className="w-full min-w-[980px] border-separate border-spacing-0 text-left text-sm">
              <thead className="sticky top-0 z-20">
                <tr className="bg-orange-50 text-center text-slate-700">
                  <th className="sticky left-0 z-30 w-14 rounded-tl-lg border-b border-r border-orange-100 bg-orange-50 px-3 py-3 font-bold" rowSpan={2}>
                    STT
                  </th>
                  <th className="sticky left-14 z-30 w-24 border-b border-r border-orange-100 bg-orange-50 px-3 py-3 font-bold" rowSpan={2}>
                    Mã HS
                  </th>
                  <th className="sticky left-[152px] z-30 w-64 border-b border-r border-orange-100 bg-orange-50 px-4 py-3 text-left font-bold" rowSpan={2}>
                    Họ và tên
                  </th>
                  <th className="border-b border-r border-orange-100 px-3 py-2 font-bold" colSpan={3}>
                    Điểm hệ số
                  </th>
                  <th className="w-24 border-b border-r border-orange-100 px-3 py-3 font-bold" rowSpan={2}>
                    Điểm TBM
                  </th>
                  <th className="w-32 rounded-tr-lg border-b border-r border-orange-100 px-3 py-3 font-bold" rowSpan={2}>
                    Xếp loại
                  </th>
                </tr>
                <tr className="bg-orange-50 text-center text-xs text-slate-600">
                  <th className="border-b border-r border-orange-100 px-3 py-2 font-semibold">Điểm 15&apos;</th>
                  <th className="border-b border-r border-orange-100 px-3 py-2 font-semibold">Điểm 1 tiết</th>
                  <th className="border-b border-r border-orange-100 px-3 py-2 font-semibold">Điểm học kỳ</th>
                </tr>
              </thead>
              <tbody>
                {gradeRows.length > 0 ? (
                  gradeRows.map((gradeRow, index) => (
                    <tr className="text-center align-middle transition hover:bg-orange-50/30" key={gradeRow.studentId}>
                      <td className="sticky left-0 z-10 border-b border-r border-orange-100 bg-white px-3 py-3 font-medium text-slate-700">{index + 1}</td>
                      <td className="sticky left-14 z-10 border-b border-r border-orange-100 bg-white px-3 py-3 font-semibold text-slate-700">
                        {gradeRow.studentCode}
                      </td>
                      <td className="sticky left-[152px] z-10 border-b border-r border-orange-100 bg-white px-4 py-3 text-left font-bold text-slate-800">
                        {gradeRow.fullName}
                      </td>
                      <td className="border-b border-r border-orange-100 px-3 py-3 text-slate-700">{formatScore(gradeRow.score15Min)}</td>
                      <td className="border-b border-r border-orange-100 px-3 py-3 text-slate-700">{formatScore(gradeRow.scoreOnePeriod)}</td>
                      <td className="border-b border-r border-orange-100 px-3 py-3 text-slate-700">{formatScore(gradeRow.semesterScore)}</td>
                      <td className="border-b border-r border-orange-100 bg-orange-50/40 px-3 py-3 font-bold text-slate-900">
                        {formatScore(gradeRow.averageScore)}
                      </td>
                      <td className="border-b border-r border-orange-100 px-3 py-3">
                        <span className={`inline-flex h-7 items-center rounded-full px-3 text-xs font-bold ring-1 ${classificationClass[gradeRow.classification]}`}>
                          {gradeRow.classification}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="border-b border-r border-orange-100 px-4 py-12 text-center text-sm font-medium text-slate-500" colSpan={8}>
                      Chưa có dữ liệu điểm số cho bộ lọc hiện tại.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-3 flex flex-col gap-2 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>Hiển thị toàn bộ {gradeRows.length} học sinh trong lớp {selectedClass?.name ?? "..."}.</p>
            <p>Không phân trang để giáo viên rà soát điểm nhanh trong một lớp.</p>
          </div>
        </div>
      </section>
    </DashboardShell>
  );
}
