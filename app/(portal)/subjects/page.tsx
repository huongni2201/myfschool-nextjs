import Link from "next/link";
import { ChevronLeft, ChevronRight, Edit3, Filter, Plus, Search, Trash2 } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { getSubjectsPage } from "@/features/subjects/api/get-subjects-page";
import type { SubjectRow, SubjectStatus } from "@/features/subjects/types";
import { getGradeLevels } from "@/features/timetables/api/get-grade-levels";
import type { GradeLevel } from "@/features/timetables/types";
import type { PageResponse } from "@/types/api";

type SubjectsPageProps = {
  searchParams: Promise<{
    page?: string;
    size?: string;
    search?: string;
    gradeLevel?: string;
    status?: string;
  }>;
};

const PAGE_SIZE = 10;

const subjectStatusOptions: Array<{ value: SubjectStatus; label: string }> = [
  { value: "ACTIVE", label: "Hoạt động" },
  { value: "INACTIVE", label: "Ngừng hoạt động" },
];

const statusClass: Record<SubjectStatus, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  INACTIVE: "bg-slate-100 text-slate-600 ring-slate-200",
};

function getErrorMessage(result: PromiseSettledResult<unknown>) {
  if (result.status === "fulfilled") {
    return null;
  }

  return result.reason instanceof Error ? result.reason.message : "Không thể tải dữ liệu môn học";
}

function parsePositiveInteger(value: string | undefined, fallback: number) {
  const parsedValue = Number(value);
  return Number.isInteger(parsedValue) && parsedValue > 0 ? parsedValue : fallback;
}

function isSubjectStatus(value: string | undefined): value is SubjectStatus {
  return subjectStatusOptions.some((statusOption) => statusOption.value === value);
}

function buildSubjectsHref(params: {
  page: number;
  search?: string;
  gradeLevel?: number;
  status?: SubjectStatus;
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

  return `/subjects?${searchParams.toString()}`;
}

function getStatusLabel(status: SubjectStatus) {
  return subjectStatusOptions.find((statusOption) => statusOption.value === status)?.label ?? status;
}

function createEmptySubjectPage(page: number, size: number): PageResponse<SubjectRow> {
  return {
    content: [],
    page,
    size,
    totalElements: 0,
    totalPages: 0,
  };
}

function getVisiblePages(currentPage: number, totalPages: number) {
  const maxVisiblePages = Math.min(totalPages, 3);
  const startPage = Math.max(1, Math.min(currentPage, totalPages - maxVisiblePages + 1));

  return Array.from({ length: maxVisiblePages }, (_, index) => startPage + index);
}

export default async function SubjectsPage({ searchParams }: SubjectsPageProps) {
  const query = await searchParams;
  const currentPage = parsePositiveInteger(query.page, 1);
  const backendPage = currentPage - 1;
  const trimmedSearch = query.search?.trim() || undefined;
  const selectedGradeLevel = query.gradeLevel ? parsePositiveInteger(query.gradeLevel, 0) : undefined;
  const selectedStatus = isSubjectStatus(query.status) ? query.status : undefined;

  const [gradeLevelsResult, subjectsResult] = await Promise.allSettled([
    getGradeLevels(),
    getSubjectsPage({
      page: backendPage,
      size: PAGE_SIZE,
      search: trimmedSearch,
      gradeLevel: selectedGradeLevel || undefined,
      status: selectedStatus,
    }),
  ]);

  const gradeLevels: GradeLevel[] = gradeLevelsResult.status === "fulfilled" ? gradeLevelsResult.value : [];
  const subjects = subjectsResult.status === "fulfilled" ? subjectsResult.value : createEmptySubjectPage(backendPage, PAGE_SIZE);
  const errors = [gradeLevelsResult, subjectsResult].map(getErrorMessage).filter((message): message is string => Boolean(message));
  const totalPages = Math.max(subjects.totalPages, 1);
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const firstVisible = subjects.totalElements === 0 ? 0 : backendPage * PAGE_SIZE + 1;
  const lastVisible = subjects.totalElements === 0 ? 0 : firstVisible + subjects.content.length - 1;
  const visiblePages = getVisiblePages(safeCurrentPage, totalPages);

  return (
    <DashboardShell>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-normal text-slate-950">Môn học</h1>
          <p className="mt-1 text-sm text-slate-500">Trang chủ &gt; Môn học</p>
        </div>
        <button className="inline-flex h-10 w-fit items-center gap-2 rounded-lg bg-orange-500 px-4 text-sm font-semibold text-white shadow-sm hover:bg-orange-600" type="button">
          <Plus className="size-4" />
          Thêm môn học
        </button>
      </div>

      {errors.length > 0 && (
        <div className="mb-5 rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-sm font-medium text-orange-700">
          {errors[0]}
        </div>
      )}

      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <form action="/subjects" className="grid gap-3 border-b border-slate-100 bg-white p-4 sm:grid-cols-2 lg:grid-cols-[minmax(280px,1.5fr)_minmax(200px,0.9fr)_44px]">
          <input name="page" type="hidden" value="1" />
          <input name="size" type="hidden" value={PAGE_SIZE} />
          <label className="relative block">
            <span className="sr-only">Tìm kiếm môn học</span>
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm font-medium outline-none transition placeholder:text-slate-400 focus:border-orange-300 focus:ring-3 focus:ring-orange-100"
              defaultValue={query.search ?? ""}
              name="search"
              placeholder="Tìm kiếm môn học..."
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

          <button
            aria-label="Lọc môn học"
            className="grid h-10 w-full place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-sm hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600 sm:w-11"
            type="submit"
          >
            <Filter className="size-4" />
          </button>
        </form>

        <div className="overflow-x-auto p-4">
          <table className="w-full min-w-[840px] border-separate border-spacing-0 text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-700">
                {["STT", "Mã môn", "Tên môn học", "Khối học", "Số tiết/tuần", "Trạng thái", "Hành động"].map((heading, index) => (
                  <th
                    className={`border-y border-r border-slate-200 px-4 py-3 text-xs font-bold first:rounded-tl-lg first:border-l last:rounded-tr-lg ${
                      index === 0 ? "w-14 text-center" : index === 4 ? "w-32 text-center" : index === 6 ? "w-28 text-center" : ""
                    }`}
                    key={heading}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {subjects.content.length > 0 ? (
                subjects.content.map((subject, index) => (
                  <tr className="align-middle text-slate-700 transition hover:bg-orange-50/30" key={subject.id}>
                    <td className="border-b border-l border-r border-slate-100 px-4 py-3 text-center font-semibold">{backendPage * PAGE_SIZE + index + 1}</td>
                    <td className="border-b border-r border-slate-100 px-4 py-3 font-bold text-slate-800">{subject.subjectCode}</td>
                    <td className="border-b border-r border-slate-100 px-4 py-3 font-bold text-slate-900">{subject.name}</td>
                    <td className="border-b border-r border-slate-100 px-4 py-3 font-medium">{subject.gradeLevels.join(", ")}</td>
                    <td className="border-b border-r border-slate-100 px-4 py-3 text-center font-semibold">{subject.lessonsPerWeek}</td>
                    <td className="border-b border-r border-slate-100 px-4 py-3">
                      <span className={`inline-flex h-7 items-center rounded-full px-3 text-xs font-bold ring-1 ${statusClass[subject.status]}`}>
                        {getStatusLabel(subject.status)}
                      </span>
                    </td>
                    <td className="border-b border-r border-slate-100 px-4 py-3">
                      <div className="flex justify-center gap-2">
                        <button className="grid size-8 place-items-center rounded-lg text-orange-500 hover:bg-orange-50" type="button" aria-label={`Sửa ${subject.name}`}>
                          <Edit3 className="size-4" />
                        </button>
                        <button className="grid size-8 place-items-center rounded-lg text-red-500 hover:bg-red-50" type="button" aria-label={`Xóa ${subject.name}`}>
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="border-x border-b border-slate-100 px-4 py-12 text-center text-sm font-medium text-slate-500" colSpan={7}>
                    Chưa có dữ liệu môn học cho bộ lọc hiện tại.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-4 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Hiển thị {firstVisible} đến {lastVisible} trong tổng số {subjects.totalElements} môn học
          </p>
          <div className="flex items-center gap-2">
            <Link
              aria-disabled={safeCurrentPage <= 1}
              aria-label="Trang trước"
              className={`grid size-9 place-items-center rounded-lg border text-sm font-semibold ${
                safeCurrentPage <= 1 ? "pointer-events-none border-slate-100 text-slate-300" : "border-slate-200 text-slate-500 hover:bg-orange-50 hover:text-orange-600"
              }`}
              href={buildSubjectsHref({
                page: Math.max(1, safeCurrentPage - 1),
                search: trimmedSearch,
                gradeLevel: selectedGradeLevel,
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
                href={buildSubjectsHref({
                  page: pageNumber,
                  search: trimmedSearch,
                  gradeLevel: selectedGradeLevel,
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
              href={buildSubjectsHref({
                page: Math.min(totalPages, safeCurrentPage + 1),
                search: trimmedSearch,
                gradeLevel: selectedGradeLevel,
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
