import { sql } from "@vercel/postgres";
import type { AvailabilityData } from "@/types";

const isProduction = process.env.NODE_ENV === "production";

// En desarrollo, usamos almacenamiento en memoria para evitar dependencias de DB
let devData: AvailabilityData = {};

async function initDb() {
  // Solo en producción, crea la tabla si no existe
  if (!isProduction) return;

  try {
    await sql`
      CREATE TABLE IF NOT EXISTS availability (
        id SERIAL PRIMARY KEY,
        weekend_id TEXT NOT NULL,
        person_id TEXT NOT NULL,
        going BOOLEAN NOT NULL,
        note TEXT,
        updated_at TIMESTAMP NOT NULL,
        UNIQUE(weekend_id, person_id)
      );
    `;
  } catch (err) {
    // Tabla puede ya existir
    console.log("Table init:", err);
  }
}

export async function readAvailability(): Promise<AvailabilityData> {
  if (!isProduction) {
    // Modo desarrollo: usar memoria
    return devData;
  }

  // Modo producción: leer de Postgres
  try {
    await initDb();

    const result = await sql`SELECT * FROM availability;`;
    const data: AvailabilityData = {};

    for (const row of result.rows) {
      const weekendId = row.weekend_id as string;
      const personId = row.person_id as string;

      if (!data[weekendId]) data[weekendId] = {};
      data[weekendId][personId] = {
        going: row.going as boolean,
        note: (row.note as string) || undefined,
        updatedAt: typeof row.updated_at === 'string'
          ? row.updated_at
          : (row.updated_at as Date).toISOString(),
      };
    }

    return data;
  } catch (err) {
    console.error("Error reading availability:", err);
    return {};
  }
}

export async function writeAvailability(data: AvailabilityData): Promise<void> {
  if (!isProduction) {
    // Modo desarrollo: guardar en memoria
    devData = data;
    return;
  }

  // Modo producción: este método no se usa directamente con Postgres
  // Los cambios se hacen en setEntry
}

export async function setEntry(
  weekendId: string,
  personId: string,
  going: boolean,
  note: string | undefined
): Promise<AvailabilityData> {
  if (!isProduction) {
    // Modo desarrollo: actualizar memoria
    if (!devData[weekendId]) devData[weekendId] = {};

    if (!going && !note) {
      delete devData[weekendId][personId];
      if (Object.keys(devData[weekendId]).length === 0) delete devData[weekendId];
    } else {
      devData[weekendId][personId] = {
        going,
        note: note || undefined,
        updatedAt: new Date().toISOString(),
      };
    }

    return devData;
  }

  // Modo producción: Postgres (transactional)
  try {
    await initDb();

    if (!going && !note) {
      // Eliminar entrada
      await sql`
        DELETE FROM availability
        WHERE weekend_id = ${weekendId} AND person_id = ${personId};
      `;
    } else {
      // Insertar o actualizar (UPSERT)
      await sql`
        INSERT INTO availability (weekend_id, person_id, going, note, updated_at)
        VALUES (${weekendId}, ${personId}, ${going}, ${note || null}, NOW())
        ON CONFLICT (weekend_id, person_id)
        DO UPDATE SET going = ${going}, note = ${note || null}, updated_at = NOW();
      `;
    }

    // Retornar datos actualizados
    return await readAvailability();
  } catch (err) {
    console.error("Error setting entry:", err);
    throw err;
  }
}