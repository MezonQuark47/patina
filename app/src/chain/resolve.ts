import "server-only";

import { firstMirror } from "@/lib/ipfs";
import { mediaPath } from "@/lib/media";
import { safeFetch } from "@/lib/safe-fetch";
import { parseJsonDocument, parseUri, type PieceMeta } from "./metadata";

/**
 * A URI's metadata rarely changes, so a document is kept for a while once read.
 * One that could not be read is asked for again after a minute: IPFS gateways
 * often answer late the first time.
 */
const fetched = new Map<string, { until: number; value: Promise<PieceMeta> }>();
const METADATA_TTL_MS = 15 * 60_000;
const RETRY_AFTER_MS = 60_000;
const MAX_JSON_BYTES = 64 * 1024;

const withMedia = (meta: PieceMeta): PieceMeta => ({ ...meta, media: mediaPath(meta.image) });

export function resolveMeta(uri: string, fetchTimeoutMs = 2000): Promise<PieceMeta> {
  const meta = parseUri(uri);
  if (!meta.json) return Promise.resolve(withMedia(meta));
  const hit = fetched.get(uri);
  if (hit && Date.now() < hit.until) return hit.value;

  const entry = { until: Date.now() + METADATA_TTL_MS, value: Promise.resolve(meta) };
  entry.value = fetchMeta({ ...meta, json: meta.json }, fetchTimeoutMs).then((found) => {
    if (!found) entry.until = Date.now() + RETRY_AFTER_MS;
    return withMedia(found ?? meta);
  });
  fetched.set(uri, entry);
  if (fetched.size > 2_000) fetched.delete(fetched.keys().next().value!);
  return entry.value;
}

/** The document at `json`, or null when no host answered with one. */
async function fetchMeta(meta: PieceMeta & { json: string }, timeoutMs: number): Promise<PieceMeta | null> {
  return firstMirror(meta.json, async (url, signal) => {
    const res = await safeFetch(url, {
      timeoutMs,
      maxBytes: MAX_JSON_BYTES,
      // Arweave's gateway answers any request that lists JSON with its own JSON
      // description of the upload, even for an image, so nothing is asked for by name.
      accept: "*/*",
      signal,
      typeOnly: (type) => type.startsWith("image/"),
    });
    if (!res) return null;
    // A metadata address that turns out to be the image itself.
    if (res.type.startsWith("image/")) return { ...meta, image: meta.json };
    const doc = parseJsonDocument(new TextDecoder().decode(res.body));
    // A gateway's error page is not the document; another mirror may still have it.
    return doc.name || doc.image || doc.description ? { ...doc, json: meta.json } : null;
  });
}
