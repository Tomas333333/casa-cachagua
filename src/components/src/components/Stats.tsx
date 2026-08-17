"use client";

import { PEOPLE } from "@/lib/people";
import type { AvailabilityData } from "@/types";

export default function Stats({ data }: { data: AvailabilityData }) {
  const counts = PEOPLE.map((person) => ({
    person,
    count: Object.values(data).filter((entry) => entry[person.id]?.going).length,
  }));

  return (
    <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-5">
      {counts.map(({ person, count }) => (
        <div
          key={person.id}
          className={`rounded-lg px-3 py-2 text-center text-sm ${person.color.bg}`}
        >
          <div className={`font-semibold ${person.color.text}`}>{person.name}</div>
          <div className={`text-lg font-bold ${person.color.text}`}>{count}</div>
        </div>
      ))}
    </div>
  );
}
