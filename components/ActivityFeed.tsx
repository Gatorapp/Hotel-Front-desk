"use client";

import { useEffect, useState } from "react";
import type { ActivityEvent } from "@/types";
import { formatDistanceToNow } from "date-fns";

export default function ActivityFeed() {
  const [events, setEvents] = useState<ActivityEvent[]>([]);

  useEffect(() => {
    const es = new EventSource("/api/events");
    es.onmessage = (msg) => {
      try {
        const payload = JSON.parse(msg.data);
        if (payload.type === "snapshot") {
          setEvents(payload.events);
        } else if (payload.type === "event") {
          setEvents((prev) => [payload.event, ...prev].slice(0, 50));
        }
      } catch {
        // ignore
      }
    };
    es.onerror = () => {
      // browser will auto-retry
    };
    return () => es.close();
  }, []);

  return (
    <div className="card flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
        <div className="text-sm font-semibold">Activity</div>
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Real-time
        </div>
      </div>
      <ul className="flex-1 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
        {events.length === 0 && (
          <li className="p-4 text-sm text-slate-500 dark:text-slate-400">
            Waiting for activity…
          </li>
        )}
        {events.map((e) => (
          <li key={e.id} className="px-4 py-3">
            <div className="text-sm text-slate-800 dark:text-slate-200">
              <span className="font-medium text-slate-900 dark:text-slate-100">
                {e.actor}
              </span>{" "}
              {e.action}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {formatDistanceToNow(new Date(e.timestamp), { addSuffix: true })}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
