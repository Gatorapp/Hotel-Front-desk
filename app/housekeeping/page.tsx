import TaskList from "@/components/TaskList";
import ActivityFeed from "@/components/ActivityFeed";

export default function HousekeepingPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Housekeeping</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Coordinate room turnovers and cleaning assignments in real time.
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TaskList type="housekeeping" />
        </div>
        <div className="lg:col-span-1">
          <ActivityFeed />
        </div>
      </div>
    </div>
  );
}
