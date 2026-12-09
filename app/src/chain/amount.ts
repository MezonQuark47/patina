import { DECIMALS, type Currency } from "./network";

const U64_MAX = (1n << 64n) - 1n;

export function toRaw(value: string, currency: Currency): bigint {
  const decimals = DECIMALS[currency];
  const clean = value.trim().replace(/,/g, "");
  if (!/^\d*(\.\d*)?$/.test(clean) || clean === "" || clean === ".") {
    throw new Error("Enter a number");
  }
  const [whole = "0", frac = ""] = clean.split(".");
  if (frac.length > decimals) {
    throw new Error(`${currency} has ${decimals} decimal places`);
  }
  const raw = BigInt(whole || "0") * 10n ** BigInt(decimals) + BigInt(frac.padEnd(decimals, "0") || "0");
  // Instruction encoders write u64 fields modulo 2^64, so an oversized price would
  // silently wrap to a tiny one on chain.
  if (raw > U64_MAX) throw new Error("That number is too large");
  return raw;
}

export function fromRaw(raw: bigint, currency: Currency, maxFraction = 4): string {
  const decimals = DECIMALS[currency];
  const base = 10n ** BigInt(decimals);
  const whole = raw / base;
  let frac = (raw % base).toString().padStart(decimals, "0").replace(/0+$/, "");

  // Tiny test-network prices would otherwise render as "0".
  if (whole === 0n && frac.length > maxFraction) {
    return `0.${frac}`;
  }
  frac = frac.slice(0, maxFraction).replace(/0+$/, "");
  const grouped = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return frac ? `${grouped}.${frac}` : grouped;
}

export function feeFor(raw: bigint, bps: number): bigint {
  const b = BigInt(bps);
  return (raw / 10_000n) * b + ((raw % 10_000n) * b) / 10_000n;
}
