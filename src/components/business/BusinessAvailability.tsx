"use client";

import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, type ReactNode } from "react";

export function BusinessAvailability({
  blockedDates = [],
  action,
}: {
  blockedDates?: string[];
  action?: ReactNode;
}) {
  // Calendar structure for visualization
  const days = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  const today = new Date();
  const [shown, setShown] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const year = shown.getFullYear();
  const month = shown.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 = Sun
  const dates = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Extract day numbers from blockedDates matching current year & month
  const currentMonthStr = `${year}-${String(month + 1).padStart(2, "0")}`;
  const safeDates = Array.isArray(blockedDates) ? blockedDates : [];
  const blockedDaysInMonth = safeDates
    .filter((d) => typeof d === "string" && d.startsWith(currentMonthStr))
    .map((d) => parseInt(d.split("-")[2], 10))
    .filter((n) => !isNaN(n));

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <CalendarDays className="h-5 w-5 text-primary" /> Availability
        </h3>
        {action}
      </div>

      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          disabled={year === today.getFullYear() && month === today.getMonth()}
          onClick={() => setShown(new Date(year, month - 1, 1))}
          className="p-2 disabled:opacity-30"
        >
          <ChevronLeft size={18} />
        </button>
        <span className="font-semibold text-slate-700">
          {shown.toLocaleString("default", { month: "long", year: "numeric" })}
        </span>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => setShown(new Date(year, month + 1, 1))}
          className="p-2"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center mb-4">
        {days.map((day) => (
          <div key={day} className="text-xs font-bold text-slate-400 py-1">
            {day}
          </div>
        ))}

        {/* Empty slots for start of month offset */}
        {Array.from({ length: firstDayOfWeek }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {dates.map((date) => {
          const dateKey = `${currentMonthStr}-${String(date).padStart(2, "0")}`;
          const isBlocked = blockedDaysInMonth.includes(date);
          const isPast =
            new Date(year, month, date) <
            new Date(today.getFullYear(), today.getMonth(), today.getDate());
          const status = isPast ? "Past date" : isBlocked ? "Unavailable" : "Not marked unavailable";
          return (
            <time
              key={date}
              dateTime={dateKey}
              title={status}
              className={`
                h-8 w-full max-w-8 mx-auto rounded-lg flex items-center justify-center text-sm font-medium
                ${
                  isPast
                    ? "text-slate-500"
                    : isBlocked
                      ? "bg-rose-100 text-rose-900 font-semibold line-through"
                      : "bg-emerald-100 text-emerald-900 font-semibold"
                }
              `}
            >
              <span>{date}<span className="sr-only"> — {status}</span></span>
            </time>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-medium">
        <span className="rounded-md bg-emerald-100 px-2 py-1 text-emerald-900">Not blocked</span>
        <span className="rounded-md bg-rose-100 px-2 py-1 text-rose-900">Unavailable</span>
        <span className="text-slate-600">Past dates</span>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-slate-600">
        A green date isn’t a confirmed booking slot. Contact the vendor to confirm your date.
      </p>
    </div>
  );
}
