import type { RoomStatus, TaskPriority, TaskStatus } from "@/types";

export const ROOM_STATUS_META: Record<
  RoomStatus,
  { label: string; color: string; ring: string; dot: string }
> = {
  occupied: {
    label: "Occupied",
    color: "bg-blue-100 text-blue-800 border-blue-200",
    ring: "ring-blue-300",
    dot: "bg-blue-500",
  },
  checked_out: {
    label: "Checked out",
    color: "bg-amber-100 text-amber-800 border-amber-200",
    ring: "ring-amber-300",
    dot: "bg-amber-500",
  },
  cleaning: {
    label: "Cleaning",
    color: "bg-purple-100 text-purple-800 border-purple-200",
    ring: "ring-purple-300",
    dot: "bg-purple-500",
  },
  ready: {
    label: "Ready",
    color: "bg-emerald-100 text-emerald-800 border-emerald-200",
    ring: "ring-emerald-300",
    dot: "bg-emerald-500",
  },
  maintenance: {
    label: "Maintenance",
    color: "bg-rose-100 text-rose-800 border-rose-200",
    ring: "ring-rose-300",
    dot: "bg-rose-500",
  },
  out_of_order: {
    label: "Out of order",
    color: "bg-slate-200 text-slate-700 border-slate-300",
    ring: "ring-slate-300",
    dot: "bg-slate-500",
  },
};

export const ALL_ROOM_STATUSES: RoomStatus[] = [
  "ready",
  "occupied",
  "checked_out",
  "cleaning",
  "maintenance",
  "out_of_order",
];

export const PRIORITY_META: Record<TaskPriority, { label: string; color: string }> = {
  low: { label: "Low", color: "bg-slate-100 text-slate-700" },
  normal: { label: "Normal", color: "bg-blue-100 text-blue-700" },
  high: { label: "High", color: "bg-amber-100 text-amber-700" },
  urgent: { label: "Urgent", color: "bg-rose-100 text-rose-700" },
};

export const TASK_STATUS_META: Record<TaskStatus, { label: string; color: string }> = {
  open: { label: "Open", color: "bg-slate-100 text-slate-700" },
  in_progress: { label: "In progress", color: "bg-blue-100 text-blue-700" },
  done: { label: "Done", color: "bg-emerald-100 text-emerald-700" },
};
