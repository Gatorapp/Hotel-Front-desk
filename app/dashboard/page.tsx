import RoomGrid from "@/components/RoomGrid";
import ActivityFeed from "@/components/ActivityFeed";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Front desk dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Live room board · click any room to update status, add notes, or create a task.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RoomGrid />
        </div>
        <div className="lg:col-span-1">
          <ActivityFeed />
        </div>
      </div>
    </div>
  );
}
