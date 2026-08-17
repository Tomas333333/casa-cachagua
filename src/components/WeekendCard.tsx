"use client";

import { useEffect, useState } from "react";
import { PEOPLE, type PersonId } from "@/lib/people";
import type { Weekend } from "@/lib/weekends";
import type { AvailabilityEntry } from "@/types";

export default function WeekendCard({
  weekend,
  entries,
  currentPersonId,
  onToggle,
  onNoteChange,
}: {
  weekend: Weekend;
  entries: Record<string, AvailabilityEntry>;
  currentPersonId: PersonId;
  onToggle: (weekendId: string, going: boolean) => void;
  onNoteChange: (weekendId: string, note: string) => void;
}) {
  const myEntry = entries[currentPersonId];
  const iAmGoing = !!myEntry?.going;

  const [noteDraft, setNoteDraft] = useState(myEntry?.note ?? "");
  const [editingNote, setEditingNote] = useState(false);

  useEffect(() => {
    setNoteDraft(myEntry?.note ?? "");
  }, [myEntry?.note]);

  const goingCount = PEOPLE.filter((p) => entries[p.id]?.going).length;

  return (
    <div
      className={`rounded-xl border bg-white p-4 shadow-sm transition ${
        iAmGoing ? "border-emerald-300 ring-1 ring-emerald-200" : "border-slate-200"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold text-slate-800 capitalize">{weekend.label}</h3>
        {goingCount > 0 && (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
            {goingCount} {goingCount === 1 ? "persona" : "personas"}
          </span>
        )}
      </div>

      <ul className="mt-3 space-y-1.5">
        {PEOPLE.map((person) => {
          const entry = entries[person.id];
          const isMe = person.id === currentPersonId;
          const going = !!entry?.going;

          return (
            <li key={person.id}>
              <button
                type="button"
                disabled={!isMe}
                onClick={() => isMe && onToggle(weekend.id, !going)}
                className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition ${
                  isMe ? "cursor-pointer hover:bg-slate-50" : "cursor-default"
                } ${going ? person.color.bg : ""}`}
              >
                <span
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                    going ? person.color.dot : "bg-slate-200"
                  }`}
                />
                <span
                  className={`flex-1 truncate ${
                    going ? `font-medium ${person.color.text}` : "text-slate-400"
                  }`}
                >
                  {person.name}
                  {isMe ? " (tú)" : ""}
                </span>
                {going && <span className="text-xs text-slate-400">va ✓</span>}
              </button>

              {going && !isMe && entry?.note && (
                <p className="ml-7 mt-0.5 text-xs italic text-slate-500">“{entry.note}”</p>
              )}

              {isMe && going && (
                <div className="ml-7 mt-1">
                  {editingNote ? (
                    <input
                      autoFocus
                      value={noteDraft}
                      placeholder="Nota (ej: llego el sábado en la tarde)"
                      maxLength={200}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      onBlur={() => {
                        setEditingNote(false);
                        if (noteDraft !== (myEntry?.note ?? "")) onNoteChange(weekend.id, noteDraft);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") e.currentTarget.blur();
                      }}
                      className="w-full rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setEditingNote(true)}
                      className="text-xs italic text-slate-400 hover:text-slate-600"
                    >
                      {noteDraft ? `“${noteDraft}”` : "+ agregar nota"}
                    </button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
