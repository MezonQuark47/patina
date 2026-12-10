/** A Thru address in its printed form: "ta" and 44 base64url characters. */
export const isAddress = (value: string) => /^ta[A-Za-z0-9_-]{44}$/.test(value);

/** Splits pasted text into unique addresses, and says what it could not read. */
export function parseAddresses(text: string) {
  const words = text.split(/[\s,;]+/).filter(Boolean);
  return { good: [...new Set(words.filter(isAddress))], bad: words.filter((w) => !isAddress(w)) };
}
