export type PieceMeta = {
  name: string | null;
  collection: string | null;
  description: string | null;
  image: string | null;
  /** Seed for a generative plate when the piece has no image of its own. */
  plate: string | null;
  json: string | null;
  attributes: { type: string; value: string }[];
};

const empty: PieceMeta = { name: null, collection: null, description: null, image: null, plate: null, json: null, attributes: [] };
const IMAGE_EXT = /\.(png|jpe?g|gif|webp|avif|svg)(\?.*)?$/i;

/** Patina-minted plates pack everything into the 256-byte URI slot. */
export function plateUri(seed: string, name: string, collection: string) {
  const qs = new URLSearchParams({ n: name, c: collection }).toString();
  const uri = `patina:plate/${seed}?${qs}`;
  if (new TextEncoder().encode(uri).length > 256) throw new Error("Name and collection are too long to fit on-chain");
  return uri;
}

function fromJson(raw: unknown): PieceMeta {
  if (!raw || typeof raw !== "object") return empty;
  const o = raw as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
  return {
    ...empty,
    name: str(o.name),
    collection: str(o.collection) ?? str((o.collection as Record<string, unknown> | undefined)?.name),
    description: str(o.description),
    image: str(o.image) ?? str(o.image_url),
    attributes: Array.isArray(o.attributes)
      ? o.attributes
          .map((a: Record<string, unknown>) => ({ type: String(a.trait_type ?? a.type ?? ""), value: String(a.value ?? "") }))
          .filter((a) => a.type && a.value)
          .slice(0, 24)
      : [],
  };
}

export function parseUri(uri: string): PieceMeta {
  const value = uri.trim();
  if (!value) return empty;

  if (value.startsWith("patina:plate/")) {
    const [path, query = ""] = value.slice("patina:plate/".length).split("?");
    const params = new URLSearchParams(query);
    return { ...empty, plate: path, name: params.get("n"), collection: params.get("c") };
  }

  if (value.startsWith("data:application/json")) {
    const comma = value.indexOf(",");
    const body = value.slice(comma + 1);
    try {
      const text = value.slice(0, comma).includes(";base64") ? atob(body) : decodeURIComponent(body);
      return fromJson(JSON.parse(text));
    } catch {
      return empty;
    }
  }

  if (/^https?:\/\//.test(value)) {
    return IMAGE_EXT.test(value) ? { ...empty, image: value } : { ...empty, json: value };
  }
  if (value.startsWith("ipfs://")) {
    const gateway = `https://ipfs.io/ipfs/${value.slice(7)}`;
    return IMAGE_EXT.test(value) ? { ...empty, image: gateway } : { ...empty, json: gateway };
  }
  return empty;
}

/** A URI's metadata rarely changes, and a host that timed out once is not asked again for a while. */
const fetched = new Map<string, { at: number; value: Promise<PieceMeta> }>();
const METADATA_TTL_MS = 15 * 60_000;

export function resolveMeta(uri: string, fetchTimeoutMs = 2500): Promise<PieceMeta> {
  const meta = parseUri(uri);
  if (!meta.json) return Promise.resolve(meta);
  const hit = fetched.get(uri);
  if (hit && Date.now() - hit.at < METADATA_TTL_MS) return hit.value;
  const value = fetchMeta({ ...meta, json: meta.json }, fetchTimeoutMs);
  fetched.set(uri, { at: Date.now(), value });
  if (fetched.size > 2_000) fetched.delete(fetched.keys().next().value!);
  return value;
}

async function fetchMeta(meta: PieceMeta & { json: string }, fetchTimeoutMs: number): Promise<PieceMeta> {
  try {
    const res = await fetch(meta.json, { signal: AbortSignal.timeout(fetchTimeoutMs), next: { revalidate: 3600 } });
    if (!res.ok) return meta;
    const type = res.headers.get("content-type") ?? "";
    if (type.startsWith("image/")) return { ...meta, image: meta.json };
    return { ...fromJson(await res.json()), json: meta.json };
  } catch {
    return meta;
  }
}
