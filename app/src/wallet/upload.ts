import { MAX_UPLOAD_BYTES, UPLOAD_TYPES } from "@/lib/upload-rules";

export type UploadStage = "image" | "details";

export type UploadDetails = {
  name: string;
  description: string;
  collection: string;
  attributes: { trait_type: string; value: string }[];
};

/** Why a picked file cannot be uploaded, or null when it can. */
export function uploadProblem(file: File): string | null {
  if (!UPLOAD_TYPES.includes(file.type)) return "Pick a PNG, JPEG, GIF, WebP or AVIF image.";
  if (file.size > MAX_UPLOAD_BYTES) return `That image is ${(file.size / 1024 / 1024).toFixed(1)} MB; the limit is ${MAX_UPLOAD_BYTES / 1024 / 1024} MB.`;
  return null;
}

async function step(body: object): Promise<Record<string, unknown>> {
  const res = await fetch("/api/upload", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof json.error === "string" ? json.error : "The upload did not go through. Try again.");
  return json;
}

/**
 * Puts the image on IPFS, then the piece's metadata pointing at it, and
 * returns the ipfs:// address to mint with. The image goes from the browser
 * straight to Pinata on an address the server signed.
 */
export async function uploadArtwork(
  file: File,
  details: UploadDetails,
  onStage: (stage: UploadStage) => void,
): Promise<string> {
  const problem = uploadProblem(file);
  if (problem) throw new Error(problem);

  onStage("image");
  const { url } = await step({ kind: "file" });
  const form = new FormData();
  form.append("file", file);
  form.append("network", "public");
  const res = await fetch(String(url), { method: "POST", body: form }).catch(() => null);
  const cid = res?.ok ? (await res.json().catch(() => null))?.data?.cid : null;
  if (typeof cid !== "string") throw new Error("The image did not upload. Check your connection and try again.");

  onStage("details");
  const { uri } = await step({ kind: "metadata", image: `ipfs://${cid}`, ...details });
  if (typeof uri !== "string" || !uri.startsWith("ipfs://")) throw new Error("The details did not save. Try again.");
  return uri;
}
