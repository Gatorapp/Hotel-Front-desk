import { NextResponse } from "next/server";
import { emitEvent, getStore } from "@/lib/store";
import type { Task } from "@/types";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const store = getStore();
  const idx = store.tasks.findIndex((t) => t.id === params.id);
  if (idx === -1)
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  const body = (await req.json()) as Partial<Task> & { actor?: string };
  const prev = store.tasks[idx];
  const updated: Task = {
    ...prev,
    ...body,
    updatedAt: new Date().toISOString(),
    completedAt:
      body.status === "done"
        ? new Date().toISOString()
        : prev.completedAt,
  };
  store.tasks[idx] = updated;
  emitEvent({
    actor: body.actor || "staff",
    action: `updated task "${updated.title}" → ${updated.status}`,
    target: updated.id,
  });
  return NextResponse.json({ task: updated });
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const store = getStore();
  const idx = store.tasks.findIndex((t) => t.id === params.id);
  if (idx === -1)
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  const [removed] = store.tasks.splice(idx, 1);
  emitEvent({
    actor: "staff",
    action: `deleted task "${removed.title}"`,
    target: removed.id,
  });
  return NextResponse.json({ ok: true });
}
