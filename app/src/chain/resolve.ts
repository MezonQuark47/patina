import "server-only";

import { mediaPath } from "@/lib/media";
import { safeFetch } from "@/lib/safe-fetch";
import { parseJsonDocument, parseUri, type PieceMeta } from "./metadata";

/** A URI's metadata rarely changes, and a host that timed out once is not asked again for a while. */
const fetched = new Map<string, { at: number; value: Promise<PieceMeta> }>();
const METADATA_TTL_MS = 15 * 60_000;
const MAX_JSON_BYTES = 64 * 1024;

const withMedia = (meta: PieceMeta): PieceMeta => ({ ...meta, media: mediaPath(meta.image) });

export function resolveMeta(uri: string, fetchTimeoutMs = 2000): Promise<PieceMeta> {
  const meta = parseUri(uri);
  if (!meta.json) return Promise.resolve(withMedia(meta));
  const hit = fetched.get(uri);
  if (hit && Date.now() - hit.at < METADATA_TTL_MS) return hit.value;
  const value = fetchMeta({ ...meta, json: meta.json }, fetchTimeoutMs).then(withMedia);
  fetched.set(uri, { at: Date.now(), value });
  if (fetched.size > 2_000) fetched.delete(fetched.keys().next().value!);
  return value;
}

async function fetchMeta(meta: PieceMeta & { json: string }, timeoutMs: number): Promise<PieceMeta> {
  const res = await safeFetch(meta.json, { timeoutMs, maxBytes: MAX_JSON_BYTES, accept: "application/json, image/*" });
  if (!res) return meta;
  if (res.type.startsWith("image/")) return { ...meta, image: meta.json };
  return { ...parseJsonDocument(new TextDecoder().decode(res.body)), json: meta.json };
}
