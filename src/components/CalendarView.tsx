"use client";

import { PEOPLE, type PersonId } from "@/lib/people";
import type { Weekend } from "@/lib/weekends";
import type { AvailabilityData } from "@/types";

export default function CalendarView({
  weekends,
  data,
  currentPersonId,
}: {
  weekends: Weekend[];
  data: AvailabilityData;
  currentPersonId: PersonId;
}) {
  // Agrupa fines de semana por mes
  const byMonth = new Map<string, Weekend[]>();
  for (const w of weekends) {
    if (!byMonth.has(w.monthKey)) byMonth.set(w.monthKey, []);
    byMonth.get(w.monthKey)!.push(w);
  }

  return (
    <div className="space-y-8">
      {Array.from(byMonth.entries()).map(([monthKey, monthWeekends]) => {
        const firstWeekend = monthWeekends[0];
        return (
          <div key={monthKey}>
            <h2 className="mb-4 text-lg font-bold text-slate-800">
              {firstWeekend.monthLabel}
            </h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {monthWeekends.map((w) => {
                const myEntry = data[w.id]?.[currentPersonId];
                const going = !!myEntry?.going;
                const goingCount = PEOPLE.filter((p) => data[w.id]?.[p.id]?.going).length;

                return (
                  <div
                    key={w.id}
                    className={`rounded-lg border p-2 text-center text-xs sm:p-3 sm:text-sm ${
                      going
                        ? "border-emerald-300 bg-emerald-50"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="font-semibold text-slate-800">{w.label}</div>
                    <div className="mt-1 text-xs text-slate-500">
                      {goingCount > 0 ? `${goingCount} van` : "—"}
                    </div>
                    {going && <div className="mt-1 text-emerald-600">✓ Voy</div>}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}