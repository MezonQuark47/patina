import { subscribe } from "@/chain/live";
import { allow, tooMany } from "@/lib/limit";

export const dynamic = "force-dynamic";
// On a serverless host a stream lives at most this long; the browser reconnects on its own.
export const maxDuration = 300;

const encoder = new TextEncoder();

/** Market events as server-sent events, straight off the chain subscription. */
export async function GET(req: Request) {
  if (!(await allow(req, "live", 30))) return tooMany();

  let send: (text: string) => void = () => {};
  const unsubscribe = subscribe((row) => send(`id: ${row.id}\ndata: ${JSON.stringify(row)}\n\n`));
  if (!unsubscribe) {
    return Response.json({ error: "Too many live connections right now." }, { status: 503, headers: { "retry-after": "30" } });
  }

  let stop = () => {};
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      let open = true;
      send = (text) => {
        if (!open) return;
        try {
          controller.enqueue(encoder.encode(text));
        } catch {
          open = false;
        }
      };
      // Comments keep proxies from closing an idle connection.
      const ping = setInterval(() => send(": ping\n\n"), 20_000);
      stop = () => {
        if (!open) return;
        open = false;
        clearInterval(ping);
        unsubscribe();
        try {
          controller.close();
        } catch {}
      };
      req.signal.addEventListener("abort", stop);
      send("retry: 4000\n\n");
    },
    cancel() {
      stop();
    },
  });

  return new Response(body, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive",
      "x-accel-buffering": "no",
    },
  });
}
