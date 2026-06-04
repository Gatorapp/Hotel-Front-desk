"use client";

import clsx from "clsx";
import { ROOM_STATUS_META } from "@/lib/status";
import type { Room } from "@/types";
import StatusBadge from "./StatusBadge";
import { User, Clock } from "lucide-react";

export default function RoomCard({
  room,
  onClick,
}: {
  room: Room;
  onClick?: () => void;
}) {
  const meta = ROOM_STATUS_META[room.status];
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Open room ${room.number} details`}
      title={`Room ${room.number} — ${room.type}`}
      className={clsx(
        "card group relative flex w-full flex-col gap-2 p-4 text-left transition-all hover:shadow-md focus-visible:ring-2 focus-visible:ring-offset-2",
        meta.ring
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Room
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-50">
            {room.number}
          </div>
        </div>
        <StatusBadge status={room.status} />
      </div>

      <div className="text-xs text-slate-500 dark:text-slate-400">
        {room.type}
      </div>

      {room.guestName && (
        <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
          <User className="h-3 w-3" aria-hidden />
          <span className="truncate" title={room.guestName}>
            {room.guestName}
          </span>
        </div>
      )}

      {room.checkOut && room.status === "occupied" && (
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <Clock className="h-3 w-3" />
          <span>
            Check-out{" "}
            {new Date(room.checkOut).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })}
          </span>
        </div>
      )}

      {room.notes && (
        <div
          className="mt-1 line-clamp-2 rounded-md bg-slate-50 px-2 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300"
          title={room.notes}
        >
          {room.notes}
        </div>
      )}
    </button>
  );
}
