"use client";

import { useEffect, useState } from "react";
import { X, CreditCard } from "lucide-react";
import StatusBadge from "./StatusBadge";
import PaymentModal from "./PaymentModal";
import { ALL_ROOM_STATUSES, ROOM_STATUS_META } from "@/lib/status";
import { formatUSD } from "@/lib/pricing";
import type { Room, RoomStatus, TaskPriority, TaskType } from "@/types";

export default function RoomDetailModal({
  room,
  onClose,
  onUpdated,
}: {
  room: Room | null;
  onClose: () => void;
  onUpdated: () => void;
}) {
  const [draft, setDraft] = useState<Room | null>(room);
  const [saving, setSaving] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskType, setTaskType] = useState<TaskType>("housekeeping");
  const [taskPriority, setTaskPriority] = useState<TaskPriority>("normal");
  const [taskAssignee, setTaskAssignee] = useState("");
  const [payOpen, setPayOpen] = useState(false);

  useEffect(() => {
    setDraft(room);
    setTaskTitle("");
  }, [room]);

  if (!room || !draft) return null;

  const setStatus = (status: RoomStatus) => setDraft({ ...draft, status });

  const save = async () => {
    setSaving(true);
    try {
      await fetch(`/api/rooms/${room.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: draft.status,
          notes: draft.notes,
          guestName: draft.guestName,
          actor: "front-desk",
        }),
      });
      onUpdated();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const createTask = async () => {
    if (!taskTitle.trim()) return;
    setSaving(true);
    try {
      await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: room.id,
          type: taskType,
          title: taskTitle,
          priority: taskPriority,
          assignedTo: taskAssignee || undefined,
          actor: "front-desk",
        }),
      });
      setTaskTitle("");
      setTaskAssignee("");
      onUpdated();
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 p-4 dark:bg-black/70"
      onClick={onClose}
    >
      <div
        className="card w-full max-w-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-200 p-5 dark:border-slate-800">
          <div>
            <div className="text-sm text-slate-500 dark:text-slate-400">
              {room.type}
            </div>
            <div className="text-2xl font-bold">Room {room.number}</div>
            <div className="mt-1">
              <StatusBadge status={draft.status} />
            </div>
          </div>
          <div className="flex items-center gap-2">
            {room.status === "occupied" && room.guestName && (
              <button
                className="btn-primary"
                onClick={() => setPayOpen(true)}
              >
                <CreditCard className="h-4 w-4" />
                Collect{room.totalCharged ? ` ${formatUSD(room.totalCharged)}` : " payment"}
              </button>
            )}
            <button onClick={onClose} className="btn-ghost" aria-label="Close">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-5 p-5">
          <div>
            <label className="label">Status</label>
            <div className="flex flex-wrap gap-2">
              {ALL_ROOM_STATUSES.map((s) => {
                const meta = ROOM_STATUS_META[s];
                const active = draft.status === s;
                return (
                  <button
                    key={s}
                    onClick={() => setStatus(s)}
                    className={`btn-outline ${
                      active ? "ring-2 " + meta.ring : ""
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="label">Guest name</label>
            <input
              className="input"
              value={draft.guestName ?? ""}
              onChange={(e) =>
                setDraft({ ...draft, guestName: e.target.value })
              }
              placeholder="e.g. J. Carter"
            />
          </div>

          <div>
            <label className="label">Room notes</label>
            <textarea
              className="input min-h-[80px]"
              value={draft.notes ?? ""}
              onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
              placeholder="Notes visible to all staff (location, amenities, special requests)…"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button className="btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button className="btn-primary" disabled={saving} onClick={save}>
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>

          <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
            <div className="mb-3 text-sm font-semibold">Create a task</div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="label">Title</label>
                <input
                  className="input"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Replace bathroom lightbulb"
                />
              </div>
              <div>
                <label className="label" htmlFor="task-type-select">Type</label>
                <select
                  id="task-type-select"
                  className="input"
                  value={taskType}
                  onChange={(e) => setTaskType(e.target.value as TaskType)}
                >
                  <option value="housekeeping">Housekeeping</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </div>
              <div>
                <label className="label" htmlFor="task-priority-select">Priority</label>
                <select
                  id="task-priority-select"
                  className="input"
                  value={taskPriority}
                  onChange={(e) =>
                    setTaskPriority(e.target.value as TaskPriority)
                  }
                >
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="label">Assign to (optional)</label>
                <input
                  className="input"
                  value={taskAssignee}
                  onChange={(e) => setTaskAssignee(e.target.value)}
                  placeholder="e.g. Maria"
                />
              </div>
            </div>
            <div className="mt-3 flex justify-end">
              <button
                className="btn-primary"
                disabled={saving || !taskTitle.trim()}
                onClick={createTask}
              >
                Create task
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <PaymentModal
      open={payOpen}
      onClose={() => setPayOpen(false)}
      roomId={room.id}
      roomNumber={room.number}
      guestName={room.guestName || ""}
      amountDue={room.totalCharged || 0}
    />
    </>
  );
}
