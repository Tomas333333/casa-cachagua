"use client";

import { PEOPLE, type PersonId } from "@/lib/people";

export default function NamePicker({
  onSelect,
}: {
  onSelect: (id: PersonId) => void;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-md text-center">
        <div className="text-4xl mb-3">🏖️</div>
        <h1 className="text-2xl font-bold text-slate-900">Casa Cachagua</h1>
        <p className="mt-2 text-slate-600">
          ¿Quién eres? Elige tu nombre para marcar tus fines de semana en la playa.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {PEOPLE.map((person) => (
            <button
              key={person.id}
              onClick={() => onSelect(person.id)}
              className={`flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-left shadow-sm transition hover:shadow-md hover:-translate-y-0.5 focus:outline-none focus:ring-2 ${person.color.ring}`}
            >
              <span className={`h-3 w-3 rounded-full ${person.color.dot}`} />
              <span className="font-medium text-slate-800">{person.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
