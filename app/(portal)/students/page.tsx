import Link from "next/link";
import { ChevronLeft, ChevronRight, Edit3, Filter, Plus, Search, Trash2, UserRound } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { getStudentClasses } from "@/features/students/api/get-student-classes";
import { getStudents } from "@/features/students/api/get-students";
import type { Student, StudentClassOption, StudentGender, StudentStatus } from "@/features/students/types";
import type { PageResponse } from "@/types/api";

type StudentsPageProps = {
  searchParams: Promise<{
    page?: string;
    size?: string;
    search?: string;
    classId?: string;
    status?: string;
  }>;
};

const PAGE_SIZE = 10;

const studentStatusOptions: Array<{ value: StudentStatus; label: string }> = [
  { value: "ACTIVE", label: "Hoạt động" },
  { value: "INACTIVE", label: "Ngừng hoạt động" },
  { value: "TRANSFERRED", label: "Chuyển trường" },
  { value: "GRADUATED", label: "Đã tốt nghiệp" },
];

const genderLabel: Record<StudentGender, string> = {
  MALE: "Nam",
  FEMALE: "Nữ",
  OTHER: "Khác",
};

const statusClass: Record<StudentStatus, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  INACTIVE: "bg-slate-100 text-slate-600 ring-slate-200",
  TRANSFERRED: "bg-amber-50 text-amber-700 ring-amber-200",
  GRADUATED: "bg-sky-50 text-sky-700 ring-sky-200",
};

function getErrorMessage(result: PromiseSettledResult<unknown>) {
  if (result.status === "fulfilled") {
    return null;
  }

  return result.reason instanceof Error ? result.reason.message : "Không thể tải dữ liệu học sinh";
}

function parsePositiveInteger(value: string | undefined, fallback: number) {
  const parsedValue = Number(value);
  return Number.isInteger(parsedValue) && parsedValue > 0 ? parsedValue : fallback;
}

function isStudentStatus(value: string | undefined): value is StudentStatus {
  return studentStatusOptions.some((statusOption) => statusOption.value === value);
}

function buildStudentsHref(params: {
  page: number;
  search?: string;
  classId?: string;
  status?: StudentStatus;
}) {
  const searchParams = new URLSearchParams();

  searchParams.set("page", String(params.page));
  searchParams.set("size", String(PAGE_SIZE));

  if (params.search) {
    searchParams.set("search", params.search);
  }

  if (params.classId) {
    searchParams.set("classId", params.classId);
  }

  if (params.status) {
    searchParams.set("status", params.status);
  }

  return `/students?${searchParams.toString()}`;
}

function getStatusLabel(status: StudentStatus) {
  return studentStatusOptions.find((statusOption) => statusOption.value === status)?.label ?? status;
}

function formatDate(value: string | null) {
  if (!value) {
    return "-";
  }

  const [year, month, day] = value.slice(0, 10).split("-");

  if (!year || !month || !day) {
    return value;
  }

  return `${day}/${month}/${year}`;
}

function createEmptyStudentPage(page: number, size: number): PageResponse<Student> {
  return {
    content: [],
    page,
    size,
    totalElements: 0,
    totalPages: 0,
  };
}

function getVisiblePages(currentPage: number, totalPages: number) {
  const maxVisiblePages = Math.min(totalPages, 5);
  const startPage = Math.max(1, Math.min(currentPage, totalPages - maxVisiblePages + 1));

  return Array.from({ length: maxVisiblePages }, (_, index) => startPage + index);
}

export default async function StudentsPage({ searchParams }: StudentsPageProps) {
  const query = await searchParams;
  const currentPage = parsePositiveInteger(query.page, 1);
  const backendPage = currentPage - 1;
  const trimmedSearch = query.search?.trim() || undefined;
  const selectedClassId = query.classId?.trim() || undefined;
  const selectedStatus = isStudentStatus(query.status) ? query.status : undefined;

  const [classesResult, studentsResult] = await Promise.allSettled([
    getStudentClasses(),
    getStudents({
      page: backendPage,
      size: PAGE_SIZE,
      search: trimmedSearch,
      classId: selectedClassId,
      status: selectedStatus,
    }),
  ]);

  const classes: StudentClassOption[] = classesResult.status === "fulfilled" ? classesResult.value : [];
  const students = studentsResult.status === "fulfilled" ? studentsResult.value : createEmptyStudentPage(backendPage, PAGE_SIZE);
  const errors = [classesResult, studentsResult].map(getErrorMessage).filter((message): message is string => Boolean(message));
  const totalPages = Math.max(students.totalPages, 1);
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const firstVisible = students.totalElements === 0 ? 0 : backendPage * PAGE_SIZE + 1;
  const lastVisible = students.totalElements === 0 ? 0 : firstVisible + students.content.length - 1;
  const visiblePages = getVisiblePages(safeCurrentPage, totalPages);

  return (
    <DashboardShell>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-normal text-slate-950">Học sinh</h1>
          <p className="mt-1 text-sm text-slate-500">Trang chủ &gt; Học sinh</p>
        </div>
        <button className="inline-flex h-10 w-fit items-center gap-2 rounded-lg bg-orange-500 px-4 text-sm font-semibold text-white shadow-sm hover:bg-orange-600" type="button">
          <Plus className="size-4" />
          Thêm học sinh
        </button>
      </div>

      {errors.length > 0 && (
        <div className="mb-5 rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-sm font-medium text-orange-700">
          {errors[0]}
        </div>
      )}

      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <form action="/students" className="grid gap-3 border-b border-slate-100 bg-white p-4 sm:grid-cols-2 lg:grid-cols-[minmax(260px,1.5fr)_minmax(180px,0.7fr)_minmax(180px,0.7fr)_44px]">
          <input name="page" type="hidden" value="1" />
          <input name="size" type="hidden" value={PAGE_SIZE} />
          <label className="relative block">
            <span className="sr-only">Tìm kiếm học sinh</span>
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm font-medium outline-none transition placeholder:text-slate-400 focus:border-orange-300 focus:ring-3 focus:ring-orange-100"
              defaultValue={query.search ?? ""}
              name="search"
              placeholder="Tìm kiếm học sinh..."
              type="search"
            />
          </label>

          <label className="relative block">
            <span className="sr-only">Lớp</span>
            <select
              className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white px-4 pr-9 text-sm font-medium text-slate-700 outline-none transition focus:border-orange-300 focus:ring-3 focus:ring-orange-100"
              defaultValue={selectedClassId ?? ""}
              name="classId"
            >
              <option value="">Tất cả lớp</option>
              {classes.map((schoolClass) => (
                <option key={schoolClass.id} value={schoolClass.id}>
                  {schoolClass.name}
                </option>
              ))}
            </select>
            <ChevronRight className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 rotate-90 text-slate-400" />
          </label>

          <label className="relative block">
            <span className="sr-only">Trạng thái</span>
            <select
              className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white px-4 pr-9 text-sm font-medium text-slate-700 outline-none transition focus:border-orange-300 focus:ring-3 focus:ring-orange-100"
              defaultValue={selectedStatus ?? ""}
              name="status"
            >
              <option value="">Tất cả trạng thái</option>
              {studentStatusOptions.map((statusOption) => (
                <option key={statusOption.value} value={statusOption.value}>
                  {statusOption.label}
                </option>
              ))}
            </select>
            <ChevronRight className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 rotate-90 text-slate-400" />
          </label>

          <button
            aria-label="Lọc học sinh"
            className="grid h-10 w-full place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-sm hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600 sm:w-11"
            type="submit"
          >
            <Filter className="size-4" />
          </button>
        </form>

        <div className="overflow-x-auto p-4">
          <table className="w-full min-w-[980px] border-separate border-spacing-0 text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-700">
                {["STT", "Mã học sinh", "Họ và tên", "Lớp", "Ngày sinh", "Giới tính", "SĐT liên hệ", "Trạng thái", "Hành động"].map((heading, index) => (
                  <th
                    className={`border-y border-r border-slate-200 px-4 py-3 text-xs font-bold first:rounded-tl-lg first:border-l last:rounded-tr-lg ${
                      index === 0 ? "w-14 text-center" : index === 8 ? "w-28 text-center" : ""
                    }`}
                    key={heading}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {students.content.length > 0 ? (
                students.content.map((student, index) => (
                  <tr className="align-middle text-slate-700 transition hover:bg-orange-50/30" key={student.id}>
                    <td className="border-b border-l border-r border-slate-100 px-4 py-3 text-center font-semibold">{backendPage * PAGE_SIZE + index + 1}</td>
                    <td className="border-b border-r border-slate-100 px-4 py-3 font-bold text-slate-800">{student.studentCode}</td>
                    <td className="border-b border-r border-slate-100 px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-orange-50 text-orange-600">
                          <UserRound className="size-4" />
                        </span>
                        <span className="font-bold text-slate-900">{student.fullName}</span>
                      </div>
                    </td>
                    <td className="border-b border-r border-slate-100 px-4 py-3 font-medium">{student.className}</td>
                    <td className="border-b border-r border-slate-100 px-4 py-3 font-medium">{formatDate(student.dateOfBirth)}</td>
                    <td className="border-b border-r border-slate-100 px-4 py-3 font-medium">{genderLabel[student.gender]}</td>
                    <td className="border-b border-r border-slate-100 px-4 py-3 font-medium">{student.contactPhoneNumber ?? "-"}</td>
                    <td className="border-b border-r border-slate-100 px-4 py-3">
                      <span className={`inline-flex h-7 items-center rounded-full px-3 text-xs font-bold ring-1 ${statusClass[student.status]}`}>
                        {getStatusLabel(student.status)}
                      </span>
                    </td>
                    <td className="border-b border-r border-slate-100 px-4 py-3">
                      <div className="flex justify-center gap-2">
                        <button className="grid size-8 place-items-center rounded-lg text-orange-500 hover:bg-orange-50" type="button" aria-label={`Sửa ${student.fullName}`}>
                          <Edit3 className="size-4" />
                        </button>
                        <button className="grid size-8 place-items-center rounded-lg text-red-500 hover:bg-red-50" type="button" aria-label={`Xóa ${student.fullName}`}>
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="border-x border-b border-slate-100 px-4 py-12 text-center text-sm font-medium text-slate-500" colSpan={9}>
                    Chưa có dữ liệu học sinh cho bộ lọc hiện tại.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-4 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Hiển thị {firstVisible} đến {lastVisible} trong tổng số {students.totalElements} học sinh
          </p>
          <div className="flex items-center gap-2">
            <Link
              aria-disabled={safeCurrentPage <= 1}
              aria-label="Trang trước"
              className={`grid size-9 place-items-center rounded-lg border text-sm font-semibold ${
                safeCurrentPage <= 1 ? "pointer-events-none border-slate-100 text-slate-300" : "border-slate-200 text-slate-500 hover:bg-orange-50 hover:text-orange-600"
              }`}
              href={buildStudentsHref({
                page: Math.max(1, safeCurrentPage - 1),
                search: trimmedSearch,
                classId: selectedClassId,
                status: selectedStatus,
              })}
            >
              <ChevronLeft className="size-4" />
            </Link>
            {visiblePages.map((pageNumber) => (
              <Link
                className={
                  pageNumber === safeCurrentPage
                    ? "grid size-9 place-items-center rounded-lg bg-orange-500 text-sm font-bold text-white shadow-sm"
                    : "grid size-9 place-items-center rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-orange-50 hover:text-orange-600"
                }
                href={buildStudentsHref({
                  page: pageNumber,
                  search: trimmedSearch,
                  classId: selectedClassId,
                  status: selectedStatus,
                })}
                key={pageNumber}
              >
                {pageNumber}
              </Link>
            ))}
            <Link
              aria-disabled={safeCurrentPage >= totalPages}
              aria-label="Trang sau"
              className={`grid size-9 place-items-center rounded-lg border text-sm font-semibold ${
                safeCurrentPage >= totalPages ? "pointer-events-none border-slate-100 text-slate-300" : "border-slate-200 text-slate-500 hover:bg-orange-50 hover:text-orange-600"
              }`}
              href={buildStudentsHref({
                page: Math.min(totalPages, safeCurrentPage + 1),
                search: trimmedSearch,
                classId: selectedClassId,
                status: selectedStatus,
              })}
            >
              <ChevronRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </DashboardShell>
  );
}
