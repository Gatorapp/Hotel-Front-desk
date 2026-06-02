import { NextResponse } from "next/server";
import { getStore, subscribe } from "@/lib/store";

export const dynamic = "force-dynamic";

// Server-Sent Events stream for real-time activity updates.
export async function GET() {
  const store = getStore();
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      const send = (data: unknown) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };

      // Initial snapshot
      send({ type: "snapshot", events: store.events.slice(0, 25) });

      const unsubscribe = subscribe((event) => {
        send({ type: "event", event });
      });

      // Heartbeat to keep connection alive behind proxies
      const heartbeat = setInterval(() => {
        controller.enqueue(encoder.encode(`: ping\n\n`));
      }, 15000);

      // Cleanup
      const close = () => {
        clearInterval(heartbeat);
        unsubscribe();
        try {
          controller.close();
        } catch {
          // already closed
        }
      };

      // @ts-ignore - non-standard but works in Node runtime
      controller.signal?.addEventListener?.("abort", close);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
