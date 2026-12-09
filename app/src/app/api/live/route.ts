import { subscribe } from "@/chain/live";
import { allow, tooMany } from "@/lib/limit";

export const dynamic = "force-dynamic";

const encoder = new TextEncoder();

/** Market events as server-sent events, straight off the chain subscription. */
export async function GET(req: Request) {
  if (!allow(req, "live", 30)) return tooMany();

  let stop = () => {};
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      let open = true;
      const send = (text: string) => {
        if (!open) return;
        try {
          controller.enqueue(encoder.encode(text));
        } catch {
          open = false;
        }
      };

      const unsubscribe = subscribe((row) => send(`id: ${row.id}\ndata: ${JSON.stringify(row)}\n\n`));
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
