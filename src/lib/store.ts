import { put, head } from "@vercel/blob";
import type { AvailabilityData } from "@/types";

const BLOB_PATH = "availability.json";
const isProduction = process.env.NODE_ENV === "production";

async function getLocalPath() {
  const path = await import("path");
  const DATA_DIR = path.join(process.cwd(), "data");
  return path.join(DATA_DIR, "availability.json");
}

async function ensureLocalDir() {
  const path = await import("path");
  const { promises: fs } = await import("fs");
  const DATA_DIR = path.join(process.cwd(), "data");
  await fs.mkdir(DATA_DIR, { recursive: true });
}

export async function readAvailability(): Promise<AvailabilityData> {
  if (!isProduction && process.env.BLOB_READ_WRITE_TOKEN === undefined) {
    // Modo desarrollo: leer siempre del archivo (sin caché en memoria)
    try {
      await ensureLocalDir();
      const { promises: fs } = await import("fs");
      const filePath = await getLocalPath();
      const raw = await fs.readFile(filePath, "utf-8");
      return JSON.parse(raw) as AvailabilityData;
    } catch {
      return {};
    }
  }

  // Modo Vercel: usar Blob storage
  try {
    const info = await head(BLOB_PATH);
    const res = await fetch(info.url, { cache: "no-store" });
    return (await res.json()) as AvailabilityData;
  } catch {
    return {};
  }
}

export async function writeAvailability(data: AvailabilityData): Promise<void> {
  if (!isProduction && process.env.BLOB_READ_WRITE_TOKEN === undefined) {
    // Modo desarrollo: escribir siempre al archivo
    const { promises: fs } = await import("fs");
    try {
      await ensureLocalDir();
      const filePath = await getLocalPath();
      await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
    } catch (err) {
      console.error("Error writing to local file:", err);
    }
    return;
  }

  // Modo Vercel: usar Blob storage
  await put(BLOB_PATH, JSON.stringify(data, null, 2), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  });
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