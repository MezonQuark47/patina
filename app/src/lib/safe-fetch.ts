import "server-only";

import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

/**
 * Piece metadata points wherever its minter likes, and the server follows it.
 * So only public HTTPS hosts are fetched: no redirects, no private or loopback
 * addresses, a short timeout, and a hard cap on how much is read.
 */
const V4_BLOCKED: [number, number][] = [
  [0x00000000, 8], // this network
  [0x0a000000, 8], // 10/8
  [0x64400000, 10], // carrier-grade NAT
  [0x7f000000, 8], // loopback
  [0xa9fe0000, 16], // link-local, cloud metadata
  [0xac100000, 12], // 172.16/12
  [0xc0000000, 24], // IETF protocol assignments
  [0xc0a80000, 16], // 192.168/16
  [0xc6120000, 15], // benchmarking
  [0xe0000000, 4], // multicast
  [0xf0000000, 4], // reserved
];

function v4Blocked(ip: string) {
  const n = ip.split(".").reduce((acc, part) => (acc << 8) + Number(part), 0) >>> 0;
  return V4_BLOCKED.some(([base, bits]) => n >>> (32 - bits) === base >>> (32 - bits));
}

function blocked(ip: string) {
  if (isIP(ip) === 4) return v4Blocked(ip);
  const v6 = ip.toLowerCase();
  const mapped = v6.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return v4Blocked(mapped[1]);
  return v6 === "::" || v6 === "::1" || /^f[cd]/.test(v6) || /^fe[89ab]/.test(v6) || v6.startsWith("ff");
}

async function publicHost(url: URL) {
  if (url.protocol !== "https:" || url.username || url.password || (url.port && url.port !== "443")) return false;
  const host = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (host === "localhost" || /\.(localhost|local|internal|lan|home)$/.test(host)) return false;
  const addresses = isIP(host) ? [host] : (await lookup(host, { all: true }).catch(() => [])).map((a) => a.address);
  return addresses.length > 0 && !addresses.some(blocked);
}

export async function safeFetch(
  target: string,
  { timeoutMs, maxBytes, accept }: { timeoutMs: number; maxBytes: number; accept: string },
): Promise<{ type: string; body: Uint8Array } | null> {
  let url: URL;
  try {
    url = new URL(target);
  } catch {
    return null;
  }
  if (!(await publicHost(url))) return null;

  const res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(timeoutMs), headers: { accept } }).catch(() => null);
  if (!res || res.status !== 200 || !res.body) return null;
  if (Number(res.headers.get("content-length") ?? 0) > maxBytes) return null;

  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } catch {
    return null;
  }
  const body = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) {
    body.set(c, at);
    at += c.byteLength;
  }
  return { type: res.headers.get("content-type") ?? "", body };
}
