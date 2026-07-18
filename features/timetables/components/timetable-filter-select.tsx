"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type TimetableFilterOption = {
  label: string;
  value: string;
};

type TimetableFilterSelectProps = {
  label: string;
  options: TimetableFilterOption[];
  selectedValue?: string;
  queryKey: string;
  currentQuery: Record<string, string | number | undefined>;
  resetQueryKeys?: string[];
};

function buildQuery(params: Record<string, string | number | undefined>) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      searchParams.set(key, String(value));
    }
  });

  const query = searchParams.toString();
  return query ? `/timetables?${query}` : "/timetables";
}

function formatFilterLabel(label: string, value?: string) {
  return value ? `${label}: ${value}` : label;
}

export function TimetableFilterSelect({ label, options, selectedValue, queryKey, currentQuery, resetQueryKeys = [] }: TimetableFilterSelectProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = options.find((option) => option.value === selectedValue);

  useEffect(() => {
    function closeOnOutsideClick(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  function selectOption(value: string) {
    const nextQuery = {
      ...currentQuery,
      [queryKey]: value,
    };

    resetQueryKeys.forEach((resetQueryKey) => {
      nextQuery[resetQueryKey] = undefined;
    });

    setIsOpen(false);
    router.push(buildQuery(nextQuery));
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        aria-expanded={isOpen}
        className={cn(
          "relative flex h-9 w-full items-center rounded-lg border border-slate-200 bg-white py-0 pl-3 pr-9 text-left text-sm text-slate-600 transition hover:border-orange-200 hover:bg-orange-50/50",
          isOpen && "border-orange-200 ring-3 ring-orange-100"
        )}
        onClick={() => setIsOpen((currentValue) => !currentValue)}
        type="button"
      >
        <span className="block min-w-0 flex-1 truncate">{formatFilterLabel(label, selectedOption?.label)}</span>
        <ChevronDown
          className={cn(
            "pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400 transition-transform",
            isOpen && "rotate-180 text-orange-500"
          )}
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 top-11 z-30 max-h-64 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-lg">
          {options.length > 0 ? (
            options.map((option) => (
              <button
                className={cn(
                  "block w-full rounded-md px-3 py-2 text-left text-sm font-medium hover:bg-orange-50",
                  option.value === selectedValue ? "bg-orange-50 text-orange-600" : "text-slate-700"
                )}
                key={option.value}
                onClick={() => selectOption(option.value)}
                type="button"
              >
                {option.label}
              </button>
            ))
          ) : (
            <p className="px-3 py-2 text-sm text-slate-500">Không có dữ liệu</p>
          )}
        </div>
      )}
    </div>
  );
}
