"use client";

import { useEffect, useState } from "react";
import RoomCard from "./RoomCard";
import RoomDetailModal from "./RoomDetailModal";
import StatsBar from "./StatsBar";
import { ALL_ROOM_STATUSES, ROOM_STATUS_META } from "@/lib/status";
import type { Room, RoomStatus } from "@/types";
import clsx from "clsx";

export default function RoomGrid() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Room | null>(null);
  const [filter, setFilter] = useState<"all" | RoomStatus>("all");

  const load = async () => {
    const res = await fetch("/api/rooms", { cache: "no-store" });
    const data = await res.json();
    setRooms(data.rooms);
    setLoading(false);
  };

  useEffect(() => {
    load();
    const es = new EventSource("/api/events");
    es.onmessage = () => load();
    return () => es.close();
  }, []);

  const filtered =
    filter === "all" ? rooms : rooms.filter((r) => r.status === filter);

  return (
    <div className="space-y-6">
      <StatsBar rooms={rooms} />

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilter("all")}
          className={clsx(
            "rounded-md px-3 py-1.5 text-xs font-medium",
            filter === "all"
              ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
              : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-800"
          )}
        >
          All ({rooms.length})
        </button>
        {ALL_ROOM_STATUSES.map((s) => {
          const meta = ROOM_STATUS_META[s];
          const count = rooms.filter((r) => r.status === s).length;
          return (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={clsx(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium",
                filter === s
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                  : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-800"
              )}
            >
              <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
              {meta.label} ({count})
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="card p-10 text-center text-slate-500 dark:text-slate-400">
          Loading rooms…
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {filtered.map((r) => (
            <RoomCard key={r.id} room={r} onClick={() => setSelected(r)} />
          ))}
        </div>
      )}

      <RoomDetailModal
        room={selected}
        onClose={() => setSelected(null)}
        onUpdated={load}
      />
    </div>
  );
}
