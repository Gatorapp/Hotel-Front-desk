import RoomGrid from "@/components/RoomGrid";

export default function RoomsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Rooms</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Full property view of all rooms across every floor.
        </p>
      </div>
      <RoomGrid />
    </div>
  );
}
