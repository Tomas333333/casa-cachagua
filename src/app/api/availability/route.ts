import { NextRequest, NextResponse } from "next/server";
import { readAvailability, setEntry } from "@/lib/store";
import { PEOPLE } from "@/lib/people";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const data = await readAvailability();
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);

  if (
    !body ||
    typeof body.weekendId !== "string" ||
    typeof body.personId !== "string" ||
    typeof body.going !== "boolean"
  ) {
    return NextResponse.json({ error: "Payload inválido" }, { status: 400 });
  }

  const validPerson = PEOPLE.some((p) => p.id === body.personId);
  if (!validPerson) {
    return NextResponse.json({ error: "Persona desconocida" }, { status: 400 });
  }

  const note = typeof body.note === "string" ? body.note.slice(0, 200) : undefined;

  const data = await setEntry(body.weekendId, body.personId, body.going, note);
  return NextResponse.json(data);
}
