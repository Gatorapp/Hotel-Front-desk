import { NextResponse } from "next/server";
import { emitEvent, getStore } from "@/lib/store";
import type { Room } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const store = getStore();
  const room = store.rooms.find((r) => r.id === params.id);
  if (!room) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ room });
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const store = getStore();
  const idx = store.rooms.findIndex((r) => r.id === params.id);
  if (idx === -1)
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  const body = (await req.json()) as Partial<Room> & { actor?: string };
  const prev = store.rooms[idx];
  const updated: Room = {
    ...prev,
    ...body,
    lastUpdated: new Date().toISOString(),
    updatedBy: body.actor || body.updatedBy || "front-desk",
  };
  store.rooms[idx] = updated;

  if (body.status && body.status !== prev.status) {
    emitEvent({
      actor: updated.updatedBy || "system",
      action: `changed status of room ${updated.number} from ${prev.status} to ${updated.status}`,
      target: updated.id,
      meta: { from: prev.status, to: updated.status },
    });
  } else {
    emitEvent({
      actor: updated.updatedBy || "system",
      action: `updated room ${updated.number}`,
      target: updated.id,
    });
  }

  return NextResponse.json({ room: updated });
}
