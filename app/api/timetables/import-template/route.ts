import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAMES } from "@/constants/auth";
import type { ApiResponse } from "@/types/api";

const BACKEND_API_URL = process.env.BACKEND_API_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";
const TEMPLATE_CONTENT_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const TEMPLATE_FILE_NAME = "timetable_import_template.xlsx";

function getBackendTemplateUrl() {
  return new URL("/api/v1/timetables/import-template", BACKEND_API_URL).toString();
}

export async function GET() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(AUTH_COOKIE_NAMES.accessToken)?.value;

  try {
    const backendResponse = await fetch(getBackendTemplateUrl(), {
      method: "GET",
      headers: {
        Accept: TEMPLATE_CONTENT_TYPE,
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      cache: "no-store",
    });

    if (!backendResponse.ok) {
      const payload = (await backendResponse.json().catch(() => null)) as ApiResponse<null> | null;

      return NextResponse.json<ApiResponse<null>>(
        {
          success: false,
          data: null,
          message: payload?.message ?? "Không thể tải file mẫu",
        },
        { status: backendResponse.status }
      );
    }

    const fileBuffer = await backendResponse.arrayBuffer();

    return new Response(fileBuffer, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "Content-Disposition": backendResponse.headers.get("content-disposition") ?? `attachment; filename="${TEMPLATE_FILE_NAME}"`,
        "Content-Type": backendResponse.headers.get("content-type") ?? TEMPLATE_CONTENT_TYPE,
      },
    });
  } catch {
    return NextResponse.json<ApiResponse<null>>(
      {
        success: false,
        data: null,
        message: "Không thể kết nối đến máy chủ tải file mẫu",
      },
      { status: 503 }
    );
  }
}
