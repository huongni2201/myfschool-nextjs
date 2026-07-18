import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAMES } from "@/constants/auth";
import type { TimetableImportResult } from "@/features/timetables/types";
import type { ApiResponse } from "@/types/api";

const BACKEND_API_URL = process.env.BACKEND_API_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";
const MAX_IMPORT_FILE_SIZE = 10 * 1024 * 1024;

function getBackendImportUrl() {
  return new URL("/api/v1/timetables/import", BACKEND_API_URL).toString();
}

function isSupportedFile(file: File) {
  return file.name.toLowerCase().endsWith(".xlsx");
}

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");
  const academicYearId = formData.get("academicYearId");
  const semesterId = formData.get("semesterId");
  const classId = formData.get("classId");

  if (!(file instanceof File)) {
    return NextResponse.json<ApiResponse<null>>(
      {
        success: false,
        data: null,
        message: "Timetable file is required",
      },
      { status: 400 }
    );
  }

  if (file.size === 0) {
    return NextResponse.json<ApiResponse<null>>(
      {
        success: false,
        data: null,
        message: "Timetable file is required",
      },
      { status: 400 }
    );
  }

  if (!isSupportedFile(file)) {
    return NextResponse.json<ApiResponse<null>>(
      {
        success: false,
        data: null,
        message: "Only .xlsx files are supported",
      },
      { status: 400 }
    );
  }

  if (file.size > MAX_IMPORT_FILE_SIZE) {
    return NextResponse.json<ApiResponse<null>>(
      {
        success: false,
        data: null,
        message: "File must be smaller than 10MB",
      },
      { status: 400 }
    );
  }

  if (typeof academicYearId !== "string" || !academicYearId) {
    return NextResponse.json<ApiResponse<null>>(
      {
        success: false,
        data: null,
        message: "academicYearId must not be null",
      },
      { status: 400 }
    );
  }

  if (typeof semesterId !== "string" || !semesterId) {
    return NextResponse.json<ApiResponse<null>>(
      {
        success: false,
        data: null,
        message: "semesterId must not be null",
      },
      { status: 400 }
    );
  }

  if (typeof classId !== "string" || !classId) {
    return NextResponse.json<ApiResponse<null>>(
      {
        success: false,
        data: null,
        message: "classId must not be null",
      },
      { status: 400 }
    );
  }

  const cookieStore = await cookies();
  const accessToken = cookieStore.get(AUTH_COOKIE_NAMES.accessToken)?.value;
  const backendFormData = new FormData();
  backendFormData.append("file", file);
  backendFormData.append("academicYearId", academicYearId);
  backendFormData.append("semesterId", semesterId);
  backendFormData.append("classId", classId);

  try {
    const backendResponse = await fetch(getBackendImportUrl(), {
      method: "POST",
      headers: {
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: backendFormData,
      cache: "no-store",
    });
    const payload = (await backendResponse.json()) as ApiResponse<TimetableImportResult | null>;

    return NextResponse.json<ApiResponse<TimetableImportResult | null>>(payload, {
      status: backendResponse.status,
    });
  } catch {
    return NextResponse.json<ApiResponse<null>>(
      {
        success: false,
        data: null,
        message: "Không thể kết nối đến máy chủ import",
      },
      { status: 503 }
    );
  }
}
