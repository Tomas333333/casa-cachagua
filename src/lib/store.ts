import { promises as fs } from "fs";
import path from "path";
import type { AvailabilityData } from "@/types";

// Almacenamiento simple en un archivo JSON local. Perfecto para desarrollar
// y probar en tu computador. Cuando este proyecto se despliegue en Vercel
// hay que cambiar esto por un storage persistente (ver DEPLOY.md), porque
// el sistema de archivos en producción no es confiable para guardar datos
// entre visitas de distintos usuarios.

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "availability.json");

async function ensureFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, "{}", "utf-8");
  }
}

export async function readAvailability(): Promise<AvailabilityData> {
  await ensureFile();
  const raw = await fs.readFile(DATA_FILE, "utf-8");
  try {
    return JSON.parse(raw) as AvailabilityData;
  } catch {
    return {};
  }
}

export async function writeAvailability(data: AvailabilityData): Promise<void> {
  await ensureFile();
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
}

export async function setEntry(
  weekendId: string,
  personId: string,
  going: boolean,
  note: string | undefined
): Promise<AvailabilityData> {
  const data = await readAvailability();
  if (!data[weekendId]) data[weekendId] = {};

  if (!going && !note) {
    // Nada que guardar: si estaba, se limpia el registro completo.
    delete data[weekendId][personId];
    if (Object.keys(data[weekendId]).length === 0) delete data[weekendId];
  } else {
    data[weekendId][personId] = {
      going,
      note: note || undefined,
      updatedAt: new Date().toISOString(),
    };
  }

  await writeAvailability(data);
  return data;
}
