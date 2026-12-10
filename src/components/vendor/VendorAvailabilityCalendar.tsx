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
  addDays,
  parseISO,
} from "date-fns";
import {
  ChevronLeft,
  ChevronRight,
  CalendarRange,
  RefreshCw,
  Ban,
  CircleCheck,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { blockDateRange, sriLankaDateKey } from "@/app/vendor/calendar/date-range";

type CalendarBooking = {
  id: string;
  date: string;
  status: "CONFIRMED" | "COMPLETED";
  package?: { name: string } | null;
  customer: { firstName: string; lastName: string };
};

type DateMark = "unavailable" | "booked" | "clear";
type AvailabilityUpdate = { blockedDates: string[]; manuallyBookedDates?: string[] };

const marks = [
  { value: "unavailable", label: "Unavailable", detail: "You’re away or not taking bookings.", color: "bg-rose-600" },
  { value: "booked", label: "Booked", detail: "You already have a booking outside Nakathata.", color: "bg-emerald-600" },
  { value: "clear", label: "Clear mark", detail: "Remove the status you set for this date.", color: "border border-slate-400" },
] as const;

export function VendorAvailabilityCalendar({
  embedded = false, onSaved, onSavingChange,
}: {
  embedded?: boolean;
  onSaved?: (update: AvailabilityUpdate) => void;
  onSavingChange?: (saving: boolean) => void;
}) {
  const [currentDate, setCurrentDate] = useState(() => parseISO(sriLankaDateKey()));
  const [bookings, setBookings] = useState<CalendarBooking[]>([]);
  const [blockedDates, setBlockedDates] = useState<string[]>([]);
  const [manuallyBookedDates, setManuallyBookedDates] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [draftMark, setDraftMark] = useState<DateMark>("clear");
  const dateTrigger = useRef<HTMLButtonElement>(null);
  const dateHeading = useRef<HTMLHeadingElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const saving = useRef(false);
  const [showRange, setShowRange] = useState(false);
  const [rangeStart, setRangeStart] = useState("");
  const [rangeEnd, setRangeEnd] = useState("");
  const todayKey = sriLankaDateKey();
  const range = blockDateRange(rangeStart, rangeEnd, todayKey);
  const bookingsByDate = new Map<string, CalendarBooking[]>();
  for (const booking of bookings) {
    // Booking dates are stored at UTC midnight as calendar dates, not times.
    const date = booking.date.slice(0, 10);
    const events = bookingsByDate.get(date) ?? [];
    events.push(booking);
    bookingsByDate.set(date, events);
  }
  const blocked = new Set(blockedDates);
  const manuallyBooked = new Set(manuallyBookedDates);
  const isBooked = (date: string) => bookingsByDate.has(date) || manuallyBooked.has(date);
  const savedMark = (date: string): DateMark => manuallyBooked.has(date) ? "booked" : blocked.has(date) ? "unavailable" : "clear";
  const selectedBookings = selectedDate ? bookingsByDate.get(selectedDate) ?? [] : [];
  const skippedRangeDays = range.dates.filter(isBooked).length;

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
      const settings = businessRes.data.profileSettings;
      setBlockedDates(Array.isArray(settings?.blockedDates) ? settings.blockedDates : []);
      setManuallyBookedDates(Array.isArray(settings?.manuallyBookedDates) ? settings.manuallyBookedDates : []);
    }).catch(() => {
      if (controller.signal.aborted) return;
      setLoadError(true);
      toast.error("Failed to load calendar data");
    }).finally(() => {
      if (!controller.signal.aborted) setIsLoading(false);
    });
    return () => controller.abort();
  }, [loadAttempt]);

  const saveAvailability = async (update: AvailabilityUpdate, success: string) => {
    if (saving.current || loadError) return false;
    saving.current = true;
    setIsSaving(true);
    onSavingChange?.(true);
    try {
      await api.patch("/vendor/business", { profileSettings: update });
      setBlockedDates(update.blockedDates);
      if (update.manuallyBookedDates) setManuallyBookedDates(update.manuallyBookedDates);
      onSaved?.(update);
      toast.success(success);
      return true;
    } catch {
      toast.error("Could not save availability. Please try again.");
      return false;
    } finally {
      saving.current = false;
      setIsSaving(false);
      onSavingChange?.(false);
    }
  };

  const saveDate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedDate || selectedDate < sriLankaDateKey() || selectedBookings.length || draftMark === savedMark(selectedDate)) return;
    const nextBlocked = new Set(blocked);
    const nextBooked = new Set(manuallyBooked);
    nextBlocked.delete(selectedDate);
    nextBooked.delete(selectedDate);
    if (draftMark === "unavailable") nextBlocked.add(selectedDate);
    if (draftMark === "booked") nextBooked.add(selectedDate);
    const updated = await saveAvailability({
      blockedDates: [...nextBlocked].sort(),
      manuallyBookedDates: [...nextBooked].sort(),
    }, draftMark === "clear" ? "Date mark cleared." : `Date marked ${draftMark}.`);
    if (updated) closeDate();
  };

  function closeDate() {
    setSelectedDate(null);
    if (embedded) requestAnimationFrame(() => dateTrigger.current?.focus());
  }

  const saveRange = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving.current) return;
    const selection = blockDateRange(rangeStart, rangeEnd, sriLankaDateKey());
    if (!selection.dates.length) return;
    const newBlocks = selection.dates.filter((date) => !isBooked(date) && !blocked.has(date));
    const added = newBlocks.length;
    if (added === 0) toast.info("Those dates are already booked or unavailable.");
    else if (!(await saveAvailability({ blockedDates: [...blocked, ...newBlocks].sort() }, `${added} ${added === 1 ? "date" : "dates"} marked unavailable.`))) return;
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
    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const formattedDate = format(day, "d");
        const dateStr = format(day, "yyyy-MM-dd");
        const inMonth = isSameMonth(day, monthStart);
        const isPast = dateStr < todayKey;
        const dayBookings = bookingsByDate.get(dateStr) ?? [];
        const booked = isBooked(dateStr);
        const unavailable = !booked && blocked.has(dateStr);
        const status = booked ? "Booked" : unavailable ? "Unavailable" : "No mark";
        const isToday = dateStr === todayKey;
        const cellClass = `flex min-w-0 ${embedded ? "min-h-11" : "min-h-16 sm:min-h-24 sm:items-start sm:p-2"} flex-col items-center gap-1 border-b border-r border-slate-200 p-1 ${
          !inMonth || isPast ? "bg-slate-100 text-slate-500" : booked ? "bg-emerald-100 text-emerald-900" : unavailable ? "bg-rose-100 text-rose-900" : "bg-white text-slate-900"
        } ${isToday ? "ring-2 ring-inset ring-primary/60" : ""}`;
        const contents = (
          <>
            <time dateTime={dateStr} className="text-sm font-semibold">{formattedDate}</time>
            {inMonth && (booked || unavailable) && (
              <span className="flex max-w-full items-center gap-1 text-[11px] font-medium">
                {booked ? <CircleCheck aria-hidden="true" className="size-4 shrink-0" /> : <Ban aria-hidden="true" className="size-4 shrink-0" />}
                <span className={embedded ? "sr-only" : "sr-only lg:not-sr-only"}>{status}</span>
              </span>
            )}
            {!embedded && inMonth && dayBookings.length > 0 && (
              <span className="hidden max-w-full truncate text-xs lg:block">
                {dayBookings.length === 1 ? dayBookings[0].package?.name || "Booking" : `${dayBookings.length} bookings`}
              </span>
            )}
          </>
        );
        days.push(inMonth && !isPast ? (
          <button key={dateStr} type="button" aria-label={`${dateStr}, ${status}`} aria-haspopup={embedded ? undefined : "dialog"} aria-pressed={embedded ? dateStr === selectedDate : undefined} aria-current={isToday ? "date" : undefined}
            disabled={isSaving} onClick={(event) => {
              dateTrigger.current = event.currentTarget;
              setDraftMark(savedMark(dateStr));
              if (embedded) setShowRange(false);
              setSelectedDate(dateStr);
              if (embedded) requestAnimationFrame(() => dateHeading.current?.focus());
            }} className={`${cellClass} cursor-pointer text-left hover:brightness-95 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-slate-900`}>
            {contents}
          </button>
        ) : (
          <div key={dateStr} className={cellClass}>{contents}</div>
        ));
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
    <div className={embedded ? "space-y-4" : "space-y-8 max-w-6xl mx-auto"}>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        {!embedded && <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Availability
          </h2>
          <p className="text-muted-foreground mt-1 text-slate-500">
            View bookings and mark future dates as booked or unavailable.
          </p>
        </div>}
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
            if (embedded) setSelectedDate(null);
          }}
        >
          <CalendarRange aria-hidden="true" className="size-4" /> Block dates
        </Button>
      </div>

      {showRange && (
        <form id="block-dates-form" aria-labelledby="block-dates-title" aria-busy={isSaving} onSubmit={saveRange} className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div>
            <h3 id="block-dates-title" className="font-semibold text-slate-900">Block a date range</h3>
            <p id="block-dates-help" className="mt-1 text-sm text-slate-600">Both dates are included. Booked days are skipped.</p>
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
              {range.error ?? `${range.dates.length} ${range.dates.length === 1 ? "day" : "days"} selected${skippedRangeDays ? ` · ${skippedRangeDays} booked ${skippedRangeDays === 1 ? "day" : "days"} will be skipped` : ""}`}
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
          <span className="flex items-center gap-1.5 text-slate-700"><CircleCheck aria-hidden="true" className="size-4 text-emerald-700" />Booked</span>
          <span className="flex items-center gap-1.5 text-slate-700"><Ban aria-hidden="true" className="size-4 text-rose-700" />Unavailable</span>
          <span className="flex items-center gap-1.5 text-slate-700"><span aria-hidden="true" className="size-3.5 rounded bg-slate-100 border border-slate-300" />Past days</span>
        </div>
      </div>

      <div className="text-sm text-slate-500 flex items-start gap-1.5">
        <AlertCircle aria-hidden="true" className="w-4 h-4 text-slate-400 shrink-0" />
        <span>Tap a date to view or change its status. Unmarked dates have no date restriction.</span>
      </div>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {renderDays()}
        {renderCells()}
      </div>

      {!embedded && <Dialog open={selectedDate !== null} onOpenChange={(open) => {
        if (!open && !saving.current) closeDate();
      }}>
        <DialogContent finalFocus={dateTrigger} showCloseButton={!isSaving} className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
          {selectedDate && (
            <>
              <DialogHeader>
                <DialogTitle>{format(parseISO(selectedDate), "EEEE, d MMMM yyyy")}</DialogTitle>
                <DialogDescription>{selectedBookings.length ? "Booked through Nakathata. Manage these bookings from the Bookings page." : "Choose how to mark this date on your calendar."}</DialogDescription>
              </DialogHeader>
              {dateDetails(selectedDate)}
            </>
          )}
        </DialogContent>
      </Dialog>}
      {embedded && selectedDate && (
        <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-3">
          <h3 ref={dateHeading} tabIndex={-1} className="font-semibold">
            {format(parseISO(selectedDate), "EEEE, d MMMM yyyy")}
          </h3>
          <p className="text-sm text-slate-600">
            {selectedBookings.length ? "Booked through Nakathata. Manage this booking from Bookings." : "Choose a status for this date."}
          </p>
          {dateDetails(selectedDate)}
        </section>
      )}
    </div>
  );

  function dateDetails(date: string) {
    return selectedBookings.length ? (
    <ul className="space-y-2">
      {selectedBookings.map((booking) => (
        <li key={booking.id} className="rounded-lg bg-emerald-50 p-3 text-emerald-950">
          <div className="font-semibold">{booking.package?.name || "Booking"}</div>
          {booking.customer && <div>{booking.customer.firstName} {booking.customer.lastName}</div>}
        </li>
      ))}
    </ul>
  ) : (
    <form className="space-y-4" onSubmit={saveDate}>
      <fieldset disabled={isSaving} className="space-y-2">
        <legend className="sr-only">Date status</legend>
        {marks.filter((mark) => mark.value !== "clear" || savedMark(date) !== "clear").map((mark) => (
          <label key={mark.value} className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 p-3 has-checked:border-slate-600 has-checked:bg-slate-50">
            <input type="radio" name="date-status" value={mark.value} checked={draftMark === mark.value} onChange={() => setDraftMark(mark.value)} className="size-4 shrink-0 accent-slate-800" />
            <span aria-hidden="true" className={`size-3 shrink-0 rounded-full ${mark.color}`} />
            <span><span className="block font-semibold">{mark.label}</span><span className="block text-xs text-slate-600">{mark.detail}</span></span>
          </label>
        ))}
      </fieldset>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" disabled={isSaving} onClick={closeDate}>Cancel</Button>
        <Button type="submit" disabled={isSaving || draftMark === savedMark(date)}>{isSaving ? "Saving…" : "Save changes"}</Button>
      </div>
    </form>
  );
  }
}
