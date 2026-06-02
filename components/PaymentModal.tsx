"use client";

import { useEffect, useState } from "react";
import {
  X,
  CreditCard,
  Banknote,
  FileText,
  Landmark,
  MoreHorizontal,
  CheckCircle2,
  AlertCircle,
  Lock,
} from "lucide-react";
import clsx from "clsx";
import { formatUSD } from "@/lib/pricing";
import type { Payment, PaymentMethod } from "@/types";

interface Props {
  open: boolean;
  onClose: () => void;
  roomId: string;
  roomNumber: string;
  guestName: string;
  amountDue: number;
  onPaid?: (payment: Payment) => void;
}

const METHODS: {
  id: PaymentMethod;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "card", label: "Card", icon: CreditCard },
  { id: "cash", label: "Cash", icon: Banknote },
  { id: "check", label: "Check", icon: FileText },
  { id: "ach", label: "ACH / Bank", icon: Landmark },
  { id: "other", label: "Other", icon: MoreHorizontal },
];

export default function PaymentModal({
  open,
  onClose,
  roomId,
  roomNumber,
  guestName,
  amountDue,
  onPaid,
}: Props) {
  const [method, setMethod] = useState<PaymentMethod>("card");
  const [amount, setAmount] = useState<string>(amountDue.toFixed(2));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<Payment | null>(null);

  // Card
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpMonth, setCardExpMonth] = useState("");
  const [cardExpYear, setCardExpYear] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [cardholderName, setCardholderName] = useState(guestName || "");

  // Cash
  const [cashReceived, setCashReceived] = useState<string>("");

  // Check / Other
  const [checkNumber, setCheckNumber] = useState("");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (open) {
      setAmount(amountDue.toFixed(2));
      setCardholderName(guestName || "");
      setError(null);
      setDone(null);
    }
  }, [open, amountDue, guestName]);

  if (!open) return null;

  const formatCard = (v: string) =>
    v
      .replace(/\D/g, "")
      .slice(0, 19)
      .replace(/(.{4})/g, "$1 ")
      .trim();

  const cashChange =
    method === "cash" && cashReceived
      ? Math.max(0, Number(cashReceived) - Number(amount || 0))
      : 0;

  const submit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const body: Record<string, unknown> = {
        roomId,
        amount: Number(amount),
        method,
        notes,
        actor: "front-desk",
      };
      if (method === "card") {
        body.cardNumber = cardNumber.replace(/\s/g, "");
        body.cardExpMonth = cardExpMonth;
        body.cardExpYear = cardExpYear;
        body.cardCvc = cardCvc;
        body.cardholderName = cardholderName;
      } else if (method === "check") {
        body.checkNumber = checkNumber;
      } else if (method === "ach" || method === "other") {
        body.reference = reference;
      }
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Payment failed");
      } else {
        setDone(data.payment);
        onPaid?.(data.payment);
      }
    } catch {
      setError("Network error. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 dark:bg-black/70"
      onClick={onClose}
    >
      <div
        className="card w-full max-w-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-200 p-5 dark:border-slate-800">
          <div>
            <div className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Collect payment
            </div>
            <div className="text-lg font-semibold">
              Room {roomNumber} · {guestName}
            </div>
            <div className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              Amount due {formatUSD(amountDue)}
            </div>
          </div>
          <button onClick={onClose} className="btn-ghost" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>

        {done ? (
          <div className="space-y-4 p-6">
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
              <CheckCircle2 className="h-5 w-5" />
              <div>
                <div className="font-semibold">Payment received</div>
                <div className="text-sm">
                  {formatUSD(done.amount)} via{" "}
                  {done.method === "card"
                    ? `${done.cardBrand} ••${done.cardLast4}`
                    : done.method.charAt(0).toUpperCase() + done.method.slice(1)}
                </div>
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-4 text-sm dark:bg-slate-800/50">
              <Row label="Receipt ID" value={done.id} />
              <Row label="Guest" value={done.guestName} />
              <Row label="Room" value={done.roomNumber} />
              <Row label="Amount" value={formatUSD(done.amount)} />
              <Row
                label="Time"
                value={new Date(done.createdAt).toLocaleString()}
              />
              {done.checkNumber && (
                <Row label="Check #" value={done.checkNumber} />
              )}
              {done.reference && (
                <Row label="Reference" value={done.reference} />
              )}
            </div>
            <div className="flex justify-end gap-2">
              <button className="btn-outline" onClick={() => window.print()}>
                Print receipt
              </button>
              <button className="btn-primary" onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5 p-5">
            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                <AlertCircle className="mt-0.5 h-4 w-4" />
                {error}
              </div>
            )}

            <div>
              <label className="label">Payment method</label>
              <div className="grid grid-cols-5 gap-2">
                {METHODS.map((m) => {
                  const Icon = m.icon;
                  const active = method === m.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() => setMethod(m.id)}
                      className={clsx(
                        "flex flex-col items-center gap-1 rounded-lg border px-2 py-3 text-xs font-medium transition-colors",
                        active
                          ? "border-brand-500 bg-brand-50 text-brand-700 ring-2 ring-brand-200 dark:bg-brand-900/30 dark:text-brand-300 dark:ring-brand-900/40"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="label">Amount</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400">
                  $
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className="input pl-7"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
            </div>

            {method === "card" && (
              <div className="space-y-3">
                <div>
                  <label className="label">Cardholder name</label>
                  <input
                    className="input"
                    value={cardholderName}
                    onChange={(e) => setCardholderName(e.target.value)}
                    placeholder="As shown on card"
                  />
                </div>
                <div>
                  <label className="label">Card number</label>
                  <input
                    className="input font-mono tracking-wider"
                    value={cardNumber}
                    inputMode="numeric"
                    autoComplete="cc-number"
                    onChange={(e) => setCardNumber(formatCard(e.target.value))}
                    placeholder="4242 4242 4242 4242"
                  />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="label">Exp month</label>
                    <input
                      className="input"
                      value={cardExpMonth}
                      maxLength={2}
                      inputMode="numeric"
                      onChange={(e) =>
                        setCardExpMonth(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="MM"
                    />
                  </div>
                  <div>
                    <label className="label">Exp year</label>
                    <input
                      className="input"
                      value={cardExpYear}
                      maxLength={4}
                      inputMode="numeric"
                      onChange={(e) =>
                        setCardExpYear(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="YYYY"
                    />
                  </div>
                  <div>
                    <label className="label">CVC</label>
                    <input
                      className="input"
                      value={cardCvc}
                      maxLength={4}
                      inputMode="numeric"
                      onChange={(e) =>
                        setCardCvc(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="123"
                    />
                  </div>
                </div>
                <div className="flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <Lock className="mt-0.5 h-3 w-3" />
                  <span>
                    Demo mode — card data is validated locally; only the brand
                    and last 4 digits are stored. For production, swap in a
                    Stripe/Square card tokenizer before going live.
                  </span>
                </div>
              </div>
            )}

            {method === "cash" && (
              <div className="space-y-3">
                <div>
                  <label className="label">Cash received</label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400">
                      $
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      className="input pl-7"
                      value={cashReceived}
                      onChange={(e) => setCashReceived(e.target.value)}
                      placeholder={amount}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm dark:bg-slate-800/50">
                  <span className="text-slate-600 dark:text-slate-300">
                    Change due
                  </span>
                  <span className="font-semibold">{formatUSD(cashChange)}</span>
                </div>
              </div>
            )}

            {method === "check" && (
              <div>
                <label className="label">Check number</label>
                <input
                  className="input"
                  value={checkNumber}
                  onChange={(e) => setCheckNumber(e.target.value)}
                  placeholder="e.g. 10432"
                />
              </div>
            )}

            {(method === "ach" || method === "other") && (
              <div>
                <label className="label">Reference</label>
                <input
                  className="input"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder={
                    method === "ach"
                      ? "ACH trace #, wire ref, etc."
                      : "Any reference"
                  }
                />
              </div>
            )}

            <div>
              <label className="label">Notes (optional)</label>
              <input
                className="input"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Tip included, deposit only…"
              />
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
              <div className="text-sm text-slate-500 dark:text-slate-400">
                Charging
              </div>
              <div className="text-xl font-bold">
                {formatUSD(Number(amount || 0))}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button className="btn-outline" onClick={onClose}>
                Cancel
              </button>
              <button
                className="btn-primary"
                disabled={submitting || !amount || Number(amount) <= 0}
                onClick={submit}
              >
                {submitting ? "Processing…" : `Charge ${formatUSD(Number(amount || 0))}`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-0.5">
      <span className="text-slate-500 dark:text-slate-400">{label}</span>
      <span className="font-medium text-slate-900 dark:text-slate-100">
        {value}
      </span>
    </div>
  );
}
