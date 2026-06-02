import { NextResponse } from "next/server";
import { emitEvent, getStore } from "@/lib/store";
import { formatUSD } from "@/lib/pricing";
import type { Payment, PaymentMethod, PaymentStatus } from "@/types";

export const dynamic = "force-dynamic";

interface PaymentBody {
  roomId: string;
  amount: number;
  method: PaymentMethod;
  // Card fields — we accept full card to "process" then store ONLY brand+last4.
  // In production: send a card token from Stripe/Square/etc. to your backend instead.
  cardNumber?: string;
  cardExpMonth?: string;
  cardExpYear?: string;
  cardCvc?: string;
  cardholderName?: string;
  checkNumber?: string;
  reference?: string;
  notes?: string;
  actor?: string;
}

// Very small Luhn check so the demo "card payment" feels real.
function luhnValid(num: string): boolean {
  const digits = num.replace(/\D/g, "");
  if (digits.length < 12) return false;
  let sum = 0;
  let dbl = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = parseInt(digits[i], 10);
    if (dbl) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    dbl = !dbl;
  }
  return sum % 10 === 0;
}

function detectBrand(num: string): string {
  const d = num.replace(/\D/g, "");
  if (/^4/.test(d)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(d)) return "Mastercard";
  if (/^3[47]/.test(d)) return "Amex";
  if (/^6(011|5)/.test(d)) return "Discover";
  return "Card";
}

export async function GET(req: Request) {
  const store = getStore();
  const { searchParams } = new URL(req.url);
  const roomId = searchParams.get("roomId");
  let payments = store.payments;
  if (roomId) payments = payments.filter((p) => p.roomId === roomId);
  return NextResponse.json({ payments });
}

export async function POST(req: Request) {
  const body = (await req.json()) as PaymentBody;
  const store = getStore();
  const room = store.rooms.find((r) => r.id === body.roomId);
  if (!room) {
    return NextResponse.json({ error: "Room not found" }, { status: 404 });
  }
  if (!body.amount || body.amount <= 0) {
    return NextResponse.json(
      { error: "Amount must be greater than 0" },
      { status: 400 }
    );
  }

  let status: PaymentStatus = "completed";
  let cardBrand: string | undefined;
  let cardLast4: string | undefined;

  if (body.method === "card") {
    const num = (body.cardNumber || "").replace(/\D/g, "");
    if (!num) {
      return NextResponse.json(
        { error: "Card number is required" },
        { status: 400 }
      );
    }
    if (!luhnValid(num)) {
      return NextResponse.json(
        { error: "Card number failed validation" },
        { status: 400 }
      );
    }
    if (
      !body.cardExpMonth ||
      !body.cardExpYear ||
      !body.cardCvc ||
      body.cardCvc.length < 3
    ) {
      return NextResponse.json(
        { error: "Card expiration and CVC are required" },
        { status: 400 }
      );
    }
    cardBrand = detectBrand(num);
    cardLast4 = num.slice(-4);
  }

  if (body.method === "check" && !body.checkNumber?.trim()) {
    return NextResponse.json(
      { error: "Check number is required" },
      { status: 400 }
    );
  }

  const payment: Payment = {
    id: `pay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    roomId: room.id,
    roomNumber: room.number,
    guestName: room.guestName || "—",
    amount: Number(body.amount.toFixed(2)),
    method: body.method,
    status,
    cardBrand,
    cardLast4,
    cardholderName: body.cardholderName,
    checkNumber: body.checkNumber,
    reference: body.reference,
    notes: body.notes,
    createdAt: new Date().toISOString(),
    processedBy: body.actor || "front-desk",
  };

  store.payments.unshift(payment);

  // Update room's payment method
  const idx = store.rooms.findIndex((r) => r.id === room.id);
  if (idx !== -1) {
    store.rooms[idx] = { ...store.rooms[idx], paymentMethod: body.method };
  }

  const methodLabel =
    body.method === "card"
      ? `${cardBrand} ••${cardLast4}`
      : body.method.charAt(0).toUpperCase() + body.method.slice(1);

  emitEvent({
    actor: payment.processedBy || "front-desk",
    action: `collected ${formatUSD(payment.amount)} from ${payment.guestName} (room ${payment.roomNumber}) via ${methodLabel}`,
    target: payment.id,
    meta: { paymentId: payment.id },
  });

  return NextResponse.json({ payment });
}
