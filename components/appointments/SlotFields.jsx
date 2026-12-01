"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SelectField } from "@/components/forms/Field";
import {
  calendarMonth,
  dayNameOf,
  isBookableDate,
  slotsForDate,
  todayISO,
} from "@/lib/appointments";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const NAV =
  "inline-flex h-8 w-8 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40";
const DAY =
  "flex h-10 items-center justify-center rounded-lg text-sm tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40";

// Only a real, not-yet-past date may decide which month the picker opens on.
function monthOf(dateStr) {
  const date = dayNameOf(dateStr);
  return date && dateStr >= todayISO() ? dateStr.slice(0, 7) : null;
}

// Full accessible name for a day cell, including the year.
function dayLabel(date) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function shiftMonth(month, delta) {
  const next = new Date(`${month}-01T00:00:00Z`);
  next.setUTCMonth(next.getUTCMonth() + delta);
  return next.toISOString().slice(0, 7);
}

function monthLabel(month) {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

// Month grid shared by booking and rescheduling. Days that are not worked or
// already past are native disabled buttons, so they cannot be picked at all.
export function SlotFields({ idPrefix = "slot", doctor, value, onChange, errors = {} }) {
  const today = todayISO();
  const currentMonth = today.slice(0, 7);
  const [month, setMonth] = useState(monthOf(value.date) ?? currentMonth);
  // A pick made before midnight stays selectable; it is no longer offered.
  const chosen = slotsForDate(doctor, value.date);
  const slots = value.time && !chosen.includes(value.time) ? [...chosen, value.time] : chosen;
  const days = doctor?.availableDays ?? [];

  const cells = calendarMonth(month);

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            className={NAV}
            aria-label="Previous month"
            disabled={month <= currentMonth}
            onClick={() => setMonth(shiftMonth(month, -1))}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <h3 aria-live="polite" className="text-sm font-semibold text-foreground">
            {monthLabel(month)}
          </h3>
          <button
            type="button"
            className={NAV}
            aria-label="Next month"
            onClick={() => setMonth(shiftMonth(month, 1))}
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div
          role="group"
          aria-labelledby={`${idPrefix}-date-label`}
          aria-describedby={
            errors.date ? `${idPrefix}-date-help ${idPrefix}-date-error` : `${idPrefix}-date-help`
          }
          className="mt-3 grid grid-cols-7 gap-1"
        >
          {WEEKDAYS.map((name) => (
            <div key={name} aria-hidden="true" className="pb-1 text-center text-[11px] font-medium text-muted-foreground">
              {name.slice(0, 2)}
            </div>
          ))}
          {cells.map((date, index) => {
            if (!date) return <div key={`pad-${index}`} />;
            const bookable = isBookableDate(doctor, date, today);
            const selected = value.date === date;
            return (
              <button
                key={date}
                type="button"
                disabled={!bookable}
                aria-pressed={selected}
                aria-label={dayLabel(date)}
                onClick={() => onChange({ date, time: "" })}
                className={cn(
                  DAY,
                  !bookable && "cursor-not-allowed text-muted-foreground/50",
                  bookable && "text-foreground hover:bg-accent hover:text-accent-foreground",
                  selected && "bg-primary font-semibold text-primary-foreground hover:bg-primary-strong hover:text-primary-foreground"
                )}
              >
                {Number(date.slice(8))}
              </button>
            );
          })}
        </div>
        <p id={`${idPrefix}-date-help`} className="mt-2 text-xs text-muted-foreground">
          <span id={`${idPrefix}-date-label`}>Date</span> · gray days are past or not in this
          doctor&apos;s working days{days.length ? ` (${days.join(", ")})` : ""}. Availability is not
          live; a taken slot is refused when you submit.
        </p>
        {errors.date && (
          <p id={`${idPrefix}-date-error`} className="mt-1 text-xs text-destructive">
            {errors.date}
          </p>
        )}
      </div>
      <SelectField
        id={`${idPrefix}-time`}
        label="Time"
        value={value.time}
        disabled={!slots.length}
        error={errors.time}
        onChange={(event) => onChange({ date: value.date, time: event.target.value })}
      >
        <option value="">{slots.length ? "Choose a slot" : "Pick a working day first"}</option>
        {slots.map((slot) => (
          <option key={slot} value={slot}>
            {slot}
          </option>
        ))}
      </SelectField>
    </div>
  );
}
