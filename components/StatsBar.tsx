import { ROOM_STATUS_META } from "@/lib/status";
import type { Room, RoomStatus } from "@/types";

const order: RoomStatus[] = [
  "ready",
  "occupied",
  "checked_out",
  "cleaning",
  "maintenance",
  "out_of_order",
];

export default function StatsBar({ rooms }: { rooms: Room[] }) {
  const counts = rooms.reduce<Record<string, number>>((acc, r) => {
    acc[r.status] = (acc[r.status] ?? 0) + 1;
    return acc;
  }, {});
  const total = rooms.length;
  const occupied = counts["occupied"] ?? 0;
  const occupancy = total ? Math.round((occupied / total) * 100) : 0;

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
      <div className="card p-4">
        <div className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Occupancy
        </div>
        <div className="mt-1 text-2xl font-bold">{occupancy}%</div>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {occupied} / {total} rooms
        </div>
      </div>
      {order.map((s) => {
        const meta = ROOM_STATUS_META[s];
        return (
          <div key={s} className="card p-4">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
              {meta.label}
            </div>
            <div className="mt-1 text-2xl font-bold">{counts[s] ?? 0}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              rooms
            </div>
          </div>
        );
      })}
    </div>
  );
}
