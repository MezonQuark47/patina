import "server-only";

import { CID, MAX_UPLOAD_BYTES, UPLOAD_TYPES } from "./upload-rules";

/**
 * Artwork uploaded through Create goes to IPFS through Pinata, where other
 * marketplaces also pin their creators' files. The browser sends the file
 * straight to Pinata on a signed address that lasts two minutes, so the file
 * never passes through a function (Vercel caps a request at 4.5 MB) and the
 * key never leaves the server.
 */
const UPLOADS = "https://uploads.pinata.cloud/v3";
const SIGNED_FOR_S = 120;

function key() {
  return process.env.PINATA_JWT?.trim() || null;
}

export const uploadsEnabled = () => Boolean(key());

/** A one-off address the browser can post one image to, or null if Pinata refused. */
export async function signedUploadUrl(): Promise<string | null> {
  const jwt = key();
  if (!jwt) return null;
  const res = await fetch(`${UPLOADS}/files/sign`, {
    method: "POST",
    headers: { authorization: `Bearer ${jwt}`, "content-type": "application/json" },
    body: JSON.stringify({
      date: Math.floor(Date.now() / 1000),
      expires: SIGNED_FOR_S,
      network: "public",
      max_file_size: MAX_UPLOAD_BYTES,
      allow_mime_types: UPLOAD_TYPES,
    }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);
  if (!res?.ok) return null;
  const body = await res.json().catch(() => null);
  return typeof body?.data === "string" && body.data.startsWith("https://") ? body.data : null;
}

/** Pins a small JSON document to public IPFS and returns its CID. */
export async function pinJson(doc: unknown, filename: string): Promise<string | null> {
  const jwt = key();
  if (!jwt) return null;
  const form = new FormData();
  form.append("file", new File([JSON.stringify(doc, null, 2)], filename, { type: "application/json" }));
  form.append("network", "public");
  const res = await fetch(`${UPLOADS}/files`, {
    method: "POST",
    headers: { authorization: `Bearer ${jwt}` },
    body: form,
    signal: AbortSignal.timeout(15_000),
  }).catch(() => null);
  if (!res?.ok) return null;
  const cid = (await res.json().catch(() => null))?.data?.cid;
  return typeof cid === "string" && CID.test(cid) ? cid : null;
}
