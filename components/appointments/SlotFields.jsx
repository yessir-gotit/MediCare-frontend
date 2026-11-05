"use client";

import { SelectField, TextField } from "@/components/forms/Field";
import { slotsForDate, todayISO } from "@/lib/appointments";

// Date + slot pair shared by booking and rescheduling. The slot list is driven
// by the doctor's working days so an invalid weekday can never be submitted.
export function SlotFields({ idPrefix = "slot", doctor, value, onChange, errors = {} }) {
  const slots = slotsForDate(doctor, value.date);
  const days = doctor?.availableDays ?? [];
  // A doctor may edit their schedule after a visit was booked, so keep the
  // booked slot selectable instead of silently clearing it.
  const options = value.time && !slots.includes(value.time) ? [value.time, ...slots] : slots;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField
        id={`${idPrefix}-date`}
        label="Date"
        type="date"
        min={todayISO()}
        value={value.date}
        hint={days.length ? `Works ${days.join(", ")}` : undefined}
        error={errors.date}
        onChange={(event) => onChange({ date: event.target.value, time: "" })}
      />
      <SelectField
        id={`${idPrefix}-time`}
        label="Time"
        value={value.time}
        disabled={!options.length}
        error={errors.time}
        onChange={(event) => onChange({ date: value.date, time: event.target.value })}
      >
        <option value="">{options.length ? "Choose a slot" : "Pick a working day first"}</option>
        {options.map((slot) => (
          <option key={slot} value={slot}>
            {slot}
          </option>
        ))}
      </SelectField>
    </div>
  );
}