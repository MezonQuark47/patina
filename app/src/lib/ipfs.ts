import "server-only";

/**
 * Public IPFS gateways throttle and stall often (ipfs.io turns away most
 * requests from servers with a 429), so a file on IPFS is asked of several at
 * once and the first good answer wins. The site's own Pinata gateway, when it
 * is set, serves the files uploaded through Create without delay.
 */
const PUBLIC_GATEWAYS = ["https://ipfs.io", "https://ipfs.filebase.io", "https://gateway.pinata.cloud"];

function gateways() {
  const own = (process.env.PINATA_GATEWAY ?? "").trim().replace(/^https:\/\//, "").replace(/\/+$/, "");
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(own) ? [`https://${own}`, ...PUBLIC_GATEWAYS] : PUBLIC_GATEWAYS;
}

/** The /ipfs/… part of an address on a path-style or subdomain gateway, or null. */
export function ipfsPath(url: string): string | null {
  const path = url.match(/^https:\/\/[^/]+(\/ipfs\/[^?#]+)$/)?.[1];
  if (path) return path;
  const sub = url.match(/^https:\/\/([a-z0-9]{40,})\.ipfs\.[^/?#]+(\/[^?#]*)?$/i);
  return sub ? `/ipfs/${sub[1]}${sub[2] && sub[2] !== "/" ? sub[2] : ""}` : null;
}

/** The address itself first, then the same file on every gateway. */
export function mirrors(url: string): string[] {
  const path = ipfsPath(url);
  return path ? [...new Set([url, ...gateways().map((g) => g + path)])] : [url];
}

/**
 * Asks every mirror at once and keeps the first answer `read` accepts; the
 * others are cut off then, so a slow gateway does not keep downloading.
 */
export async function firstMirror<T>(url: string, read: (url: string, signal: AbortSignal) => Promise<T | null>): Promise<T | null> {
  const stop = new AbortController();
  try {
    return await Promise.any(
      mirrors(url).map(async (u) => {
        const value = await read(u, stop.signal);
        if (value === null) throw new Error("no answer");
        return value;
      }),
    );
  } catch {
    return null;
  } finally {
    stop.abort();
  }
}
