"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ClipboardCheck,
  GraduationCap,
  Home as HomeIcon,
  LineChart,
  LogOut,
  Menu,
  School,
  Settings,
  User,
  Users,
} from "lucide-react";
import { logout as requestLogout } from "@/features/auth/api/logout";
import { normalizeAuthRole } from "@/lib/auth-shared";
import type { CurrentUser } from "@/lib/auth-shared";

type NavItem = {
  label: string;
  href: string;
  icon: typeof HomeIcon;
  roles: string[];
};

type DashboardShellClientProps = {
  children: React.ReactNode;
  defaultPath: string;
  user: CurrentUser | null;
};

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: HomeIcon, roles: ["ADMIN"] },
  { label: "Thời khóa biểu", href: "/timetables", icon: CalendarDays, roles: ["ADMIN", "TEACHER"] },
  { label: "Điểm số", href: "/grades", icon: ClipboardCheck, roles: ["ADMIN", "TEACHER"] },
  { label: "Học sinh", href: "/students", icon: Users, roles: ["ADMIN"] },
  { label: "Giáo viên", href: "/teachers", icon: User, roles: ["ADMIN"] },
  { label: "Lớp học", href: "/classes", icon: School, roles: ["ADMIN", "TEACHER"] },
  { label: "Môn học", href: "/subjects", icon: BookOpen, roles: ["ADMIN"] },
  { label: "Thông báo", href: "#", icon: Bell, roles: ["ADMIN", "TEACHER"] },
  { label: "Báo cáo", href: "#", icon: LineChart, roles: ["ADMIN"] },
  { label: "Cài đặt", href: "#", icon: Settings, roles: ["ADMIN"] },
];

function getRoleLabel(role?: string) {
  if (normalizeAuthRole(role) === "TEACHER") {
    return "Giáo viên";
  }

  return "Quản trị viên";
}

export function DashboardShellClient({ children, defaultPath, user }: DashboardShellClientProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const role = normalizeAuthRole(user?.role) || "ADMIN";
  const visibleNavItems = navItems.filter((navItem) => navItem.roles.includes(role));
  const displayName = user?.fullName ?? "admin";
  const roleLabel = getRoleLabel(role);

  async function logout() {
    setIsLoggingOut(true);
    await requestLogout().catch(() => undefined);
    router.replace("/login");
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-[#fff9f4] text-slate-900">
      <div className="flex min-h-screen">
        <aside className="hidden w-[218px] shrink-0 flex-col bg-orange-500 text-white shadow-xl shadow-orange-200/60 lg:flex">
          <Link href={defaultPath} className="flex h-16 items-center gap-2 px-7 text-lg font-bold">
            <GraduationCap className="size-7" />
            MyFSchool
          </Link>

          <nav className="flex flex-1 flex-col gap-1 px-2.5 py-3">
            {visibleNavItems.map((navItem) => {
              const active = navItem.href !== "#" && pathname === navItem.href;

              return (
                <Link
                  href={navItem.href}
                  key={navItem.label}
                  className={
                    active
                      ? "flex h-11 items-center gap-3 rounded-lg bg-white px-5 text-sm font-semibold text-orange-600 shadow-sm"
                      : "flex h-11 items-center gap-3 rounded-lg px-5 text-sm font-semibold text-white transition hover:bg-white/12"
                  }
                >
                  <navItem.icon className="size-4" />
                  {navItem.label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-white/15 p-5">
            <div className="mb-3 flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-lg bg-white/95 text-orange-600">
                <User className="size-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold leading-5">{displayName}</p>
                <p className="truncate text-xs text-white/80">{roleLabel}</p>
              </div>
            </div>
            <button
              className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-white/12 text-sm font-semibold text-white transition hover:bg-white/20"
              disabled={isLoggingOut}
              onClick={logout}
              type="button"
            >
              <LogOut className="size-4" />
              Đăng xuất
            </button>
          </div>
        </aside>

        <section className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-16 items-center justify-between border-b border-orange-100 bg-white px-4 shadow-sm shadow-orange-100/50 sm:px-7">
            <button className="grid size-9 place-items-center rounded-lg text-slate-700 hover:bg-orange-50" aria-label="Mở menu">
              <Menu className="size-5" />
            </button>

            <div className="flex items-center gap-3 sm:gap-4">
              <button className="relative grid size-9 place-items-center rounded-lg text-slate-700 hover:bg-orange-50" aria-label="Thông báo">
                <Bell className="size-5" />
                <span className="absolute right-1.5 top-1 grid size-5 place-items-center rounded-full bg-orange-500 text-[10px] font-bold text-white">
                  3
                </span>
              </button>
              <div className="flex items-center gap-3">
                <div className="grid size-9 place-items-center rounded-lg bg-orange-50 text-orange-600">
                  <User className="size-4" />
                </div>
                <div className="hidden text-sm sm:block">
                  <p className="max-w-36 truncate font-semibold leading-4">{displayName}</p>
                  <p className="text-xs text-slate-500">{roleLabel}</p>
                </div>
                <ChevronDown className="hidden size-4 text-slate-500 sm:block" />
              </div>
              <button
                className="grid size-9 place-items-center rounded-lg text-slate-700 hover:bg-orange-50"
                disabled={isLoggingOut}
                onClick={logout}
                type="button"
                aria-label="Đăng xuất"
                title="Đăng xuất"
              >
                <LogOut className="size-5" />
              </button>
            </div>
          </header>

          <div className="flex-1 p-4 sm:p-6 lg:p-7">{children}</div>
        </section>
      </div>
    </main>
  );
}
