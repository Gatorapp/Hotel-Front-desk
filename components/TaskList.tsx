"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { PRIORITY_META, TASK_STATUS_META } from "@/lib/status";
import type { Task, TaskStatus, TaskType } from "@/types";
import { Check, Loader2, Trash2, RotateCcw } from "lucide-react";

export default function TaskList({ type }: { type?: TaskType }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | TaskStatus>("all");

  const load = async () => {
    const qs = type ? `?type=${type}` : "";
    const res = await fetch(`/api/tasks${qs}`, { cache: "no-store" });
    const data = await res.json();
    setTasks(data.tasks);
    setLoading(false);
  };

  useEffect(() => {
    load();
    const es = new EventSource("/api/events");
    es.onmessage = () => load();
    return () => es.close();
  }, [type]);

  const update = async (id: string, body: Partial<Task>) => {
    await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, actor: "staff" }),
    });
    load();
  };

  const remove = async (id: string) => {
    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    load();
  };

  const filtered = tasks.filter((t) =>
    filter === "all" ? true : t.status === filter
  );

  if (loading) {
    return (
      <div className="card flex items-center justify-center p-10 text-slate-500 dark:text-slate-400">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading tasks…
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 p-4 dark:border-slate-800">
        <div className="text-sm font-semibold">
          {type
            ? type === "housekeeping"
              ? "Housekeeping queue"
              : "Maintenance queue"
            : "All tasks"}{" "}
          <span className="ml-1 font-normal text-slate-500 dark:text-slate-400">
            ({filtered.length})
          </span>
        </div>
        <div className="flex gap-1">
          {(["all", "open", "in_progress", "done"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={clsx(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                filter === f
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              )}
            >
              {f === "all" ? "All" : TASK_STATUS_META[f].label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          No tasks match this filter.
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {filtered.map((t) => (
            <li
              key={t.id}
              className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    Room {t.roomNumber}
                  </span>
                  <span
                    className={clsx(
                      "rounded-md px-2 py-0.5 text-xs font-medium",
                      PRIORITY_META[t.priority].color
                    )}
                  >
                    {PRIORITY_META[t.priority].label}
                  </span>
                  <span
                    className={clsx(
                      "rounded-md px-2 py-0.5 text-xs font-medium",
                      TASK_STATUS_META[t.status].color
                    )}
                  >
                    {TASK_STATUS_META[t.status].label}
                  </span>
                  {t.assignedTo && (
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      · {t.assignedTo}
                    </span>
                  )}
                </div>
                <div className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                  {t.title}
                </div>
                {t.description && (
                  <div className="text-sm text-slate-600 dark:text-slate-300">
                    {t.description}
                  </div>
                )}
              </div>
              <div className="flex shrink-0 gap-2">
                {t.status !== "in_progress" && t.status !== "done" && (
                  <button
                    className="btn-outline"
                    onClick={() => update(t.id, { status: "in_progress" })}
                  >
                    Start
                  </button>
                )}
                {t.status !== "done" ? (
                  <button
                    className="btn-primary"
                    onClick={() => update(t.id, { status: "done" })}
                  >
                    <Check className="h-4 w-4" /> Done
                  </button>
                ) : (
                  <button
                    className="btn-outline"
                    onClick={() => update(t.id, { status: "open" })}
                  >
                    <RotateCcw className="h-4 w-4" /> Reopen
                  </button>
                )}
                <button
                  className="btn-ghost text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                  onClick={() => remove(t.id)}
                  title="Delete task"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
