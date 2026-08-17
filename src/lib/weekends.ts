// Genera todos los fines de semana (sábado + domingo) entre agosto 2026 y diciembre 2027.
// Se trabaja siempre en UTC para evitar líos de zona horaria / horario de verano.

export interface Weekend {
  id: string; // fecha ISO del sábado, ej "2026-08-01" -> se usa como key estable
  saturday: string; // ISO date
  sunday: string; // ISO date
  monthKey: string; // "2026-08" para agrupar
  monthLabel: string; // "Agosto 2026"
  label: string; // "1-2 de agosto" o "31 ago - 1 sep" si cruza de mes
  reason?: string;
}

const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

const MESES_ABR = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function toISO(d: Date): string {
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

const RANGE_START = Date.UTC(2026, 7, 1); // 1 agosto 2026
const RANGE_END = Date.UTC(2027, 11, 31); // 31 diciembre 2027

export function getWeekends(): Weekend[] {
  const weekends: Weekend[] = [];

  // Encontrar el primer sábado dentro (o después) del rango
  const start = new Date(RANGE_START);
  const dayOfWeek = start.getUTCDay(); // 0 domingo ... 6 sábado
  const daysUntilSaturday = (6 - dayOfWeek + 7) % 7;
  const firstSaturday = new Date(RANGE_START + daysUntilSaturday * 86400000);

  for (
    let sat = firstSaturday;
    sat.getTime() <= RANGE_END;
    sat = new Date(sat.getTime() + 7 * 86400000)
  ) {
    const sun = new Date(sat.getTime() + 86400000);

    const satMonth = sat.getUTCMonth();
    const sunMonth = sun.getUTCMonth();
    const satDay = sat.getUTCDate();
    const sunDay = sun.getUTCDate();

    const label =
      satMonth === sunMonth
        ? `${satDay}-${sunDay} de ${MESES[satMonth]}`
        : `${satDay} ${MESES_ABR[satMonth]} - ${sunDay} ${MESES_ABR[sunMonth]}`;

    weekends.push({
      id: toISO(sat),
      saturday: toISO(sat),
      sunday: toISO(sun),
      monthKey: `${sat.getUTCFullYear()}-${pad(satMonth + 1)}`,
      monthLabel: `${MESES[satMonth][0].toUpperCase()}${MESES[satMonth].slice(1)} ${sat.getUTCFullYear()}`,
      label,
      reason: undefined,
    });
  }

  return weekends;
}

export interface MonthGroup {
  monthKey: string;
  monthLabel: string;
  weekends: Weekend[];
}

export function getWeekendsByMonth(): MonthGroup[] {
  const weekends = getWeekends();
  const groups = new Map<string, MonthGroup>();

  for (const w of weekends) {
    if (!groups.has(w.monthKey)) {
      groups.set(w.monthKey, { monthKey: w.monthKey, monthLabel: w.monthLabel, weekends: [] });
    }
    groups.get(w.monthKey)!.weekends.push(w);
  }

  return Array.from(groups.values());
}
