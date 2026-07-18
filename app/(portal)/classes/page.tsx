import Link from "next/link";
import { ChevronLeft, ChevronRight, Edit3, Filter, Plus, Search, Trash2 } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { getClassesPage } from "@/features/classes/api/get-classes-page";
import type { ClassRow, ClassStatus } from "@/features/classes/types";
import { getClasses as getClassesByGradeLevel } from "@/features/timetables/api/get-classes";
import { getGradeLevels } from "@/features/timetables/api/get-grade-levels";
import type { GradeLevel, SchoolClass } from "@/features/timetables/types";
import { getCurrentUser } from "@/lib/auth.server";
import { normalizeAuthRole } from "@/lib/auth-shared";
import type { PageResponse } from "@/types/api";

type ClassesPageProps = {
  searchParams: Promise<{
    page?: string;
    size?: string;
    search?: string;
    gradeLevel?: string;
    status?: string;
  }>;
};

const PAGE_SIZE = 10;

const classStatusOptions: Array<{ value: ClassStatus; label: string }> = [
  { value: "ACTIVE", label: "Hoạt động" },
  { value: "INACTIVE", label: "Ngừng hoạt động" },
  { value: "ARCHIVED", label: "Đã lưu trữ" },
];

const statusClass: Record<ClassStatus, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  INACTIVE: "bg-slate-100 text-slate-600 ring-slate-200",
  ARCHIVED: "bg-amber-50 text-amber-700 ring-amber-200",
};

function getErrorMessage(result: PromiseSettledResult<unknown>) {
  if (result.status === "fulfilled") {
    return null;
  }

  return result.reason instanceof Error ? result.reason.message : "Không thể tải dữ liệu lớp học";
}

function parsePositiveInteger(value: string | undefined, fallback: number) {
  const parsedValue = Number(value);
  return Number.isInteger(parsedValue) && parsedValue > 0 ? parsedValue : fallback;
}

function isClassStatus(value: string | undefined): value is ClassStatus {
  return classStatusOptions.some((statusOption) => statusOption.value === value);
}

function buildClassesHref(params: {
  page: number;
  search?: string;
  gradeLevel?: number;
  status?: ClassStatus;
}) {
  const searchParams = new URLSearchParams();

  searchParams.set("page", String(params.page));
  searchParams.set("size", String(PAGE_SIZE));

  if (params.search) {
    searchParams.set("search", params.search);
  }

  if (params.gradeLevel) {
    searchParams.set("gradeLevel", String(params.gradeLevel));
  }

  if (params.status) {
    searchParams.set("status", params.status);
  }

  return `/classes?${searchParams.toString()}`;
}

function getStatusLabel(status: ClassStatus) {
  return classStatusOptions.find((statusOption) => statusOption.value === status)?.label ?? status;
}

function formatHomeroomTeacher(classRow: ClassRow) {
  if (!classRow.homeroomTeacherName) {
    return "-";
  }

  return classRow.homeroomTeacherCode ? `${classRow.homeroomTeacherCode} - ${classRow.homeroomTeacherName}` : classRow.homeroomTeacherName;
}

function formatClassStatus(status: ClassRow["status"]) {
  return status ? getStatusLabel(status) : "-";
}

function createEmptyClassPage(page: number, size: number): PageResponse<ClassRow> {
  return {
    content: [],
    page,
    size,
    totalElements: 0,
    totalPages: 0,
  };
}

function toClassRow(schoolClass: SchoolClass): ClassRow {
  return {
    id: schoolClass.id,
    classCode: schoolClass.name,
    name: schoolClass.name,
    gradeLevel: schoolClass.gradeLevel,
  };
}

function matchesClassSearch(classRow: ClassRow, search?: string) {
  if (!search) {
    return true;
  }

  const normalizedSearch = search.toLowerCase();

  return [classRow.classCode, classRow.name].some((value) => value?.toLowerCase().includes(normalizedSearch));
}

function normalizeClassPage(payload: PageResponse<ClassRow> | ClassRow[], page: number, size: number): PageResponse<ClassRow> {
  if (Array.isArray(payload)) {
    const startIndex = page * size;

    return {
      content: payload.slice(startIndex, startIndex + size),
      page,
      size,
      totalElements: payload.length,
      totalPages: Math.ceil(payload.length / size),
    };
  }

  return {
    content: Array.isArray(payload.content) ? payload.content : [],
    page: typeof payload.page === "number" ? payload.page : page,
    size: typeof payload.size === "number" ? payload.size : size,
    totalElements: typeof payload.totalElements === "number" ? payload.totalElements : 0,
    totalPages: typeof payload.totalPages === "number" ? payload.totalPages : 0,
  };
}

async function getTeacherClassesPage(params: {
  gradeLevels: GradeLevel[];
  page: number;
  search?: string;
  selectedGradeLevel?: number;
  size: number;
}): Promise<PageResponse<ClassRow>> {
  const gradeLevelsToLoad = params.selectedGradeLevel ? [params.selectedGradeLevel] : params.gradeLevels.map((gradeLevel) => gradeLevel.value);
  const classResults = await Promise.allSettled(gradeLevelsToLoad.map((gradeLevel) => getClassesByGradeLevel(gradeLevel)));
  const classMap = new Map<string, ClassRow>();

  classResults.forEach((classResult) => {
    if (classResult.status === "fulfilled") {
      classResult.value.map(toClassRow).forEach((classRow) => {
        classMap.set(classRow.id, classRow);
      });
    }
  });

  const classRows = Array.from(classMap.values()).filter((classRow) => matchesClassSearch(classRow, params.search));
  const startIndex = params.page * params.size;

  return {
    content: classRows.slice(startIndex, startIndex + params.size),
    page: params.page,
    size: params.size,
    totalElements: classRows.length,
    totalPages: Math.ceil(classRows.length / params.size),
  };
}

function getVisiblePages(currentPage: number, totalPages: number) {
  const maxVisiblePages = Math.min(totalPages, 3);
  const startPage = Math.max(1, Math.min(currentPage, totalPages - maxVisiblePages + 1));

  return Array.from({ length: maxVisiblePages }, (_, index) => startPage + index);
}

export default async function ClassesPage({ searchParams }: ClassesPageProps) {
  const query = await searchParams;
  const user = await getCurrentUser();
  const isTeacher = normalizeAuthRole(user?.role) === "TEACHER";
  const currentPage = parsePositiveInteger(query.page, 1);
  const backendPage = currentPage - 1;
  const trimmedSearch = query.search?.trim() || undefined;
  const selectedGradeLevel = query.gradeLevel ? parsePositiveInteger(query.gradeLevel, 0) : undefined;
  const selectedStatus = !isTeacher && isClassStatus(query.status) ? query.status : undefined;

  const [gradeLevelsResult] = await Promise.allSettled([getGradeLevels()]);
  const gradeLevels: GradeLevel[] = gradeLevelsResult.status === "fulfilled" ? gradeLevelsResult.value : [];
  const [classesResult] = await Promise.allSettled([
    isTeacher
      ? getTeacherClassesPage({
          gradeLevels,
          page: backendPage,
          search: trimmedSearch,
          selectedGradeLevel: selectedGradeLevel || undefined,
          size: PAGE_SIZE,
        })
      : getClassesPage({
          page: backendPage,
          size: PAGE_SIZE,
          search: trimmedSearch,
          gradeLevel: selectedGradeLevel || undefined,
          status: selectedStatus,
        }),
  ]);

  const classes = classesResult.status === "fulfilled" ? normalizeClassPage(classesResult.value, backendPage, PAGE_SIZE) : createEmptyClassPage(backendPage, PAGE_SIZE);
  const errors = [gradeLevelsResult, classesResult].map(getErrorMessage).filter((message): message is string => Boolean(message));
  const totalPages = Math.max(classes.totalPages, 1);
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const firstVisible = classes.totalElements === 0 ? 0 : backendPage * PAGE_SIZE + 1;
  const lastVisible = classes.totalElements === 0 ? 0 : firstVisible + classes.content.length - 1;
  const visiblePages = getVisiblePages(safeCurrentPage, totalPages);
  const classTableHeadings = isTeacher
    ? ["STT", "Mã lớp", "Tên lớp", "Khối", "Sĩ số", "GVCN", "Trạng thái"]
    : ["STT", "Mã lớp", "Tên lớp", "Khối", "Sĩ số", "GVCN", "Trạng thái", "Hành động"];

  return (
    <DashboardShell>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-normal text-slate-950">Lớp học</h1>
          <p className="mt-1 text-sm text-slate-500">Trang chủ &gt; Lớp học</p>
        </div>
        {!isTeacher && (
          <button className="inline-flex h-10 w-fit items-center gap-2 rounded-lg bg-orange-500 px-4 text-sm font-semibold text-white shadow-sm hover:bg-orange-600" type="button">
            <Plus className="size-4" />
            Thêm lớp học
          </button>
        )}
      </div>

      {errors.length > 0 && (
        <div className="mb-5 rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-sm font-medium text-orange-700">
          {errors[0]}
        </div>
      )}

      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <form
          action="/classes"
          className={
            isTeacher
              ? "grid gap-3 border-b border-slate-100 bg-white p-4 sm:grid-cols-2 lg:grid-cols-[minmax(260px,1.5fr)_minmax(180px,0.7fr)_44px]"
              : "grid gap-3 border-b border-slate-100 bg-white p-4 sm:grid-cols-2 lg:grid-cols-[minmax(260px,1.5fr)_minmax(180px,0.7fr)_minmax(180px,0.7fr)_44px]"
          }
        >
          <input name="page" type="hidden" value="1" />
          <input name="size" type="hidden" value={PAGE_SIZE} />
          <label className="relative block">
            <span className="sr-only">Tìm kiếm lớp học</span>
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm font-medium outline-none transition placeholder:text-slate-400 focus:border-orange-300 focus:ring-3 focus:ring-orange-100"
              defaultValue={query.search ?? ""}
              name="search"
              placeholder="Tìm kiếm lớp học..."
              type="search"
            />
          </label>

          <label className="relative block">
            <span className="sr-only">Khối</span>
            <select
              className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white px-4 pr-9 text-sm font-medium text-slate-700 outline-none transition focus:border-orange-300 focus:ring-3 focus:ring-orange-100"
              defaultValue={selectedGradeLevel ? String(selectedGradeLevel) : ""}
              name="gradeLevel"
            >
              <option value="">Tất cả khối</option>
              {gradeLevels.map((gradeLevel) => (
                <option key={gradeLevel.value} value={gradeLevel.value}>
                  {gradeLevel.label}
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
              {classStatusOptions.map((statusOption) => (
                <option key={statusOption.value} value={statusOption.value}>
                  {statusOption.label}
                </option>
              ))}
            </select>
            <ChevronRight className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 rotate-90 text-slate-400" />
          </label>

          <button
            aria-label="Lọc lớp học"
            className="grid h-10 w-full place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-sm hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600 sm:w-11"
            type="submit"
          >
            <Filter className="size-4" />
          </button>
        </form>

        <div className="overflow-x-auto p-4">
          <table className="w-full min-w-[920px] border-separate border-spacing-0 text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-700">
                {classTableHeadings.map((heading, index) => (
                  <th
                    className={`border-y border-r border-slate-200 px-4 py-3 text-xs font-bold first:rounded-tl-lg first:border-l last:rounded-tr-lg ${
                      index === 0 ? "w-14 text-center" : index === 7 ? "w-28 text-center" : index === 3 || index === 4 ? "w-24 text-center" : ""
                    }`}
                    key={heading}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {classes.content.length > 0 ? (
                classes.content.map((classRow, index) => (
                  <tr className="align-middle text-slate-700 transition hover:bg-orange-50/30" key={classRow.id}>
                    <td className="border-b border-l border-r border-slate-100 px-4 py-3 text-center font-semibold">{backendPage * PAGE_SIZE + index + 1}</td>
                    <td className="border-b border-r border-slate-100 px-4 py-3 font-bold text-slate-800">{classRow.classCode ?? classRow.name}</td>
                    <td className="border-b border-r border-slate-100 px-4 py-3 font-bold text-slate-900">{classRow.name}</td>
                    <td className="border-b border-r border-slate-100 px-4 py-3 text-center font-semibold">{classRow.gradeLevel}</td>
                    <td className="border-b border-r border-slate-100 px-4 py-3 text-center font-semibold">{classRow.studentCount ?? "-"}</td>
                    <td className="border-b border-r border-slate-100 px-4 py-3 font-medium">{formatHomeroomTeacher(classRow)}</td>
                    <td className="border-b border-r border-slate-100 px-4 py-3">
                      <span className={`inline-flex h-7 items-center rounded-full px-3 text-xs font-bold ring-1 ${classRow.status ? statusClass[classRow.status] : "bg-slate-100 text-slate-600 ring-slate-200"}`}>
                        {formatClassStatus(classRow.status)}
                      </span>
                    </td>
                    {!isTeacher && (
                      <td className="border-b border-r border-slate-100 px-4 py-3">
                        <div className="flex justify-center gap-2">
                          <button className="grid size-8 place-items-center rounded-lg text-orange-500 hover:bg-orange-50" type="button" aria-label={`Sửa ${classRow.name}`}>
                            <Edit3 className="size-4" />
                          </button>
                          <button className="grid size-8 place-items-center rounded-lg text-red-500 hover:bg-red-50" type="button" aria-label={`Xóa ${classRow.name}`}>
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="border-x border-b border-slate-100 px-4 py-12 text-center text-sm font-medium text-slate-500" colSpan={classTableHeadings.length}>
                    Chưa có dữ liệu lớp học cho bộ lọc hiện tại.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-4 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Hiển thị {firstVisible} đến {lastVisible} trong tổng số {classes.totalElements} lớp học
          </p>
          <div className="flex items-center gap-2">
            <Link
              aria-disabled={safeCurrentPage <= 1}
              aria-label="Trang trước"
              className={`grid size-9 place-items-center rounded-lg border text-sm font-semibold ${
                safeCurrentPage <= 1 ? "pointer-events-none border-slate-100 text-slate-300" : "border-slate-200 text-slate-500 hover:bg-orange-50 hover:text-orange-600"
              }`}
              href={buildClassesHref({
                page: Math.max(1, safeCurrentPage - 1),
                search: trimmedSearch,
                gradeLevel: selectedGradeLevel,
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
                href={buildClassesHref({
                  page: pageNumber,
                  search: trimmedSearch,
                  gradeLevel: selectedGradeLevel,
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
              href={buildClassesHref({
                page: Math.min(totalPages, safeCurrentPage + 1),
                search: trimmedSearch,
                gradeLevel: selectedGradeLevel,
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
