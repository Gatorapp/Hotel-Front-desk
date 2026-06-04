"use client";

import { useEffect, useState } from "react";
import { Bell, Search } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

export default function TopBar() {
  const [now, setNow] = useState<string>("");

  useEffect(() => {
    const tick = () =>
      setNow(
        new Date().toLocaleString(undefined, {
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
        })
      );
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 bg-white/80 px-6 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <span className="live-dot inline-block h-2 w-2 rounded-full bg-emerald-500" />
          Live
        </div>
        <div className="hidden text-sm text-slate-500 dark:text-slate-400 md:block">
          ·
        </div>
        <div className="hidden text-sm text-slate-500 dark:text-slate-400 md:block">
          {now}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <form role="search" className="relative hidden md:block">
          <label className="sr-only" htmlFor="search-input">
            Search rooms, guests, tasks
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input
            id="search-input"
            name="q"
            type="search"
            placeholder="Search rooms, guests, tasks…"
            className="input w-72 pl-9"
            aria-label="Search rooms, guests, tasks"
          />
        </form>
        <ThemeToggle />
        <button className="btn-ghost relative" aria-label="Notifications">
          <Bell className="h-4 w-4" />
        </button>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-xs font-semibold text-white">
          AP
        </div>
      </div>
    </header>
  );
}
