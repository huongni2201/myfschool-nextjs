"use client";

import { useState } from "react";
import { FileDown } from "lucide-react";

const DEFAULT_TEMPLATE_FILE_NAME = "timetable_import_template.xlsx";

function getFileName(contentDisposition: string | null) {
  if (!contentDisposition) {
    return DEFAULT_TEMPLATE_FILE_NAME;
  }

  const utf8Match = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    return decodeURIComponent(utf8Match[1]);
  }

  const asciiMatch = contentDisposition.match(/filename="?([^"]+)"?/i);
  return asciiMatch?.[1] ?? DEFAULT_TEMPLATE_FILE_NAME;
}

export function DownloadTimetableTemplateButton() {
  const [isDownloading, setIsDownloading] = useState(false);

  async function downloadTemplate() {
    setIsDownloading(true);

    try {
      const response = await fetch("/api/timetables/import-template", {
        method: "GET",
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { message?: string } | null;
        throw new Error(payload?.message ?? "Không thể tải file mẫu");
      }

      const blob = await response.blob();
      const fileUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = getFileName(response.headers.get("content-disposition"));
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(fileUrl);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Không thể tải file mẫu");
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <button
      className="inline-flex h-10 items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-4 text-sm font-semibold text-orange-700 shadow-sm hover:bg-orange-100 disabled:cursor-not-allowed disabled:opacity-60"
      disabled={isDownloading}
      onClick={downloadTemplate}
      type="button"
    >
      <FileDown className="size-4" />
      {isDownloading ? "Đang tải..." : "File mẫu"}
    </button>
  );
}
