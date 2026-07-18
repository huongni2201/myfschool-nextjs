"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, FileSpreadsheet, Upload, X } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { importTimetable } from "@/features/timetables/api/import-timetable";
import type { TimetableImportResult } from "@/features/timetables/types";
import { cn } from "@/lib/utils";

const MAX_IMPORT_FILE_SIZE = 10 * 1024 * 1024;

type ImportTimetableDialogProps = {
  academicYearId?: string;
  academicYearName?: string;
  semesterId?: string;
  semesterName?: string;
  classId?: string;
  className?: string;
};

function formatFileSize(size: number) {
  return `${(size / 1024 / 1024).toFixed(2)} MB`;
}

function getResultState(result: TimetableImportResult) {
  if (result.status === "SUCCESS") {
    return {
      border: "border-emerald-100",
      bg: "bg-emerald-50",
      icon: CheckCircle2,
      text: "text-emerald-700",
      title: "Import thành công",
    };
  }

  if (result.status === "PARTIAL_SUCCESS") {
    return {
      border: "border-orange-100",
      bg: "bg-orange-50",
      icon: AlertCircle,
      text: "text-orange-700",
      title: "Import hoàn tất với lỗi cần xử lý",
    };
  }

  return {
    border: "border-red-100",
    bg: "bg-red-50",
    icon: AlertCircle,
    text: "text-red-700",
    title: "Import thất bại do lỗi dữ liệu",
  };
}

export function ImportTimetableDialog({
  academicYearId,
  academicYearName,
  semesterId,
  semesterName,
  classId,
  className,
}: ImportTimetableDialogProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [result, setResult] = useState<TimetableImportResult | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const canImport = Boolean(academicYearId && semesterId && classId);

  const { getInputProps, getRootProps, isDragActive } = useDropzone({
    accept: {
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
    },
    maxFiles: 1,
    maxSize: MAX_IMPORT_FILE_SIZE,
    multiple: false,
    onDropAccepted: ([file]) => {
      setSelectedFile(file);
      setResult(null);
      setError("");
    },
    onDropRejected: (rejections) => {
      const rejection = rejections[0];
      const code = rejection?.errors[0]?.code;
      setSelectedFile(null);
      setResult(null);
      setError(code === "file-too-large" ? "File phải nhỏ hơn 10MB." : "Chỉ hỗ trợ file .xlsx.");
    },
  });

  function closeDialog() {
    if (isUploading) {
      return;
    }

    setIsOpen(false);
    setSelectedFile(null);
    setError("");
    setResult(null);
  }

  async function submitImport() {
    if (!canImport || !academicYearId || !semesterId || !classId) {
      setError("Vui lòng chọn đủ năm học, học kỳ và lớp trước khi import.");
      return;
    }

    if (!selectedFile) {
      setError("Vui lòng chọn file .xlsx để import.");
      return;
    }

    setIsUploading(true);
    setError("");

    try {
      const importResult = await importTimetable({
        academicYearId,
        semesterId,
        classId,
        file: selectedFile,
      });
      setResult(importResult);
      router.refresh();
    } catch (importError) {
      setResult(null);
      setError(importError instanceof Error ? importError.message : "Import thời khóa biểu thất bại.");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <>
      <button
        className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={!canImport}
        onClick={() => setIsOpen(true)}
        title={canImport ? "Import file thời khóa biểu" : "Chọn đủ năm học, học kỳ và lớp trước"}
        type="button"
      >
        <Upload className="size-4" />
        Import file
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 px-4 py-6" role="presentation">
          <section
            aria-labelledby="import-timetable-title"
            aria-modal="true"
            className="w-full max-w-xl rounded-lg bg-white shadow-xl"
            role="dialog"
          >
            <div className="flex items-start justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-950" id="import-timetable-title">
                  Import thời khóa biểu
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {academicYearName ?? "Năm học"} · {semesterName ?? "Học kỳ"} · {className ?? "Lớp"}
                </p>
              </div>
              <button
                aria-label="Đóng"
                className="grid size-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
                onClick={closeDialog}
                type="button"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="p-5">
              <div
                {...getRootProps({
                  className: cn(
                    "grid min-h-40 cursor-pointer place-items-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-5 py-6 text-center transition",
                    isDragActive && "border-orange-300 bg-orange-50"
                  ),
                })}
              >
                <input {...getInputProps()} />
                <div>
                  <div className="mx-auto grid size-12 place-items-center rounded-lg bg-orange-50 text-orange-600">
                    <FileSpreadsheet className="size-6" />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-slate-800">
                    {isDragActive ? "Thả file vào đây" : "Kéo thả file .xlsx hoặc bấm để chọn file"}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Dung lượng tối đa 10MB. Backend sẽ xử lý và validate dữ liệu Excel.</p>
                  <p className="mt-2 text-xs font-medium text-slate-500">
                    Cột yêu cầu: dayOfWeek, period, startTime, endTime, subjectCode, subjectName, teacherName, room.
                  </p>
                </div>
              </div>

              {selectedFile && (
                <div className="mt-4 flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">{selectedFile.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{formatFileSize(selectedFile.size)}</p>
                  </div>
                  <button
                    className="grid size-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
                    onClick={() => setSelectedFile(null)}
                    type="button"
                    aria-label="Bỏ file đã chọn"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              )}

              {error && (
                <div className="mt-4 flex gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  {error}
                </div>
              )}

              {result && (() => {
                const resultState = getResultState(result);
                const ResultIcon = resultState.icon;

                return (
                <div className={`mt-4 rounded-lg border p-4 ${resultState.border} ${resultState.bg}`}>
                  <div className={`flex items-center gap-2 text-sm font-bold ${resultState.text}`}>
                    <ResultIcon className="size-4" />
                    {resultState.title}
                  </div>
                  <div className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-3">
                    <span>Tổng: {result.totalRows}</span>
                    <span>Thành công: {result.successRows}</span>
                    <span>Lỗi: {result.failedRows}</span>
                  </div>
                  {result.errors.length > 0 && (
                    <div className="mt-3 max-h-32 overflow-y-auto rounded-lg bg-white p-2">
                      {result.errors.slice(0, 8).map((importError) => (
                        <p className="text-xs text-red-600" key={`${importError.rowNumber}-${importError.column}-${importError.message}`}>
                          Dòng {importError.rowNumber}, {importError.column}: {importError.message}
                        </p>
                      ))}
                      {result.errors.length > 8 && <p className="mt-1 text-xs font-medium text-slate-500">Còn {result.errors.length - 8} lỗi khác.</p>}
                    </div>
                  )}
                </div>
                );
              })()}
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 p-5">
              <button
                className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                onClick={closeDialog}
                type="button"
              >
                Đóng
              </button>
              <button
                className="h-9 rounded-lg bg-orange-500 px-4 text-sm font-semibold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={isUploading || !selectedFile}
                onClick={submitImport}
                type="button"
              >
                {isUploading ? "Đang import..." : "Import"}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
