"use client";

import { useEffect, useState } from "react";
import { formatUSD } from "@/lib/pricing";
import type { Payment } from "@/types";
import { CreditCard, Banknote, FileText, Landmark, MoreHorizontal } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const ICONS = {
  card: CreditCard,
  cash: Banknote,
  check: FileText,
  ach: Landmark,
  other: MoreHorizontal,
};

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const res = await fetch("/api/payments", { cache: "no-store" });
    const data = await res.json();
    setPayments(data.payments);
    setLoading(false);
  };

  useEffect(() => {
    load();
    const es = new EventSource("/api/events");
    es.onmessage = () => load();
    return () => es.close();
  }, []);

  const totalToday = payments
    .filter(
      (p) =>
        new Date(p.createdAt).toDateString() === new Date().toDateString() &&
        p.status === "completed"
    )
    .reduce((s, p) => s + p.amount, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Payments</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          All payments collected at the front desk.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="card p-4">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Collected today
          </div>
          <div className="mt-1 text-2xl font-bold">{formatUSD(totalToday)}</div>
        </div>
        <div className="card p-4">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Total payments
          </div>
          <div className="mt-1 text-2xl font-bold">{payments.length}</div>
        </div>
        <div className="card p-4">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            All-time revenue
          </div>
          <div className="mt-1 text-2xl font-bold">
            {formatUSD(payments.reduce((s, p) => s + p.amount, 0))}
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="border-b border-slate-200 px-4 py-3 text-sm font-semibold dark:border-slate-800">
          Recent transactions
        </div>
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Loading…
          </div>
        ) : payments.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No payments yet. Check a guest in to collect your first payment.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {payments.map((p) => {
              const Icon = ICONS[p.method] || CreditCard;
              return (
                <li
                  key={p.id}
                  className="flex items-center justify-between gap-4 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">
                        {p.guestName}{" "}
                        <span className="font-normal text-slate-500 dark:text-slate-400">
                          · Room {p.roomNumber}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {p.method === "card"
                          ? `${p.cardBrand} ••${p.cardLast4}`
                          : p.method.charAt(0).toUpperCase() + p.method.slice(1)}
                        {p.checkNumber && ` · #${p.checkNumber}`}
                        {p.reference && ` · ${p.reference}`}
                        {" · "}
                        {formatDistanceToNow(new Date(p.createdAt), {
                          addSuffix: true,
                        })}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{formatUSD(p.amount)}</div>
                    <div className="text-xs capitalize text-emerald-600 dark:text-emerald-400">
                      {p.status}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
