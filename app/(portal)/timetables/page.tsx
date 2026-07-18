import { CalendarDays, Plus, Search } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { getAcademicYears } from "@/features/timetables/api/get-academic-years";
import { getClasses } from "@/features/timetables/api/get-classes";
import { getGradeLevels } from "@/features/timetables/api/get-grade-levels";
import { getSemesters } from "@/features/timetables/api/get-semesters";
import { getTimetable } from "@/features/timetables/api/get-timetable";
import { DownloadTimetableTemplateButton } from "@/features/timetables/components/download-timetable-template-button";
import { ImportTimetableDialog } from "@/features/timetables/components/import-timetable-dialog";
import { TimetableFilterSelect } from "@/features/timetables/components/timetable-filter-select";
import type { AcademicYear, GradeLevel, SchoolClass, Semester, Timetable, TimetableLesson } from "@/features/timetables/types";
import { getCurrentUser } from "@/lib/auth.server";
import { normalizeAuthRole } from "@/lib/auth-shared";
import { BackendApiError } from "@/services/backend-api";

type TimetablePageProps = {
  searchParams: Promise<{
    academicYearId?: string;
    semesterId?: string;
    gradeLevel?: string;
    classId?: string;
    search?: string;
  }>;
};

type TimetableRow = {
  period: number;
  time: string;
  cells: TimetableLesson[][];
};

const weekDays = [
  { dayOfWeek: 1, label: "Thứ 2" },
  { dayOfWeek: 2, label: "Thứ 3" },
  { dayOfWeek: 3, label: "Thứ 4" },
  { dayOfWeek: 4, label: "Thứ 5" },
  { dayOfWeek: 5, label: "Thứ 6" },
  { dayOfWeek: 6, label: "Thứ 7" },
  { dayOfWeek: 7, label: "Chủ nhật" },
];

function getErrorMessage(result: PromiseSettledResult<unknown>) {
  if (result.status === "rejected" && result.reason instanceof BackendApiError && result.reason.status === 403) {
    return "Bạn không có quyền xem thời khóa biểu lớp này.";
  }

  if (result.status === "fulfilled") {
    return null;
  }

  return result.reason instanceof Error ? result.reason.message : "Không thể tải dữ liệu thời khóa biểu";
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

function lessonMatchesSearch(lesson: TimetableLesson, search?: string) {
  if (!search) {
    return true;
  }

  const normalizedSearch = search.toLowerCase();

  return [lesson.subjectName, lesson.teacherName, lesson.room, lesson.className, lesson.gradeLevel ? String(lesson.gradeLevel) : undefined].some((value) =>
    value?.toLowerCase().includes(normalizedSearch)
  );
}

function sortLessons(firstLesson: TimetableLesson, secondLesson: TimetableLesson) {
  return (firstLesson.className ?? "").localeCompare(secondLesson.className ?? "", "vi") || firstLesson.subjectName.localeCompare(secondLesson.subjectName, "vi");
}

function formatLessonClass(lesson: TimetableLesson) {
  if (!lesson.className && !lesson.gradeLevel) {
    return null;
  }

  if (lesson.className && lesson.gradeLevel) {
    return `Lớp ${lesson.className} · Khối ${lesson.gradeLevel}`;
  }

  return lesson.className ? `Lớp ${lesson.className}` : `Khối ${lesson.gradeLevel}`;
}

function buildTimetableRows(timetable: Timetable, search?: string): TimetableRow[] {
  const lessons = timetable.days.flatMap((day) => day.lessons).filter((lesson) => lessonMatchesSearch(lesson, search));
  const periods = Array.from(new Set(lessons.map((lesson) => lesson.period))).sort((firstPeriod, secondPeriod) => firstPeriod - secondPeriod);

  return periods.map((period) => {
    const firstLessonInPeriod = lessons.find((lesson) => lesson.period === period);

    return {
      period,
      time: firstLessonInPeriod ? `(${firstLessonInPeriod.startTime} - ${firstLessonInPeriod.endTime})` : "",
      cells: weekDays.map((weekDay) =>
        (timetable.days.find((day) => day.dayOfWeek === weekDay.dayOfWeek)?.lessons ?? [])
          .filter((lesson) => lesson.period === period && lessonMatchesSearch(lesson, search))
          .sort(sortLessons)
      ),
    };
  });
}

export default async function TimetablePage({ searchParams }: TimetablePageProps) {
  const query = await searchParams;
  const user = await getCurrentUser();
  const isTeacher = normalizeAuthRole(user?.role) === "TEACHER";
  const trimmedSearch = query.search?.trim() || undefined;
  const filtersResult = await Promise.allSettled([getAcademicYears(), isTeacher ? Promise.resolve<GradeLevel[]>([]) : getGradeLevels()]);
  const academicYears: AcademicYear[] = filtersResult[0].status === "fulfilled" ? filtersResult[0].value : [];
  const gradeLevels: GradeLevel[] = filtersResult[1].status === "fulfilled" ? filtersResult[1].value : [];
  const selectedAcademicYear = getSelectedAcademicYear(academicYears, query.academicYearId);

  const [semestersResult] = await Promise.allSettled([selectedAcademicYear ? getSemesters(selectedAcademicYear.id) : Promise.resolve<Semester[]>([])]);
  const semesters: Semester[] = semestersResult.status === "fulfilled" ? semestersResult.value : [];
  const selectedSemester = getSelectedSemester(semesters, query.semesterId);
  const selectedGradeLevel = isTeacher ? null : getSelectedGradeLevel(gradeLevels, query.gradeLevel);

  const [classesResult] = await Promise.allSettled([
    !isTeacher && selectedGradeLevel && selectedSemester
      ? getClasses(selectedGradeLevel.value, {
          semesterId: selectedSemester.id,
          scope: "TIMETABLE",
        })
      : Promise.resolve<SchoolClass[]>([]),
  ]);

  const classes: SchoolClass[] = classesResult.status === "fulfilled" ? classesResult.value : [];
  const selectedClass = isTeacher ? null : getSelectedClass(classes, query.classId);
  const selectedClassId = selectedClass?.id;
  const shouldLoadTimetable = Boolean(selectedAcademicYear && selectedSemester && (isTeacher || selectedClass));
  const timetableResult = await Promise.allSettled([
    shouldLoadTimetable && selectedAcademicYear && selectedSemester
      ? getTimetable({
          academicYearId: selectedAcademicYear.id,
          semesterId: selectedSemester.id,
          classId: selectedClassId,
        })
      : Promise.resolve<Timetable>({
          academicYear: null,
          semester: null,
          classInfo: null,
          days: [],
        }),
  ]);

  const timetable: Timetable =
    timetableResult[0].status === "fulfilled"
      ? timetableResult[0].value
      : {
          academicYear: null,
          semester: null,
          classInfo: null,
          days: [],
        };
  const errors = [...filtersResult, semestersResult, classesResult, ...timetableResult]
    .map(getErrorMessage)
    .filter((message): message is string => Boolean(message));
  const timetableRows = buildTimetableRows(timetable, trimmedSearch);
  const displayClassName = isTeacher ? "Lịch dạy cá nhân" : timetable.classInfo?.name ?? selectedClass?.name ?? "Chưa chọn lớp";
  const lessonCount = timetableRows.reduce((totalLessons, row) => totalLessons + row.cells.reduce((cellTotal, lessons) => cellTotal + lessons.length, 0), 0);
  const currentQuery = {
    academicYearId: selectedAcademicYear?.id,
    semesterId: selectedSemester?.id,
    gradeLevel: isTeacher ? undefined : selectedGradeLevel?.value,
    classId: isTeacher ? undefined : selectedClassId,
    search: trimmedSearch,
  };

  return (
    <DashboardShell>
      <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-normal text-slate-950">Thời khóa biểu</h1>
          <p className="mt-1 text-sm text-slate-500">Trang chủ &gt; Thời khóa biểu</p>
        </div>
        {!isTeacher && (
          <div className="flex flex-wrap gap-3">
            <DownloadTimetableTemplateButton />
            <ImportTimetableDialog
              academicYearId={selectedAcademicYear?.id}
              academicYearName={selectedAcademicYear?.name}
              classId={selectedClass?.id}
              className={selectedClass?.name}
              semesterId={selectedSemester?.id}
              semesterName={selectedSemester?.name}
            />
            <button className="inline-flex h-10 items-center gap-2 rounded-lg bg-orange-500 px-4 text-sm font-semibold text-white shadow-sm hover:bg-orange-600" type="button">
              <Plus className="size-4" />
              Thêm thời khóa biểu
            </button>
          </div>
        )}
      </div>

      {errors.length > 0 && (
        <div className="mb-5 rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-sm font-medium text-orange-700">
          {errors[0]}
        </div>
      )}

      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-orange-600">
              <CalendarDays className="size-4" />
              Danh sách thời khóa biểu
            </div>
            <p className="mt-1 text-xs font-medium text-slate-500">
              {selectedAcademicYear?.name ?? "Chưa chọn năm học"} · {selectedSemester?.name ?? "Chưa chọn học kỳ"} · {displayClassName}
            </p>
          </div>
          <span className="w-fit rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">{lessonCount} tiết</span>
        </div>

        <div
          className={
            isTeacher
              ? "grid gap-3 border-b border-slate-100 bg-slate-50/60 p-4 sm:grid-cols-2 lg:grid-cols-[repeat(2,minmax(160px,1fr))_minmax(220px,1.25fr)]"
              : "grid gap-3 border-b border-slate-100 bg-slate-50/60 p-4 sm:grid-cols-2 lg:grid-cols-[repeat(4,minmax(130px,1fr))_minmax(170px,1.1fr)]"
          }
        >
          <TimetableFilterSelect
            currentQuery={currentQuery}
            label="Năm học"
            options={academicYears.map((academicYear) => ({ label: academicYear.name, value: academicYear.id }))}
            queryKey="academicYearId"
            resetQueryKeys={["semesterId", "gradeLevel", "classId"]}
            selectedValue={selectedAcademicYear?.id}
          />
          <TimetableFilterSelect
            currentQuery={currentQuery}
            label="Học kỳ"
            options={semesters.map((semester) => ({ label: semester.name, value: semester.id }))}
            queryKey="semesterId"
            resetQueryKeys={["gradeLevel", "classId"]}
            selectedValue={selectedSemester?.id}
          />
          {!isTeacher && (
            <>
          <TimetableFilterSelect
            currentQuery={currentQuery}
            label="Khối lớp"
            options={gradeLevels.map((gradeLevel) => ({ label: gradeLevel.label, value: String(gradeLevel.value) }))}
            queryKey="gradeLevel"
            resetQueryKeys={["classId"]}
            selectedValue={selectedGradeLevel ? String(selectedGradeLevel.value) : undefined}
          />
          <TimetableFilterSelect
            currentQuery={currentQuery}
            label="Lớp"
            options={classes.map((schoolClass) => ({ label: schoolClass.name, value: schoolClass.id }))}
            queryKey="classId"
            selectedValue={selectedClass?.id}
          />
            </>
          )}
          <form action="/timetables" className="relative block">
            <input name="academicYearId" type="hidden" value={selectedAcademicYear?.id ?? ""} />
            <input name="semesterId" type="hidden" value={selectedSemester?.id ?? ""} />
            {!isTeacher && <input name="gradeLevel" type="hidden" value={selectedGradeLevel?.value ?? ""} />}
            {!isTeacher && <input name="classId" type="hidden" value={selectedClassId ?? ""} />}
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-orange-300 focus:ring-3 focus:ring-orange-100"
              defaultValue={query.search ?? ""}
              name="search"
              placeholder="Tìm kiếm..."
              type="search"
            />
          </form>
        </div>

        <div className="overflow-x-auto p-4">
          <table className="min-w-[880px] w-full border-separate border-spacing-0 text-left text-sm">
            <thead>
              <tr className="bg-orange-50 text-center text-slate-700">
                {["TT", "Tiết", ...weekDays.map((weekDay) => weekDay.label)].map((heading, index) => (
                  <th
                    className={`border-y border-r border-orange-100 px-3 py-2.5 font-bold first:rounded-tl-lg first:border-l last:rounded-tr-lg ${
                      index === 0 ? "sticky left-0 z-20 w-12 bg-orange-50" : index === 1 ? "sticky left-12 z-20 w-32 bg-orange-50" : "w-[118px]"
                    }`}
                    key={heading}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {timetableRows.length > 0 ? (
                timetableRows.map((row) => (
                  <tr key={row.period} className="align-top hover:bg-orange-50/20">
                    <td className="sticky left-0 z-10 border-b border-l border-r border-orange-100 bg-white px-3 py-3 text-center font-bold text-slate-700">
                      {row.period}
                    </td>
                    <td className="sticky left-12 z-10 border-b border-r border-orange-100 bg-white px-3 py-3 text-center text-slate-600">{row.time}</td>
                    {row.cells.map((lessons, index) => (
                      <td className="h-[64px] border-b border-r border-orange-100 px-3 py-2.5" key={`${row.period}-${weekDays[index].dayOfWeek}`}>
                        {lessons.length > 0 ? (
                          <div className="space-y-2">
                            {lessons.map((lesson, lessonIndex) => {
                              const lessonClass = formatLessonClass(lesson);

                              return (
                                <div
                                  className={lessons.length > 1 ? "rounded-md bg-orange-50/70 px-2 py-1.5" : undefined}
                                  key={`${lesson.subjectId}-${lesson.classId ?? "class"}-${lesson.startTime}-${lessonIndex}`}
                                >
                                  <p className="font-bold leading-5 text-slate-800">{lesson.subjectName}</p>
                                  {isTeacher && lessonClass && <p className="text-xs font-semibold leading-5 text-orange-600">{lessonClass}</p>}
                                  {!isTeacher && <p className="text-xs font-medium leading-5 text-slate-500">{lesson.teacherName}</p>}
                                  {lesson.room && <p className="mt-1 text-xs text-slate-400">{lesson.room}</p>}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <span className="block h-full rounded-md bg-slate-50" aria-label="Không có tiết học" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="border-x border-b border-orange-100 px-4 py-12 text-center text-sm font-medium text-slate-500" colSpan={9}>
                    Chưa có dữ liệu thời khóa biểu cho bộ lọc hiện tại.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </DashboardShell>
  );
}
