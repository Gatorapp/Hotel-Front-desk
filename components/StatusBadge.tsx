import clsx from "clsx";
import { ROOM_STATUS_META } from "@/lib/status";
import type { RoomStatus } from "@/types";

export default function StatusBadge({
  status,
  size = "sm",
}: {
  status: RoomStatus;
  size?: "sm" | "md";
}) {
  const meta = ROOM_STATUS_META[status];
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-medium",
        meta.color,
        size === "sm" ? "text-xs" : "text-sm"
      )}
    >
      <span className={clsx("h-1.5 w-1.5 rounded-full", meta.dot)} />
      {meta.label}
    </span>
  );
}
