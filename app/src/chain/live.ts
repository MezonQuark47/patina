import "server-only";

import { Filter, FilterParamValue, type ChainEvent } from "@thru/sdk";
import { createThruClient } from "@thru/sdk/client";
import { encodeSignature } from "@thru/sdk/helpers";

import { PROGRAM, RPC_URL } from "./network";
import { decodeEvent, forgetEvent, pieceOf, type ActivityRow } from "./server";

export type LiveRow = ActivityRow & { id: string };
type Listener = (row: LiveRow) => void;

type Hub = {
  listeners: Set<Listener>;
  running: AbortController | null;
  idle: ReturnType<typeof setTimeout> | null;
  seen: Set<string>;
};

const thru = createThruClient({ baseUrl: RPC_URL, apiKey: process.env.THRU_API_KEY });

// One subscription for the whole process, however many tabs are listening.
const hub: Hub = ((globalThis as { __patinaLive?: Hub }).__patinaLive ??= {
  listeners: new Set(),
  running: null,
  idle: null,
  seen: new Set(),
});

/** How long the chain subscription outlives its last listener, so a page reload does not reconnect it. */
const LINGER_MS = 60_000;
/** Roughly how long after an event the accounts it changed read back new. */
const SETTLE_MS = 2_500;

// The stream filter cannot see payload size, so the size check happens in decodeEvent.
const filter = () =>
  new Filter({
    expression: "event.program.value == params.address",
    params: { address: FilterParamValue.pubkey(PROGRAM.market) },
  });

async function handle(event: ChainEvent) {
  const e = event.payload ? decodeEvent(event.payload) : null;
  if (!e || hub.seen.has(event.id)) return;
  hub.seen.add(event.id);
  if (hub.seen.size > 2_000) hub.seen.clear();

  // Drop what the event changed before anyone is told, so a refresh it triggers reads fresh state.
  forgetEvent(e.nft, e.actor);
  const piece = await pieceOf(e.nft).catch(() => null);
  const row: LiveRow = {
    ...e,
    id: event.id,
    signature: event.transactionSignature ? encodeSignature(event.transactionSignature) : "",
    slot: String(event.slot ?? ""),
    at: event.blockTimestampNs ? Number(event.blockTimestampNs / 1_000_000n) : Date.now(),
    piece,
  };
  for (const listener of hub.listeners) listener(row);
  // Events can land a moment before account reads see the change; drop whatever got cached in that gap.
  setTimeout(() => forgetEvent(e.nft, e.actor), SETTLE_MS);
}

async function run(control: AbortController) {
  let wait = 1_000;
  while (!control.signal.aborted) {
    try {
      for await (const { event } of thru.events.stream({ filter: filter(), signal: control.signal })) {
        wait = 1_000;
        await handle(event).catch(() => undefined);
      }
    } catch {
      // Dropped or refused; reconnect below unless we were asked to stop.
    }
    if (control.signal.aborted) return;
    await new Promise((r) => setTimeout(r, wait));
    wait = Math.min(wait * 2, 15_000);
  }
}

/** Open event streams one process will hold; past this, new ones are turned away. */
export const MAX_LISTENERS = 500;

export function subscribe(listener: Listener): (() => void) | null {
  if (hub.listeners.size >= MAX_LISTENERS) return null;
  hub.listeners.add(listener);
  if (hub.idle) {
    clearTimeout(hub.idle);
    hub.idle = null;
  }
  if (!hub.running) {
    const control = new AbortController();
    hub.running = control;
    run(control).finally(() => {
      if (hub.running === control) hub.running = null;
    });
  }

  return () => {
    hub.listeners.delete(listener);
    if (hub.listeners.size || hub.idle) return;
    hub.idle = setTimeout(() => {
      hub.idle = null;
      if (hub.listeners.size) return;
      hub.running?.abort();
      hub.running = null;
    }, LINGER_MS);
  };
}
