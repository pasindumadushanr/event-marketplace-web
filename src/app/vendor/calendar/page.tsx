"use client";

import { useState, useEffect, useRef } from "react";
import type { FormEvent } from "react";
import api from "@/lib/api";
import { toast } from "sonner";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  isSameMonth,
  isSameDay,
  addDays,
  parseISO,
} from "date-fns";
import {
  ChevronLeft,
  ChevronRight,
  CalendarRange,
  RefreshCw,
  Ban,
  Lock,
  Unlock,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { blockDateRange, sriLankaDateKey } from "./date-range";

type CalendarBooking = {
  id: string;
  date: string;
  status: "CONFIRMED" | "COMPLETED";
  package?: { name: string } | null;
  customer: { firstName: string; lastName: string };
};

export default function VendorCalendarPage() {
  const [currentDate, setCurrentDate] = useState(() => parseISO(sriLankaDateKey()));
  const [bookings, setBookings] = useState<CalendarBooking[]>([]);
  const [blockedDates, setBlockedDates] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const saving = useRef(false);
  const [showRange, setShowRange] = useState(false);
  const [rangeStart, setRangeStart] = useState("");
  const [rangeEnd, setRangeEnd] = useState("");
  const todayKey = sriLankaDateKey();
  const range = blockDateRange(rangeStart, rangeEnd, todayKey);

  const [loadAttempt, setLoadAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    void Promise.all([
      api.get("/bookings/vendor", options),
      api.get("/vendor/business", options),
    ]).then(([bookingsRes, businessRes]) => {
      if (controller.signal.aborted) return;
      if (!businessRes.data) throw new Error("Business profile missing");
      const validBookings = ((bookingsRes.data || []) as CalendarBooking[]).filter(
        (b) => b.status === "CONFIRMED" || b.status === "COMPLETED",
      );
      setBookings(validBookings);
      const existing = businessRes.data.profileSettings?.blockedDates;
      setBlockedDates(Array.isArray(existing) ? existing : []);
    }).catch(() => {
      if (controller.signal.aborted) return;
      setLoadError(true);
      toast.error("Failed to load calendar data");
    }).finally(() => {
      if (!controller.signal.aborted) setIsLoading(false);
    });
    return () => controller.abort();
  }, [loadAttempt]);

  const saveBlockedDates = async (nextBlockedDates: string[], success: string) => {
    if (saving.current || loadError) return false;
    saving.current = true;
    setIsSaving(true);
    try {
      await api.patch("/vendor/business", {
        profileSettings: {
          blockedDates: nextBlockedDates,
        },
      });
      setBlockedDates(nextBlockedDates);
      toast.success(success);
      return true;
    } catch {
      toast.error("Could not save availability. Please try again.");
      return false;
    } finally {
      saving.current = false;
      setIsSaving(false);
    }
  };

  const toggleBlockDate = (dateStr: string) => {
    if (dateStr < sriLankaDateKey()) return;
    const isCurrentlyBlocked = blockedDates.includes(dateStr);
    const nextBlockedDates = isCurrentlyBlocked
      ? blockedDates.filter((d) => d !== dateStr)
      : [...new Set([...blockedDates, dateStr])].sort();
    return saveBlockedDates(nextBlockedDates, isCurrentlyBlocked ? `Date unblocked: ${dateStr}` : `Date marked unavailable: ${dateStr}`);
  };

  const saveRange = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving.current) return;
    const selection = blockDateRange(rangeStart, rangeEnd, sriLankaDateKey());
    if (!selection.dates.length) return;
    const next = [...new Set([...blockedDates, ...selection.dates])].sort();
    const added = selection.dates.filter((date) => !blockedDates.includes(date)).length;
    if (added === 0) toast.info("Those dates are already unavailable.");
    else if (!(await saveBlockedDates(next, `${added} ${added === 1 ? "date" : "dates"} marked unavailable.`))) return;
    setCurrentDate(parseISO(rangeStart));
    setShowRange(false);
  };

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const today = () => setCurrentDate(parseISO(sriLankaDateKey()));

  const renderDays = () => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return (
      <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 rounded-t-xl">
        {days.map((day, i) => (
          <div
            key={i}
            className="py-3 text-center text-[10px] sm:text-sm font-semibold text-slate-500 uppercase sm:tracking-wider"
          >
            {day}
          </div>
        ))}
      </div>
    );
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const rows = [];
    let days = [];
    let day = startDate;
    let formattedDate = "";

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        formattedDate = format(day, "d");
        const cloneDay = day;
        const dateStr = format(day, "yyyy-MM-dd");
        const isBlocked = blockedDates.includes(dateStr);
        const isPast = dateStr < todayKey;

        // Find bookings for this day
        const dayBookings = bookings.filter((b) =>
          isSameDay(parseISO(b.date), cloneDay),
        );

        days.push(
          <div
            key={day.toString()}
            className={`min-w-0 min-h-[92px] sm:min-h-[130px] p-0.5 sm:p-2 border-r border-b border-slate-100 relative flex flex-col justify-between
              ${!isSameMonth(day, monthStart) ? "bg-slate-50/50 text-slate-400" : isBlocked ? "bg-rose-50/40 text-slate-900" : "bg-white text-slate-900"}
              ${dateStr === todayKey ? "ring-2 ring-blue-500/30" : ""}
            `}
          >
            <div>
              <div className="flex justify-between items-start">
                <span
                  className={`text-sm font-semibold w-7 h-7 flex items-center justify-center rounded-full
                  ${dateStr === todayKey ? "bg-primary text-white font-bold" : isBlocked ? "text-rose-600 font-bold" : ""}
                `}
                >
                  {formattedDate}
                </span>

                <div className="flex items-center gap-1">
                  {dayBookings.length > 0 && (
                    <span className="hidden sm:inline text-[11px] font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded-full">
                      {dayBookings.length}{" "}
                      {dayBookings.length === 1 ? "event" : "events"}
                    </span>
                  )}
                </div>
              </div>

              {/* Blocked Badge */}
              {isBlocked && (
                <div title="Unavailable" className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-rose-100/90 border border-rose-200 px-1 lg:px-2 py-0.5 rounded-md">
                  <Ban aria-hidden="true" className="w-3 h-3 text-rose-600" />
                  <span className="sr-only lg:not-sr-only">Unavailable</span>
                </div>
              )}

              {/* Bookings List */}
              <div className="mt-1.5 space-y-1">
                {dayBookings.map((b) => (
                  <div
                    key={b.id}
                    className={`text-xs px-2 py-1 rounded-md truncate font-medium border
                      ${b.status === "COMPLETED" ? "bg-blue-50 text-blue-700 border-blue-200" : "bg-emerald-50 text-emerald-700 border-emerald-200"}
                    `}
                    title={`${b.package?.name || "Booking"} - ${b.customer.firstName} ${b.customer.lastName}`}
                  >
                    {format(parseISO(b.date), "h:mm a")} -{" "}
                    {b.package?.name || "Booking"}
                  </div>
                ))}
              </div>
            </div>

            {/* Blackout Toggle Action (Vendor Control) */}
            {isSameMonth(day, monthStart) && !isPast && (
              <div className="mt-2 pt-1 border-t border-slate-100/70 flex justify-end">
                <button
                  type="button"
                  onClick={() => toggleBlockDate(dateStr)}
                  disabled={isSaving}
                  aria-label={`${isBlocked ? "Unblock" : "Block"} ${dateStr}`}
                  title={isBlocked ? "Unblock date" : "Block date"}
                  className={`min-h-10 w-full lg:min-h-8 lg:w-auto max-w-full text-[11px] font-medium px-1 rounded flex items-center justify-center gap-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 disabled:opacity-50
                    ${
                      isBlocked
                        ? "text-rose-700 bg-rose-50 hover:bg-rose-100"
                        : "text-slate-700 bg-slate-50 hover:bg-slate-100"
                    }
                  `}
                >
                  {isBlocked ? (
                    <>
                      <Unlock aria-hidden="true" className="size-4 shrink-0 lg:size-3" /> <span className="hidden lg:inline">Unblock</span>
                    </>
                  ) : (
                    <>
                      <Lock aria-hidden="true" className="size-4 shrink-0 lg:size-3" /> <span className="hidden lg:inline">Block Date</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>,
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div className="grid grid-cols-7" key={day.toString()}>
          {days}
        </div>,
      );
      days = [];
    }
    return <div className="border-l border-t border-slate-100">{rows}</div>;
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-24">
        <RefreshCw className="h-8 w-8 text-primary animate-spin" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        <p role="alert">Couldn’t load your calendar. No dates were changed.</p>
        <Button onClick={() => {
          setLoadError(false);
          setIsLoading(true);
          setLoadAttempt((attempt) => attempt + 1);
        }}>Retry</Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Availability
          </h2>
          <p className="text-muted-foreground mt-1 text-slate-500">
            View confirmed bookings and mark dates when you’re unavailable.
          </p>
        </div>
        <Button
          type="button"
          className="w-full sm:w-auto shrink-0 cursor-pointer"
          aria-expanded={showRange}
          aria-controls={showRange ? "block-dates-form" : undefined}
          disabled={isSaving}
          onClick={() => {
            setRangeStart("");
            setRangeEnd("");
            setShowRange(!showRange);
          }}
        >
          <CalendarRange aria-hidden="true" className="size-4" /> Block dates
        </Button>
      </div>

      {showRange && (
        <form id="block-dates-form" aria-labelledby="block-dates-title" aria-busy={isSaving} onSubmit={saveRange} className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div>
            <h3 id="block-dates-title" className="font-semibold text-slate-900">Block a date range</h3>
            <p id="block-dates-help" className="mt-1 text-sm text-slate-600">Both dates are included. Existing bookings won’t be changed.</p>
          </div>
          <div className="grid gap-3 sm:max-w-lg sm:grid-cols-2">
            <div className="min-w-0 space-y-1">
              <label htmlFor="block-from" className="text-sm font-medium">First day off</label>
              <input id="block-from" type="date" required min={todayKey} value={rangeStart} onChange={(event) => setRangeStart(event.target.value)} disabled={isSaving} aria-describedby="block-dates-help" className="block h-10 w-full min-w-0 rounded-md border border-slate-300 bg-white px-2 text-sm" />
            </div>
            <div className="min-w-0 space-y-1">
              <label htmlFor="block-until" className="text-sm font-medium">Last day off</label>
              <input id="block-until" type="date" required min={rangeStart > todayKey ? rangeStart : todayKey} value={rangeEnd} onChange={(event) => setRangeEnd(event.target.value)} disabled={isSaving} aria-describedby="block-dates-help" className="block h-10 w-full min-w-0 rounded-md border border-slate-300 bg-white px-2 text-sm" />
            </div>
          </div>
          {rangeStart && rangeEnd && (
            <p aria-live="polite" className={`text-sm ${range.error ? "text-rose-700" : "text-slate-600"}`}>
              {range.error ?? `${range.dates.length} ${range.dates.length === 1 ? "day" : "days"} selected`}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={isSaving || !range.dates.length}>{isSaving ? "Saving…" : "Save blocked dates"}</Button>
            <Button type="button" variant="outline" onClick={() => setShowRange(false)} disabled={isSaving}>Cancel</Button>
          </div>
        </form>
      )}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex w-fit max-w-full items-center gap-2 sm:gap-4 bg-white p-2 rounded-xl shadow-sm border border-slate-200">
          <Button
            variant="outline"
            size="sm"
            onClick={today}
            className="cursor-pointer"
          >
            Today
          </Button>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={prevMonth}
              aria-label="Previous month"
              className="h-8 w-8 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="w-24 sm:w-32 text-center text-sm sm:text-base font-bold text-slate-900">
              {format(currentDate, "MMMM yyyy")}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={nextMonth}
              aria-label="Next month"
              className="h-8 w-8 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3.5 h-3.5 rounded bg-emerald-100 border border-emerald-300" />
            <span className="text-slate-600 font-medium">
              Confirmed Event ({bookings.length})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3.5 h-3.5 rounded bg-rose-100 border border-rose-300" />
            <span className="text-slate-600 font-medium">
              Unavailable ({blockedDates.length})
            </span>
          </div>
        </div>
      </div>

      <div className="text-sm text-slate-500 flex items-start gap-1.5">
        <AlertCircle aria-hidden="true" className="w-4 h-4 text-slate-400 shrink-0" />
        <span>Use the lock on a day to block or unblock it. Customers can’t book blocked dates.</span>
      </div>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {renderDays()}
        {renderCells()}
      </div>
    </div>
  );
}
