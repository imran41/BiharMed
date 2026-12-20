"use client";

import { useEffect, useMemo, useState } from "react";
import { Calendar, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";

interface SlotPickerProps {
  businessId: string;
  selectedDate: string;
  selectedSlot: string;
  onDateChange: (date: string) => void;
  onSlotChange: (slot: string) => void;
}

interface ShiftRange {
  openTime: string;
  closeTime: string;
}

function generateSlotsForShifts(
  shifts: ShiftRange[],
  slotDurationMinutes: number
): string[] {
  const step = Math.max(5, Math.min(120, Math.round(slotDurationMinutes || 15)));
  const slots: string[] = [];
  for (const sh of shifts) {
    const [oh, om] = sh.openTime.split(":").map(Number);
    const [ch, cm] = sh.closeTime.split(":").map(Number);
    const startMins = (Number.isFinite(oh) ? oh : 9) * 60 + (Number.isFinite(om) ? om : 0);
    const endMins = (Number.isFinite(ch) ? ch : 21) * 60 + (Number.isFinite(cm) ? cm : 0);
    for (let m = startMins; m < endMins; m += step) {
      const hh = String(Math.floor(m / 60)).padStart(2, "0");
      const mm = String(m % 60).padStart(2, "0");
      const val = `${hh}:${mm}`;
      if (!slots.includes(val)) slots.push(val);
    }
  }
  return slots.sort();
}

export function SlotPicker({
  businessId,
  selectedDate,
  selectedSlot,
  onDateChange,
  onSlotChange,
}: SlotPickerProps) {
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [shifts, setShifts] = useState<ShiftRange[]>([{ openTime: "09:00", closeTime: "21:00" }]);
  const [slotDurationMinutes, setSlotDurationMinutes] = useState<number>(15);
  const [isClosed, setIsClosed] = useState(false);
  const [period, setPeriod] = useState<"MORNING" | "AFTERNOON" | "EVENING">("MORNING");

  const allSlots = useMemo(
    () => generateSlotsForShifts(shifts, slotDurationMinutes),
    [shifts, slotDurationMinutes]
  );

  const filteredSlots = useMemo(() => {
    return allSlots.filter((s) => {
      const hour = Number(s.split(":")[0]);
      if (period === "MORNING") return hour < 12;
      if (period === "AFTERNOON") return hour >= 12 && hour < 17;
      return hour >= 17;
    });
  }, [allSlots, period]);

  useEffect(() => {
    if (!selectedDate) return;
    let cancelled = false;
    fetch(`/api/appointments/slots?businessId=${encodeURIComponent(businessId)}&date=${selectedDate}`)
      .then((r) => (r.ok ? r.json() : { bookedSlots: [], isClosed: false, shifts: [] }))
      .then((data) => {
        if (!cancelled) {
          setBookedSlots(data.bookedSlots || []);
          setIsClosed(Boolean(data.isClosed));
          if (Number.isFinite(Number(data.slotDurationMinutes))) {
            setSlotDurationMinutes(Number(data.slotDurationMinutes));
          }
          setShifts(
            Array.isArray(data.shifts) && data.shifts.length > 0
              ? data.shifts
              : data.isClosed
              ? []
              : [{ openTime: "09:00", closeTime: "21:00" }]
          );
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [businessId, selectedDate]);

  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div className="flex items-center justify-between gap-2">
        <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <Calendar className="h-3.5 w-3.5 text-[#14BEF0]" />
          Select Date &amp; Time Slot *
        </label>
        <span className="text-[11px] font-medium text-[#28328C]">
          {slotDurationMinutes} min / slot
        </span>
      </div>

      <Input
        type="date"
        min={todayStr}
        value={selectedDate}
        onChange={(e) => {
          onDateChange(e.target.value);
          onSlotChange("");
        }}
        className="h-9 bg-white text-xs"
      />

      {isClosed ? (
        <p className="rounded-lg bg-red-50 p-2.5 text-center text-xs font-medium text-red-700">
          Doctor is on leave or clinic is closed on {selectedDate}. Please pick another date.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-1">
            {(
              [
                { id: "MORNING", label: "Morning" },
                { id: "AFTERNOON", label: "Afternoon" },
                { id: "EVENING", label: "Evening" },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={`rounded-md py-1 text-[11px] font-semibold cursor-pointer ${
                  period === p.id
                    ? "bg-[#28328C] text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="max-h-36 overflow-y-auto grid grid-cols-4 gap-1.5 pr-1">
            {filteredSlots.length === 0 ? (
              <p className="col-span-4 py-2 text-center text-xs text-slate-500">
                No slots in this period
              </p>
            ) : (
              filteredSlots.map((slot) => {
                const isBooked = bookedSlots.includes(slot);
                const isSelected = selectedSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={isBooked}
                    onClick={() => onSlotChange(slot)}
                    className={`rounded-md border py-1 text-[11px] font-mono font-medium transition-colors ${
                      isBooked
                        ? "border-slate-200 bg-slate-200 text-slate-400 line-through cursor-not-allowed"
                        : isSelected
                        ? "border-[#14BEF0] bg-[#14BEF0] text-white cursor-pointer"
                        : "border-slate-200 bg-white text-slate-700 hover:border-[#14BEF0] cursor-pointer"
                    }`}
                  >
                    {slot}
                  </button>
                );
              })
            )}
          </div>
        </>
      )}

      {selectedSlot && (
        <p className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
          <Clock className="h-3 w-3" />
          Selected: {selectedDate} at {selectedSlot} ({slotDurationMinutes}-min slot)
        </p>
      )}
    </div>
  );
}
