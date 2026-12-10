/**
 * Collection names are free text, so a copycat only has to look close enough:
 * "Harb0ur Bells", "HARBOUR-BELLS", "Harbour Bells Official". Names are reduced
 * to a skeleton (case, accents, look-alike characters and filler words gone)
 * and compared with a small edit allowance that grows with the name's length.
 */
const CONFUSABLE: Record<string, string> = {
  "0": "o",
  "1": "l",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "8": "b",
  "@": "a",
  $: "s",
  "|": "l",
  "!": "l",
  i: "l",
  "а": "a",
  "е": "e",
  "о": "o",
  "р": "p",
  "с": "c",
  "у": "y",
  "х": "x",
  "і": "l",
  "ο": "o",
  "α": "a",
  "ν": "v",
};

const FILLER = /\b(the|official|collection|nft|nfts|club|genesis|og|by)\b/g;

export function nameKey(name: string): string {
  const folded = name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(FILLER, " ");
  let out = "";
  for (const ch of folded) out += CONFUSABLE[ch] ?? ch;
  return out
    .replace(/rn/g, "m")
    .replace(/vv/g, "w")
    .replace(/[^a-z0-9]/g, "");
}

function distance(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const keep = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = keep;
    }
  }
  return row[b.length];
}

export function looksAlike(a: string, b: string) {
  const x = nameKey(a);
  const y = nameKey(b);
  if (x.length < 3 || y.length < 3) return false;
  if (x === y) return true;
  const allowed = Math.min(x.length, y.length) >= 10 ? 2 : Math.min(x.length, y.length) >= 5 ? 1 : 0;
  return distance(x, y) <= allowed;
}
