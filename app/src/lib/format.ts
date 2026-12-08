export const short = (address: string, head = 5, tail = 4) =>
  address.length > head + tail + 1 ? `${address.slice(0, head)}…${address.slice(-tail)}` : address;

export const slot = (value: string | bigint) => Number(value).toLocaleString("en-US");

/** Catalogue numbers read better than base64 addresses on a label. */
export function accession(mint: string, id: string | bigint) {
  let h = 0;
  for (let i = 0; i < mint.length; i++) h = (h * 31 + mint.charCodeAt(i)) >>> 0;
  return `PT·${(h % 900 + 100).toString()}·${String(id).padStart(3, "0")}`;
}
