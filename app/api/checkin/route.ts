import { NextResponse } from "next/server";
import { emitEvent, getStore } from "@/lib/store";
import { calcPrice } from "@/lib/pricing";
import type { Room } from "@/types";

export const dynamic = "force-dynamic";

interface CheckInBody {
  roomId: string;
  guestName: string;
  guestEmail?: string;
  guestPhone?: string;
  guestCount: number;
  hasPets: boolean;
  checkIn: string;
  checkOut: string;
  nightlyRate?: number;
  paymentMethod?: Room["paymentMethod"];
  notes?: string;
  actor?: string;
}

export async function POST(req: Request) {
  const body = (await req.json()) as CheckInBody;
  const store = getStore();
  const idx = store.rooms.findIndex((r) => r.id === body.roomId);
  if (idx === -1) {
    return NextResponse.json({ error: "Room not found" }, { status: 404 });
  }
  const prev = store.rooms[idx];

  if (!body.guestName?.trim()) {
    return NextResponse.json(
      { error: "Guest name is required" },
      { status: 400 }
    );
  }
  if (!body.checkIn || !body.checkOut) {
    return NextResponse.json(
      { error: "Check-in and check-out dates are required" },
      { status: 400 }
    );
  }

  const price = calcPrice({
    roomType: prev.type,
    checkIn: body.checkIn,
    checkOut: body.checkOut,
    guests: body.guestCount,
    pets: body.hasPets,
    nightlyRateOverride: body.nightlyRate,
  });

  if (price.nights <= 0) {
    return NextResponse.json(
      { error: "Check-out must be after check-in" },
      { status: 400 }
    );
  }

  const updated: Room = {
    ...prev,
    status: "occupied",
    guestName: body.guestName,
    guestEmail: body.guestEmail,
    guestPhone: body.guestPhone,
    guestCount: body.guestCount,
    hasPets: body.hasPets,
    checkIn: body.checkIn,
    checkOut: body.checkOut,
    nightlyRate: price.nightlyRate,
    totalCharged: price.total,
    paymentMethod: body.paymentMethod,
    notes: body.notes ?? prev.notes,
    lastUpdated: new Date().toISOString(),
    updatedBy: body.actor || "front-desk",
  };
  store.rooms[idx] = updated;

  emitEvent({
    actor: updated.updatedBy || "front-desk",
    action: `checked in ${updated.guestName} to room ${updated.number} (${price.nights} night${price.nights === 1 ? "" : "s"}, $${price.total.toFixed(2)})`,
    target: updated.id,
    meta: { price },
  });

  return NextResponse.json({ room: updated, price });
}
