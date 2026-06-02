import type { ActivityEvent, Payment, Room, Task } from "@/types";

// In-memory store. Replace with a real database (Postgres/Prisma, Supabase, etc.) for production.
// We keep this on globalThis so Next.js dev hot-reload doesn't wipe state.

type Store = {
  rooms: Room[];
  tasks: Task[];
  payments: Payment[];
  events: ActivityEvent[];
  subscribers: Set<(event: ActivityEvent) => void>;
};

const g = globalThis as unknown as { __lodgedesk_store?: Store };

function seedRooms(): Room[] {
  const now = new Date().toISOString();
  const types: Room["type"][] = ["Single", "Double", "Queen", "King", "Suite"];
  const statuses: Room["status"][] = [
    "occupied",
    "occupied",
    "ready",
    "ready",
    "cleaning",
    "checked_out",
    "maintenance",
    "ready",
    "occupied",
    "ready",
  ];
  const rooms: Room[] = [];
  let i = 0;
  for (let floor = 1; floor <= 2; floor++) {
    for (let n = 1; n <= 10; n++) {
      const number = `${floor}${n.toString().padStart(2, "0")}`;
      const status = statuses[i % statuses.length];
      rooms.push({
        id: `room-${number}`,
        number,
        floor,
        type: types[i % types.length],
        status,
        guestName:
          status === "occupied"
            ? ["J. Carter", "M. Nguyen", "R. Patel", "S. Brooks", "K. Alvarez"][i % 5]
            : undefined,
        checkIn: status === "occupied" ? now : undefined,
        checkOut:
          status === "occupied"
            ? new Date(Date.now() + 86400000).toISOString()
            : undefined,
        notes:
          status === "maintenance"
            ? "AC not cooling — reported by guest"
            : status === "cleaning"
            ? "Standard turnover"
            : "",
        lastUpdated: now,
        updatedBy: "system",
      });
      i++;
    }
  }
  return rooms;
}

function seedTasks(rooms: Room[]): Task[] {
  const now = new Date().toISOString();
  const tasks: Task[] = [];
  rooms
    .filter((r) => r.status === "cleaning" || r.status === "checked_out")
    .forEach((r, idx) => {
      tasks.push({
        id: `task-hk-${r.number}`,
        roomId: r.id,
        roomNumber: r.number,
        type: "housekeeping",
        title: `Turn over room ${r.number}`,
        description: "Strip beds, restock amenities, full bathroom clean.",
        priority: idx === 0 ? "high" : "normal",
        status: r.status === "cleaning" ? "in_progress" : "open",
        assignedTo: r.status === "cleaning" ? "Maria" : undefined,
        createdAt: now,
        updatedAt: now,
      });
    });
  rooms
    .filter((r) => r.status === "maintenance")
    .forEach((r) => {
      tasks.push({
        id: `task-mt-${r.number}`,
        roomId: r.id,
        roomNumber: r.number,
        type: "maintenance",
        title: `Fix AC in room ${r.number}`,
        description: "Guest reported the AC is blowing warm air.",
        priority: "urgent",
        status: "open",
        assignedTo: "Dave",
        createdAt: now,
        updatedAt: now,
      });
    });
  return tasks;
}

function createStore(): Store {
  const rooms = seedRooms();
  const tasks = seedTasks(rooms);
  return {
    rooms,
    tasks,
    payments: [],
    events: [
      {
        id: `evt-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: "system",
        action: "seeded",
        target: "lodgedesk",
      },
    ],
    subscribers: new Set(),
  };
}

export function getStore(): Store {
  if (!g.__lodgedesk_store) {
    g.__lodgedesk_store = createStore();
  }
  return g.__lodgedesk_store;
}

export function emitEvent(event: Omit<ActivityEvent, "id" | "timestamp">) {
  const store = getStore();
  const full: ActivityEvent = {
    ...event,
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
  };
  store.events.unshift(full);
  if (store.events.length > 200) store.events.length = 200;
  store.subscribers.forEach((cb) => {
    try {
      cb(full);
    } catch {
      // ignore
    }
  });
  return full;
}

export function subscribe(cb: (event: ActivityEvent) => void) {
  const store = getStore();
  store.subscribers.add(cb);
  return () => store.subscribers.delete(cb);
}
