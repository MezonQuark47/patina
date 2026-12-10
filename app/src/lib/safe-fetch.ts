import "server-only";

import { lookup } from "node:dns/promises";
import { request } from "node:https";
import type { LookupFunction } from "node:net";
import { isIP } from "node:net";

/**
 * Piece metadata points wherever its minter likes, and the server follows it.
 * So only public HTTPS hosts are fetched: no private or loopback addresses
 * (redirects included), a short timeout, and a hard cap on how much is read.
 *
 * The host is resolved once, checked, and the connection is made to exactly
 * that address. Resolving again at connect time would let a domain answer with
 * a public address for the check and a private one for the request.
 */
const V4_BLOCKED: [number, number][] = [
  [0x00000000, 8], // this network
  [0x0a000000, 8], // 10/8
  [0x64400000, 10], // carrier-grade NAT
  [0x7f000000, 8], // loopback
  [0xa9fe0000, 16], // link-local, cloud metadata
  [0xac100000, 12], // 172.16/12
  [0xc0000000, 24], // IETF protocol assignments
  [0xc0000200, 24], // TEST-NET-1
  [0xc0a80000, 16], // 192.168/16
  [0xc6120000, 15], // benchmarking
  [0xc6336400, 24], // TEST-NET-2
  [0xcb007100, 24], // TEST-NET-3
  [0xe0000000, 4], // multicast
  [0xf0000000, 4], // reserved, broadcast
];

function v4Number(ip: string) {
  return ip.split(".").reduce((acc, part) => acc * 256 + Number(part), 0) >>> 0;
}

function v4Blocked(n: number) {
  return V4_BLOCKED.some(([base, bits]) => n >>> (32 - bits) === base >>> (32 - bits));
}

/** Eight 16-bit groups, whatever shorthand the address was written in. */
function v6Groups(ip: string): number[] | null {
  let text = ip.toLowerCase().split("%")[0];
  const dotted = text.match(/(\d+\.\d+\.\d+\.\d+)$/);
  if (dotted) {
    const n = v4Number(dotted[1]);
    text = text.slice(0, -dotted[1].length) + `${(n >>> 16).toString(16)}:${(n & 0xffff).toString(16)}`;
  }
  const [head, tail] = text.split("::");
  const parse = (part: string | undefined) => (part ? part.split(":").map((g) => parseInt(g, 16)) : []);
  const a = parse(head);
  const b = parse(tail);
  const fill = tail === undefined ? 0 : 8 - a.length - b.length;
  const groups = [...a, ...Array(Math.max(0, fill)).fill(0), ...b];
  return groups.length === 8 && groups.every((g) => Number.isInteger(g) && g >= 0 && g <= 0xffff) ? groups : null;
}

function v6Blocked(ip: string) {
  const g = v6Groups(ip);
  if (!g) return true;
  const embedded = (hi: number, lo: number) => v4Blocked(((hi << 16) | lo) >>> 0);
  const zeros = (n: number) => g.slice(0, n).every((x) => x === 0);

  if (g.every((x) => x === 0)) return true; // ::
  if (zeros(7) && g[7] === 1) return true; // ::1
  if (zeros(5) && g[5] === 0xffff) return embedded(g[6], g[7]); // ::ffff:a.b.c.d, in any spelling
  if (zeros(6)) return true; // ::a.b.c.d, deprecated IPv4-compatible
  if (g[0] === 0x64 && g[1] === 0xff9b) return true; // NAT64 can reach private IPv4
  if (g[0] === 0x2002) return embedded(g[1], g[2]); // 6to4
  if ((g[0] & 0xfe00) === 0xfc00) return true; // unique local
  if ((g[0] & 0xffc0) === 0xfe80) return true; // link-local
  if ((g[0] & 0xff00) === 0xff00) return true; // multicast
  if (g[0] === 0x2001 && g[1] === 0x0db8) return true; // documentation
  return false;
}

export function isBlockedAddress(ip: string) {
  const family = isIP(ip);
  if (family === 4) return v4Blocked(v4Number(ip));
  if (family === 6) return v6Blocked(ip);
  return true;
}

/** The one public address to connect to, or null when the host is not allowed. */
async function publicAddress(url: URL): Promise<{ address: string; family: number } | null> {
  if (url.protocol !== "https:" || url.username || url.password || (url.port && url.port !== "443")) return null;
  const host = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (host === "localhost" || /\.(localhost|local|internal|lan|home|arpa)$/.test(host)) return null;
  const found = isIP(host) ? [{ address: host, family: isIP(host) }] : await lookup(host, { all: true }).catch(() => []);
  if (!found.length || found.some((a) => isBlockedAddress(a.address))) return null;
  return found[0];
}

type Options = {
  timeoutMs: number;
  maxBytes: number;
  accept: string;
  signal?: AbortSignal;
  /** Answers of a type this accepts come back at once without their body, whatever their size. */
  typeOnly?: (type: string) => boolean;
};
type Fetched = { type: string; body: Uint8Array };

/** Arweave and some gateways answer with a redirect; each hop is checked like the first. */
const MAX_REDIRECTS = 3;

export async function safeFetch(target: string, { timeoutMs, ...rest }: Options): Promise<Fetched | null> {
  const deadline = Date.now() + timeoutMs;
  let next = target;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    let url: URL;
    try {
      url = new URL(next);
    } catch {
      return null;
    }
    const left = deadline - Date.now();
    if (left <= 0 || rest.signal?.aborted) return null;
    const answer = await fetchOnce(url, { ...rest, timeoutMs: left });
    if (!answer || "body" in answer) return answer;
    next = answer.location;
  }
  return null;
}

async function fetchOnce(url: URL, { timeoutMs, maxBytes, accept, signal, typeOnly }: Options): Promise<Fetched | { location: string } | null> {
  const pinned = await publicAddress(url);
  if (!pinned) return null;

  const pin: LookupFunction = (_host, options, callback) => {
    if (options && typeof options === "object" && "all" in options && options.all) {
      callback(null, [{ address: pinned.address, family: pinned.family }]);
    } else {
      callback(null, pinned.address, pinned.family);
    }
  };

  return new Promise((resolve) => {
    let settled = false;
    const done = (value: Fetched | { location: string } | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      signal?.removeEventListener("abort", cancel);
      resolve(value);
    };
    const cancel = () => {
      req.destroy();
      done(null);
    };

    const req = request(
      url,
      { method: "GET", headers: { accept, "user-agent": "patina-metadata" }, lookup: pin, timeout: timeoutMs },
      (res) => {
        const status = res.statusCode ?? 0;
        // A redirect is handed back rather than followed here, so the next
        // address goes through the same public-address check.
        if ([301, 302, 303, 307, 308].includes(status) && res.headers.location) {
          res.resume();
          req.destroy();
          try {
            return done({ location: new URL(res.headers.location, url).toString() });
          } catch {
            return done(null);
          }
        }
        const type = String(res.headers["content-type"] ?? "");
        if (status === 200 && typeOnly?.(type)) {
          res.resume();
          req.destroy();
          return done({ type, body: new Uint8Array() });
        }
        if (status !== 200 || Number(res.headers["content-length"] ?? 0) > maxBytes) {
          res.resume();
          req.destroy();
          return done(null);
        }
        const chunks: Buffer[] = [];
        let size = 0;
        res.on("data", (chunk: Buffer) => {
          size += chunk.byteLength;
          if (size > maxBytes) {
            req.destroy();
            return done(null);
          }
          chunks.push(chunk);
        });
        res.on("end", () => done({ type, body: new Uint8Array(Buffer.concat(chunks)) }));
        res.on("error", () => done(null));
      },
    );
    const timer = setTimeout(cancel, timeoutMs);
    signal?.addEventListener("abort", cancel, { once: true });
    req.on("error", () => done(null));
    req.on("timeout", cancel);
    req.end();
  });
}
