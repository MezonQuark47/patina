import s from "./Avatar.module.css";

/** Three soft colours picked from the address, so every account is recognisable without a picture. */
function hues(address: string) {
  let h = 2166136261;
  for (let i = 0; i < address.length; i++) {
    h ^= address.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const a = (h >>> 0) % 360;
  return [a, (a + 70 + ((h >>> 9) % 60)) % 360, (a + 190 + ((h >>> 17) % 50)) % 360];
}

export function Avatar({ address, size = 28 }: { address: string; size?: number }) {
  const [a, b, c] = hues(address);
  return (
    <span
      className={s.avatar}
      aria-hidden
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 30% 28%, hsl(${a} 80% 86%), transparent 60%), radial-gradient(circle at 75% 70%, hsl(${b} 70% 72%), transparent 62%), linear-gradient(135deg, hsl(${c} 55% 80%), hsl(${a} 45% 62%))`,
      }}
    />
  );
}
