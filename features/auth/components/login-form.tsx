"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, GraduationCap } from "lucide-react";
import { useForm } from "react-hook-form";
import { login } from "@/features/auth/api/login";
import { loginSchema, type LoginFormValues } from "@/features/auth/schemas/login-schema";
import { getDefaultAuthenticatedPath } from "@/lib/auth-shared";

export function LoginForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  async function submitLogin(values: LoginFormValues) {
    setServerError("");

    try {
      const user = await login(values);
      router.replace(getDefaultAuthenticatedPath(user.role));
      router.refresh();
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "Đăng nhập thất bại");
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#fff4e8] text-slate-900">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_68%_38%,rgba(255,255,255,0.88)_0,rgba(255,255,255,0.88)_29%,transparent_30%),radial-gradient(circle_at_13%_22%,rgba(255,255,255,0.55)_0,rgba(255,255,255,0.55)_15%,transparent_16%)]" />
      <div className="absolute -left-14 -top-16 h-48 w-96 rounded-full bg-orange-100/70 blur-sm" />
      <div className="absolute -bottom-20 left-0 right-0 h-44 rounded-[50%_50%_0_0] bg-orange-200/70" />
      <div className="absolute bottom-0 left-0 right-0 h-20 bg-orange-100/60" />

      <div className="relative mx-auto grid min-h-screen max-w-6xl items-center gap-8 px-5 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
        <section className="relative hidden min-h-[520px] lg:block">
          <div className="pt-12">
            <h1 className="text-5xl font-extrabold tracking-normal text-orange-600">MyFSchool</h1>
            <p className="mt-5 text-xl font-bold text-slate-900">Hệ thống quản lý nhà trường</p>
            <p className="mt-3 text-lg text-slate-600">Kết nối - Quản lý - Phát triển</p>
          </div>

          <div className="absolute bottom-14 left-0 h-56 w-[430px]">
            <div className="absolute bottom-0 left-4 h-28 w-[360px] rounded-t-lg border border-orange-200 bg-orange-100 shadow-lg shadow-orange-200/70">
              <div className="absolute -top-20 left-28 h-36 w-36 rotate-45 border-l-[18px] border-t-[18px] border-orange-600 bg-orange-100" />
              <div className="absolute -top-36 left-[185px] h-12 w-1 bg-orange-500" />
              <div className="absolute top-[-148px] left-[186px] h-8 w-10 rounded-r-full bg-orange-500" />
              <div className="absolute -top-12 left-[156px] grid size-14 place-items-center rounded-full border-4 border-orange-500 bg-white text-orange-500">
                <span className="text-2xl">⌚</span>
              </div>
              <div className="absolute bottom-0 left-[150px] h-20 w-72 rounded-t-lg bg-orange-600" />
              <div className="absolute bottom-0 left-[165px] h-16 w-12 rounded-t-sm bg-orange-700" />
              <div className="absolute bottom-0 left-[220px] h-16 w-12 rounded-t-sm bg-orange-700" />
              {[44, 84, 286, 326].map((left) => (
                <div className="absolute top-9 h-10 w-8 rounded-sm border-4 border-white bg-slate-500" key={left} style={{ left }} />
              ))}
              {[28, 76, 286, 334].map((left) => (
                <div className="absolute bottom-8 h-9 w-8 rounded-sm border-4 border-white bg-slate-500" key={left} style={{ left }} />
              ))}
            </div>
            <div className="absolute bottom-0 left-0 h-20 w-8 rounded-t-full bg-orange-500" />
            <div className="absolute bottom-0 left-[380px] h-20 w-8 rounded-t-full bg-orange-500" />
            <div className="absolute bottom-0 left-[410px] h-28 w-8 rounded-t-full bg-orange-400" />
          </div>
        </section>

        <section className="mx-auto w-full max-w-[430px]">
          <div className="mb-8 flex items-center gap-2 text-2xl font-extrabold text-orange-600 lg:hidden">
            <GraduationCap className="size-8" />
            MyFSchool
          </div>

          <form className="rounded-lg border border-orange-100 bg-white/90 p-8 shadow-xl shadow-orange-200/40 backdrop-blur" onSubmit={handleSubmit(submitLogin)}>
            <h2 className="text-2xl font-bold tracking-normal text-slate-950">Đăng nhập hệ thống</h2>

            <label className="mt-8 block text-sm font-semibold text-slate-700">
              Tên đăng nhập
              <input
                className="mt-2 h-11 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-orange-300 focus:ring-3 focus:ring-orange-100"
                placeholder="Nhập tên đăng nhập hoặc số điện thoại"
                {...register("username")}
              />
              {errors.username && <span className="mt-1 block text-xs font-medium text-red-600">{errors.username.message}</span>}
            </label>

            <label className="mt-5 block text-sm font-semibold text-slate-700">
              Mật khẩu
              <span className="relative mt-2 block">
                <input
                  className="h-11 w-full rounded-lg border border-slate-200 bg-white px-4 pr-11 text-sm outline-none transition placeholder:text-slate-400 focus:border-orange-300 focus:ring-3 focus:ring-orange-100"
                  placeholder="Nhập mật khẩu"
                  type="password"
                  {...register("password")}
                />
                <Eye className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              </span>
              {errors.password && <span className="mt-1 block text-xs font-medium text-red-600">{errors.password.message}</span>}
            </label>

            <div className="mt-6 flex items-center justify-between gap-3 text-sm">
              <label className="flex items-center gap-2 text-slate-600">
                <input className="size-4 rounded border-slate-300 accent-orange-500" type="checkbox" />
                Ghi nhớ đăng nhập
              </label>
              <a className="font-medium text-orange-600 hover:text-orange-700" href="#">
                Quên mật khẩu?
              </a>
            </div>

            {serverError && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600">{serverError}</p>}

            <button
              className="mt-6 h-11 w-full rounded-lg bg-orange-500 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-70"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? "Đang đăng nhập..." : "Đăng nhập"}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500">© 2026 MyFSchool. All rights reserved.</p>
        </section>
      </div>
    </main>
  );
}
