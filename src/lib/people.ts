export type PersonId = "mama" | "papa" | "lucas" | "tomas" | "mariagracia" | "benjamin";

export interface Person {
  id: PersonId;
  name: string;
  color: {
    bg: string;
    text: string;
    ring: string;
    dot: string;
  };
}

export const PEOPLE: Person[] = [
  {
    id: "mama",
    name: "Mamá",
    color: { bg: "bg-rose-100", text: "text-rose-800", ring: "ring-rose-400", dot: "bg-rose-500" },
  },
  {
    id: "papa",
    name: "Papá",
    color: { bg: "bg-sky-100", text: "text-sky-800", ring: "ring-sky-400", dot: "bg-sky-500" },
  },
  {
    id: "lucas",
    name: "Lucas",
    color: { bg: "bg-amber-100", text: "text-amber-800", ring: "ring-amber-400", dot: "bg-amber-500" },
  },
  {
    id: "tomas",
    name: "Tomás",
    color: { bg: "bg-emerald-100", text: "text-emerald-800", ring: "ring-emerald-400", dot: "bg-emerald-500" },
  },
  {
    id: "mariagracia",
    name: "María Gracia",
    color: { bg: "bg-violet-100", text: "text-violet-800", ring: "ring-violet-400", dot: "bg-violet-500" },
  },
  {
    id: "benjamin",
    name: "Benjamin",
    color: { bg: "bg-cyan-100", text: "text-cyan-800", ring: "ring-cyan-400", dot: "bg-cyan-500" },
  },
];

export function getPerson(id: string | null | undefined): Person | undefined {
  return PEOPLE.find((p) => p.id === id);
}