import { GoogleSpreadsheet } from "google-spreadsheet";
import { JWT } from "google-auth-library";
import type { AvailabilityData } from "@/types";

const SHEET_ID = process.env.GOOGLE_SHEETS_ID;
const CREDS = process.env.GOOGLE_SHEETS_CREDS;

if (!SHEET_ID || !CREDS) {
  throw new Error("Missing GOOGLE_SHEETS_ID or GOOGLE_SHEETS_CREDS env vars");
}

const creds = JSON.parse(CREDS) as {
  client_email: string;
  private_key: string;
};

async function getDoc() {
  const auth = new JWT({
    email: creds.client_email,
    key: creds.private_key,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  const doc = new GoogleSpreadsheet(SHEET_ID, auth);
  await doc.loadInfo();
  return doc;
}

export async function readAvailability(): Promise<AvailabilityData> {
  try {
    const doc = await getDoc();
    const sheet = doc.sheetsByIndex[0];
    const rows = await sheet.getRows();

    const data: AvailabilityData = {};
    for (const row of rows) {
      const weekendId = row.get("weekendId");
      const personId = row.get("personId");
      const going = row.get("going") === "true";
      const note = row.get("note") || undefined;
      const updatedAt = row.get("updatedAt");

      if (weekendId && personId) {
        if (!data[weekendId]) data[weekendId] = {};
        data[weekendId][personId] = { going, note, updatedAt };
      }
    }
    return data;
  } catch {
    return {};
  }
}

export async function writeAvailability(data: AvailabilityData): Promise<void> {
  const doc = await getDoc();
  const sheet = doc.sheetsByIndex[0];

  // Borra todas las filas excepto el header
  const rows = await sheet.getRows();
  for (const row of rows) {
    await row.delete();
  }

  // Agrega las nuevas filas
  for (const [weekendId, people] of Object.entries(data)) {
    for (const [personId, entry] of Object.entries(people)) {
      await sheet.addRow({
        weekendId,
        personId,
        going: entry.going ? "true" : "false",
        note: entry.note || "",
        updatedAt: entry.updatedAt,
      });
    }
  }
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