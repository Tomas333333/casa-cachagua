"use client";

import { useEffect, useMemo, useState } from "react";
import NamePicker from "./NamePicker";
import WeekendCard from "./WeekendCard";
import CalendarView from "./CalendarView";
import Stats from "./Stats";
import { PEOPLE, getPerson, type PersonId } from "@/lib/people";
import { getWeekendsByMonth } from "@/lib/weekends";
import type { AvailabilityData } from "@/types";

const STORAGE_KEY = "casa-cachagua-person";

export default function App() {
  const [personId, setPersonId] = useState<PersonId | null>(null);
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<AvailabilityData>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");

  const months = useMemo(() => getWeekendsByMonth(), []);

  // Cargar persona guardada
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && PEOPLE.some((p) => p.id === saved)) {
      setPersonId(saved as PersonId);
    }
    setReady(true);
  }, []);

  // Cargar disponibilidad
  useEffect(() => {
    fetch("/api/availability")
      .then((res) => res.json())
      .then((d) => setData(d))
      .catch(() => setError("No se pudo cargar el calendario. Intenta recargar la página."))
      .finally(() => setLoading(false));
  }, []);

  function selectPerson(id: PersonId) {
    localStorage.setItem(STORAGE_KEY, id);
    setPersonId(id);
  }

  function switchPerson() {
    localStorage.removeItem(STORAGE_KEY);
    setPersonId(null);
  }

  async function saveEntry(weekendId: string, going: boolean, note?: string) {
    if (!personId) return;

    // Optimistic update
    setData((prev) => {
      const next = { ...prev, [weekendId]: { ...(prev[weekendId] ?? {}) } };
      if (!going && !note) {
        delete next[weekendId][personId];
        if (Object.keys(next[weekendId]).length === 0) delete next[weekendId];
      } else {
        next[weekendId][personId] = { going, note, updatedAt: new Date().toISOString() };
      }
      return next;
    });

    try {
      const res = await fetch("/api/availability", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weekendId, personId, going, note }),
      });
      if (!res.ok) throw new Error("save failed");
      const fresh = await res.json();
      setData(fresh);
    } catch {
      setError("No se pudo guardar el cambio. Revisa tu conexión e intenta de nuevo.");
    }
  }

  function handleToggle(weekendId: string, going: boolean) {
    const existingNote = data[weekendId]?.[personId ?? ""]?.note;
    saveEntry(weekendId, going, going ? existingNote : undefined);
  }

  function handleNoteChange(weekendId: string, note: string) {
    saveEntry(weekendId, true, note || undefined);
  }

  if (!ready) return null;

  if (!personId) {
    return <NamePicker onSelect={selectPerson} />;
  }

  const person = getPerson(personId)!;

  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🏖️</span>
            <div>
              <h1 className="text-sm font-semibold text-slate-900 sm:text-base">Casa Cachagua</h1>
              <p className="text-xs text-slate-500">Ago 2026 – Dic 2027</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${person.color.bg} ${person.color.text}`}
            >
              <span className={`h-2 w-2 rounded-full ${person.color.dot}`} />
              {person.name}
            </span>
            <button
              onClick={switchPerson}
              className="text-xs text-slate-400 underline-offset-2 hover:text-slate-600 hover:underline"
            >
              cambiar
            </button>
          </div>
        </div>
      </header>

      {error && (
        <div className="mx-auto mt-3 w-full max-w-4xl px-4 sm:px-6">
          <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
        </div>
      )}

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6">
        <div className="mb-4 flex gap-2">
          <button
            onClick={() => setViewMode("list")}
            className={`px-3 py-1 rounded-lg text-sm font-medium transition ${
              viewMode === "list"
                ? "bg-slate-800 text-white"
                : "bg-slate-100 text-slate-800 hover:bg-slate-200"
            }`}
          >
            Lista
          </button>
          <button
            onClick={() => setViewMode("calendar")}
            className={`px-3 py-1 rounded-lg text-sm font-medium transition ${
              viewMode === "calendar"
                ? "bg-slate-800 text-white"
                : "bg-slate-100 text-slate-800 hover:bg-slate-200"
            }`}
          >
            Calendario
          </button>
        </div>

        {!loading && <Stats data={data} />}

        {loading ? (
          <p className="text-center text-slate-500">Cargando calendario…</p>
        ) : viewMode === "calendar" ? (
          <CalendarView weekends={months.flatMap((m) => m.weekends)} data={data} currentPersonId={personId} />
        ) : (
          <div className="space-y-10">
            {months.map((month) => (
              <section key={month.monthKey} id={month.monthKey}>
                <h2 className="mb-3 text-lg font-bold text-slate-800">{month.monthLabel}</h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {month.weekends.map((weekend) => (
                    <WeekendCard
                      key={weekend.id}
                      weekend={weekend}
                      entries={data[weekend.id] ?? {}}
                      currentPersonId={personId}
                      onToggle={handleToggle}
                      onNoteChange={handleNoteChange}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}