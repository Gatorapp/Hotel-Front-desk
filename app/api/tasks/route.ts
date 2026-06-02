import { NextResponse } from "next/server";
import { emitEvent, getStore } from "@/lib/store";
import type { Task } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const store = getStore();
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  let tasks = store.tasks;
  if (type) tasks = tasks.filter((t) => t.type === type);
  return NextResponse.json({ tasks });
}

export async function POST(req: Request) {
  const store = getStore();
  const body = (await req.json()) as Partial<Task> & { actor?: string };
  if (!body.roomId || !body.title || !body.type) {
    return NextResponse.json(
      { error: "roomId, title, and type are required" },
      { status: 400 }
    );
  }
  const room = store.rooms.find((r) => r.id === body.roomId);
  const now = new Date().toISOString();
  const task: Task = {
    id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    roomId: body.roomId,
    roomNumber: room?.number ?? "—",
    type: body.type,
    title: body.title,
    description: body.description,
    priority: body.priority ?? "normal",
    status: body.status ?? "open",
    assignedTo: body.assignedTo,
    createdAt: now,
    updatedAt: now,
  };
  store.tasks.unshift(task);
  emitEvent({
    actor: body.actor || "front-desk",
    action: `created ${task.type} task for room ${task.roomNumber}: ${task.title}`,
    target: task.id,
  });
  return NextResponse.json({ task });
}
