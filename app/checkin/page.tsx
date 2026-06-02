"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  NIGHTLY_RATES,
  calcPrice,
  formatUSD,
  RESORT_FEE_PER_NIGHT,
  PET_FEE_PER_NIGHT,
  EXTRA_GUEST_FEE_PER_NIGHT,
  TAX_RATE,
} from "@/lib/pricing";
import type { Room } from "@/types";
import { CheckCircle2, AlertCircle, BedDouble, User, CreditCard } from "lucide-react";
import PaymentModal from "@/components/PaymentModal";

function todayISO(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export default function CheckInPage() {
  const router = useRouter();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [pendingPayment, setPendingPayment] = useState<{
    room: Room;
    amount: number;
  } | null>(null);

  // Form state
  const [roomId, setRoomId] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestCount, setGuestCount] = useState(2);
  const [hasPets, setHasPets] = useState(false);
  const [checkIn, setCheckIn] = useState(todayISO());
  const [checkOut, setCheckOut] = useState(todayISO(1));
  const [paymentMethod, setPaymentMethod] = useState<Room["paymentMethod"]>("card");
  const [notes, setNotes] = useState("");
  const [rateOverride, setRateOverride] = useState<string>("");

  const load = async () => {
    const res = await fetch("/api/rooms", { cache: "no-store" });
    const data = await res.json();
    setRooms(data.rooms);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const availableRooms = useMemo(
    () => rooms.filter((r) => r.status === "ready"),
    [rooms]
  );

  const selectedRoom = rooms.find((r) => r.id === roomId);

  const price = useMemo(() => {
    if (!selectedRoom) return null;
    return calcPrice({
      roomType: selectedRoom.type,
      checkIn,
      checkOut,
      guests: guestCount,
      pets: hasPets,
      nightlyRateOverride: rateOverride ? Number(rateOverride) : undefined,
    });
  }, [selectedRoom, checkIn, checkOut, guestCount, hasPets, rateOverride]);

  const reset = () => {
    setRoomId("");
    setGuestName("");
    setGuestEmail("");
    setGuestPhone("");
    setGuestCount(2);
    setHasPets(false);
    setCheckIn(todayISO());
    setCheckOut(todayISO(1));
    setPaymentMethod("card");
    setNotes("");
    setRateOverride("");
  };

  const submit = async () => {
    setError(null);
    setSuccess(null);
    if (!roomId) return setError("Pick a room.");
    if (!guestName.trim()) return setError("Guest name is required.");
    if (!price || price.nights <= 0)
      return setError("Check-out must be after check-in.");

    setSubmitting(true);
    try {
      const res = await fetch("/api/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId,
          guestName,
          guestEmail,
          guestPhone,
          guestCount,
          hasPets,
          checkIn,
          checkOut,
          paymentMethod,
          notes,
          nightlyRate: rateOverride ? Number(rateOverride) : undefined,
          actor: "front-desk",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Check-in failed.");
      } else {
        setSuccess(
          `Checked in ${data.room.guestName} to room ${data.room.number}. Total ${formatUSD(data.price.total)}.`
        );
        // Open payment modal pre-filled with the total
        setPendingPayment({ room: data.room, amount: data.price.total });
        setPaymentOpen(true);
        reset();
        load();
      }
    } catch (e) {
      setError("Network error. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Guest check-in</h1>
        <p className="text-sm text-slate-500">
          Capture guest details, choose a ready room, and confirm pricing.
        </p>
      </div>

      {success && (
        <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4" />
          <div className="flex-1">{success}</div>
          <button
            onClick={() => router.push("/dashboard")}
            className="font-semibold underline"
          >
            View dashboard
          </button>
        </div>
      )}
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4" />
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Guest info */}
          <section className="card p-5">
            <div className="mb-4 flex items-center gap-2">
              <User className="h-4 w-4 text-brand-600" />
              <h2 className="text-sm font-semibold">Guest information</h2>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="label">Full name *</label>
                <input
                  className="input"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="e.g. Jordan Carter"
                />
              </div>
              <div>
                <label className="label">Email</label>
                <input
                  className="input"
                  type="email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="guest@example.com"
                />
              </div>
              <div>
                <label className="label">Phone</label>
                <input
                  className="input"
                  type="tel"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="(555) 123-4567"
                />
              </div>
              <div>
                <label className="label" htmlFor="guest-count">Guests</label>
                <input
                  id="guest-count"
                  className="input"
                  type="number"
                  min={1}
                  max={6}
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value))}
                />
                <div className="mt-1 text-xs text-slate-500">
                  Extra guests beyond 2: {formatUSD(EXTRA_GUEST_FEE_PER_NIGHT)}/night each
                </div>
              </div>
              <div>
                <label className="label">Pets</label>
                <label className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                  <input
                    type="checkbox"
                    checked={hasPets}
                    onChange={(e) => setHasPets(e.target.checked)}
                  />
                  Pet stay (+{formatUSD(PET_FEE_PER_NIGHT)}/night)
                </label>
              </div>
            </div>
          </section>

          {/* Room + dates */}
          <section className="card p-5">
            <div className="mb-4 flex items-center gap-2">
              <BedDouble className="h-4 w-4 text-brand-600" />
              <h2 className="text-sm font-semibold">Stay details</h2>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="label" htmlFor="room-select">Room *</label>
                {loading ? (
                  <div className="text-sm text-slate-500">Loading rooms…</div>
                ) : availableRooms.length === 0 ? (
                  <div className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
                    No rooms are currently marked Ready. Mark a room Ready from the
                    dashboard first.
                  </div>
                ) : (
                  <select
                    id="room-select"
                    className="input"
                    value={roomId}
                    onChange={(e) => setRoomId(e.target.value)}
                  >
                    <option value="">Choose a ready room…</option>
                    {availableRooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        Room {r.number} — {r.type} ({formatUSD(NIGHTLY_RATES[r.type])}/night)
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div>
                <label className="label" htmlFor="check-in">Check-in *</label>
                <input
                  id="check-in"
                  className="input"
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                />
              </div>
              <div>
                <label className="label" htmlFor="check-out">Check-out *</label>
                <input
                  id="check-out"
                  className="input"
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                />
              </div>
              <div>
                <label className="label">Nightly rate override</label>
                <input
                  className="input"
                  type="number"
                  min={0}
                  step="0.01"
                  value={rateOverride}
                  onChange={(e) => setRateOverride(e.target.value)}
                  placeholder={
                    selectedRoom
                      ? `Default ${formatUSD(NIGHTLY_RATES[selectedRoom.type])}`
                      : "Pick a room first"
                  }
                />
                <div className="mt-1 text-xs text-slate-500">
                  Leave blank to use the standard rate.
                </div>
              </div>
              <div>
                <label className="label" htmlFor="payment-method">Payment</label>
                <select
                  id="payment-method"
                  className="input"
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as Room["paymentMethod"])
                  }
                >
                  <option value="card">Credit / debit card</option>
                  <option value="cash">Cash</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="label">Notes</label>
                <textarea
                  className="input min-h-[70px]"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="ID verified, late arrival expected, special requests…"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Pricing summary */}
        <aside className="lg:col-span-1">
          <div className="card sticky top-20 overflow-hidden">
            <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800">
              <CreditCard className="h-4 w-4 text-brand-600" />
              <div className="text-sm font-semibold">Pricing summary</div>
            </div>
            <div className="p-5">
              {!selectedRoom ? (
                <div className="text-sm text-slate-500">
                  Choose a room to see pricing.
                </div>
              ) : !price || price.nights <= 0 ? (
                <div className="text-sm text-rose-600">
                  Choose valid check-in and check-out dates.
                </div>
              ) : (
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        Room {selectedRoom.number}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {selectedRoom.type}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">
                        {formatUSD(price.nightlyRate)}
                        <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                          {" "}
                          / night
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {price.nights} night{price.nights === 1 ? "" : "s"}
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-200 dark:border-slate-700 pt-3 space-y-1.5">
                    <Row
                      label={`Room (${price.nights} × ${formatUSD(price.nightlyRate)})`}
                      value={formatUSD(price.roomSubtotal)}
                    />
                    <Row
                      label={`Resort fee (${formatUSD(RESORT_FEE_PER_NIGHT)}/night)`}
                      value={formatUSD(price.resortFees)}
                    />
                    {price.petFees > 0 && (
                      <Row
                        label={`Pet fee (${formatUSD(PET_FEE_PER_NIGHT)}/night)`}
                        value={formatUSD(price.petFees)}
                      />
                    )}
                    {price.extraGuestFees > 0 && (
                      <Row
                        label={`Extra guests`}
                        value={formatUSD(price.extraGuestFees)}
                      />
                    )}
                    <Row
                      label="Subtotal"
                      value={formatUSD(price.preTaxTotal)}
                      bold
                    />
                    <Row
                      label={`Tax (${Math.round(TAX_RATE * 100)}%)`}
                      value={formatUSD(price.tax)}
                    />
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-700 pt-3">
                    <div className="text-sm font-semibold">Total due</div>
                    <div className="text-xl font-bold">{formatUSD(price.total)}</div>
                  </div>
                </div>
              )}

              <button
                className="btn-primary mt-5 w-full"
                disabled={submitting || !roomId || !guestName.trim() || !price || price.nights <= 0}
                onClick={submit}
              >
                {submitting ? "Checking in…" : "Confirm check-in & collect payment"}
              </button>
              {pendingPayment && (
                <button
                  className="btn-outline mt-2 w-full"
                  onClick={() => setPaymentOpen(true)}
                >
                  Reopen payment for room {pendingPayment.room.number}
                </button>
              )}
            </div>
          </div>

          {/* Rate sheet */}
          <div className="card mt-4 p-4">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Standard nightly rates
            </div>
            <ul className="space-y-1 text-sm">
              {Object.entries(NIGHTLY_RATES).map(([type, rate]) => (
                <li key={type} className="flex justify-between">
                  <span className="text-slate-700">{type}</span>
                  <span className="font-medium">{formatUSD(rate)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 text-xs text-slate-500">
              Plus {formatUSD(RESORT_FEE_PER_NIGHT)} resort fee / night and {Math.round(TAX_RATE * 100)}% tax.
            </div>
          </div>
        </aside>
      </div>

      <PaymentModal
        open={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        roomId={pendingPayment?.room.id || ""}
        roomNumber={pendingPayment?.room.number || ""}
        guestName={pendingPayment?.room.guestName || ""}
        amountDue={pendingPayment?.amount || 0}
      />
    </div>
  );
}

function Row({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div
      className={`flex justify-between ${
        bold ? "font-semibold text-slate-900 dark:text-slate-100" : "text-slate-600 dark:text-slate-400"
      }`}
    >
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
