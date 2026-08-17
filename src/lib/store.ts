import { put, head } from "@vercel/blob";
import type { AvailabilityData } from "@/types";

const BLOB_PATH = "availability.json";

export async function readAvailability(): Promise<AvailabilityData> {
  try {
    const info = await head(BLOB_PATH);
    const res = await fetch(info.url, { cache: "no-store" });
    return (await res.json()) as AvailabilityData;
  } catch {
    return {};
  }
}

export async function writeAvailability(data: AvailabilityData): Promise<void> {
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