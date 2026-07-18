import { BookOpen, Calendar, Megaphone, NotebookText, School, User, Users } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { getDashboardSummary } from "@/features/dashboard/api/get-dashboard-summary";
import { getRecentNotifications } from "@/features/dashboard/api/get-recent-notifications";
import { getWeeklyActivity } from "@/features/dashboard/api/get-weekly-activity";
import type { DashboardSummary, RecentNotification, WeeklyActivity } from "@/features/dashboard/types";
import { getCurrentUser } from "@/lib/auth.server";
import { normalizeAuthRole } from "@/lib/auth-shared";
import { redirect } from "next/navigation";

const emptySummary: DashboardSummary = {
  totalStudents: 0,
  totalTeachers: 0,
  totalClasses: 0,
  totalSubjects: 0,
  studentGrowth: 0,
  teacherGrowth: 0,
  classGrowth: 0,
  subjectGrowth: 0,
};

const statMeta = [
  {
    label: "Học sinh",
    valueKey: "totalStudents",
    growthKey: "studentGrowth",
    icon: Users,
    tone: "orange",
  },
  {
    label: "Giáo viên",
    valueKey: "totalTeachers",
    growthKey: "teacherGrowth",
    icon: User,
    tone: "amber",
  },
  {
    label: "Lớp học",
    valueKey: "totalClasses",
    growthKey: "classGrowth",
    icon: School,
    tone: "violet",
  },
  {
    label: "Môn học",
    valueKey: "totalSubjects",
    growthKey: "subjectGrowth",
    icon: BookOpen,
    tone: "rose",
  },
] as const;

const chartSeries = [
  {
    name: "Điểm danh",
    key: "attendanceCount",
    color: "#f97316",
  },
  {
    name: "Bài tập nộp",
    key: "submittedAssignmentCount",
    color: "#f59e0b",
  },
  {
    name: "Thông báo",
    key: "notificationCount",
    color: "#ef4444",
  },
] as const;

const toneClass = {
  orange: "bg-orange-50 text-orange-600 ring-orange-100",
  amber: "bg-amber-50 text-amber-600 ring-amber-100",
  violet: "bg-violet-50 text-violet-600 ring-violet-100",
  rose: "bg-rose-50 text-rose-600 ring-rose-100",
};

const noticeTypeClass: Record<string, { bg: string; color: string; icon: typeof Calendar }> = {
  SYSTEM: { bg: "bg-red-50", color: "text-red-500", icon: Calendar },
  MEETING: { bg: "bg-blue-50", color: "text-blue-500", icon: Users },
  ACADEMIC: { bg: "bg-violet-50", color: "text-violet-500", icon: NotebookText },
  ANNOUNCEMENT: { bg: "bg-emerald-50", color: "text-emerald-500", icon: Megaphone },
};

function formatNumber(value: number) {
  return new Intl.NumberFormat("vi-VN").format(value);
}

function formatShortDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
  }).format(new Date(value));
}

function formatApiDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function getLastSevenDayRange() {
  const to = new Date();
  const from = new Date(to);
  from.setDate(to.getDate() - 6);

  return {
    from: formatApiDate(from),
    to: formatApiDate(to),
  };
}

function getErrorMessage(result: PromiseSettledResult<unknown>) {
  if (result.status === "fulfilled") {
    return null;
  }

  return result.reason instanceof Error ? result.reason.message : "Không thể tải dữ liệu dashboard";
}

function buildChartPath(activity: WeeklyActivity[], key: (typeof chartSeries)[number]["key"]) {
  if (activity.length === 0) {
    return "";
  }

  const width = 423;
  const height = 224;
  const maxValue = Math.max(200, ...activity.flatMap((item) => chartSeries.map((series) => item[series.key])));
  const xGap = activity.length > 1 ? width / (activity.length - 1) : width;

  return activity
    .map((item, index) => {
      const x = Math.round(index * xGap);
      const y = Math.round(height - (item[key] / maxValue) * height);
      return `${index === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");
}

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (normalizeAuthRole(user?.role) === "TEACHER") {
    redirect("/timetables");
  }

  const dateRange = getLastSevenDayRange();
  const [summaryResult, notificationsResult, activityResult] = await Promise.allSettled([
    getDashboardSummary(),
    getRecentNotifications(5),
    getWeeklyActivity(dateRange),
  ]);

  const summary = summaryResult.status === "fulfilled" ? summaryResult.value : emptySummary;
  const notifications: RecentNotification[] = notificationsResult.status === "fulfilled" ? notificationsResult.value : [];
  const weeklyActivity: WeeklyActivity[] = activityResult.status === "fulfilled" ? activityResult.value : [];
  const errors = [summaryResult, notificationsResult, activityResult].map(getErrorMessage).filter((message): message is string => Boolean(message));
  const yLabels = [200, 150, 100, 50, 0];

  return (
    <DashboardShell>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-normal text-slate-950">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">Tổng quan hệ thống</p>
        </div>
        <button className="inline-flex h-10 w-fit items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm hover:bg-orange-50">
          <Calendar className="size-4" />
          Năm học 2024 - 2025
        </button>
      </div>

      {errors.length > 0 && (
        <div className="mb-5 rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-sm font-medium text-orange-700">
          {errors[0]}
        </div>
      )}

      <section className="mb-5">
        <div className="flex min-h-[112px] items-center justify-between overflow-hidden rounded-lg border border-orange-100 bg-white px-5 shadow-sm sm:px-7">
          <div className="py-5">
            <h2 className="text-lg font-bold tracking-normal">Xin chào, Quản trị viên!</h2>
            <p className="mt-2 text-sm text-slate-500">Chúc bạn một ngày làm việc hiệu quả cùng MyFSchool.</p>
          </div>
          <div className="relative hidden h-28 w-56 shrink-0 sm:block">
            <div className="absolute bottom-0 right-1 h-24 w-24 rounded-full bg-orange-100" />
            <div className="absolute bottom-2 right-32 h-12 w-14 rounded-lg bg-orange-50 p-2">
              <div className="mb-1 h-5 w-2 rounded-sm bg-orange-300" />
              <div className="absolute bottom-2 left-7 h-8 w-2 rounded-sm bg-orange-400" />
              <div className="absolute bottom-2 left-11 h-11 w-2 rounded-sm bg-orange-200" />
            </div>
            <div className="absolute bottom-0 right-16 h-12 w-24 rounded-t-full bg-orange-500" />
            <div className="absolute bottom-11 right-26 size-12 rounded-full bg-slate-950" />
            <div className="absolute bottom-16 right-20 size-7 rounded-full bg-orange-100" />
            <div className="absolute bottom-0 right-18 h-20 w-12 rounded-t-full bg-orange-100" />
            <div className="absolute bottom-0 right-28 h-8 w-28 rounded-t-lg bg-orange-600" />
            <div className="absolute bottom-8 right-31 h-10 w-14 rounded-lg bg-orange-50 shadow-sm" />
          </div>
        </div>
      </section>

      <section className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statMeta.map((stat) => (
          <article key={stat.label} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start gap-4">
              <div className={`grid size-12 place-items-center rounded-lg ring-1 ${toneClass[stat.tone]}`}>
                <stat.icon className="size-6" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-600">{stat.label}</p>
                <p className="mt-1 text-3xl font-bold leading-none text-slate-950">{formatNumber(summary[stat.valueKey])}</p>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_1.25fr]">
        <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold tracking-normal">Thông báo mới nhất</h2>
            <a href="#" className="text-sm font-semibold text-orange-600 hover:text-orange-700">
              Xem tất cả
            </a>
          </div>
          {notifications.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {notifications.map((notification) => {
                const noticeStyle = noticeTypeClass[notification.type] ?? noticeTypeClass.ANNOUNCEMENT;

                return (
                  <div className="flex items-center gap-3 py-3 first:pt-0 last:pb-0" key={notification.id}>
                    <div className={`grid size-9 place-items-center rounded-lg ${noticeStyle.bg} ${noticeStyle.color}`}>
                      <noticeStyle.icon className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">{notification.title}</p>
                      <p className="mt-1 text-xs text-slate-500">{formatShortDate(notification.createdAt)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="rounded-lg bg-slate-50 px-4 py-8 text-center text-sm font-medium text-slate-500">Chưa có thông báo mới.</p>
          )}
        </article>

        <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-base font-bold tracking-normal">Thống kê nhanh</h2>
            <button className="inline-flex h-8 w-fit items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 hover:bg-orange-50">
              7 ngày qua
            </button>
          </div>

          <div className="mb-3 flex flex-wrap justify-center gap-x-7 gap-y-2 text-xs text-slate-600">
            {chartSeries.map((series) => (
              <div className="flex items-center gap-2" key={series.name}>
                <span className="size-2 rounded-full" style={{ backgroundColor: series.color }} />
                {series.name}
              </div>
            ))}
          </div>

          {weeklyActivity.length > 0 ? (
            <div className="grid grid-cols-[34px_1fr] gap-x-3">
              <div className="flex h-56 flex-col justify-between pt-1 text-right text-xs text-slate-500">
                {yLabels.map((label) => (
                  <span key={label}>{label}</span>
                ))}
              </div>
              <div className="min-w-0">
                <svg viewBox="0 0 423 224" className="h-56 w-full overflow-visible" role="img" aria-label="Biểu đồ thống kê nhanh">
                  {[0, 56, 112, 168, 224].map((y) => (
                    <line key={y} x1="0" x2="423" y1={y} y2={y} stroke="#e5e7eb" strokeWidth="1" />
                  ))}
                  {chartSeries.map((series) => (
                    <path
                      d={buildChartPath(weeklyActivity, series.key)}
                      fill="none"
                      key={series.name}
                      stroke={series.color}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="3"
                    />
                  ))}
                </svg>
                <div className="mt-2 grid text-center text-xs text-slate-500" style={{ gridTemplateColumns: `repeat(${weeklyActivity.length}, minmax(0, 1fr))` }}>
                  {weeklyActivity.map((activity) => (
                    <span key={activity.date}>{formatShortDate(activity.date)}</span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="rounded-lg bg-slate-50 px-4 py-20 text-center text-sm font-medium text-slate-500">Chưa có dữ liệu thống kê trong 7 ngày qua.</p>
          )}
        </article>
      </section>
    </DashboardShell>
  );
}
