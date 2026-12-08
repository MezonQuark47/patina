export type PlateParams = { seed: [number, number, number]; warm: number; oxidation: number };

/** Turns any string into the shader inputs. Pure, so traits can be read on the server. */
export function seedFrom(text: string): PlateParams {
  let h = 2166136261;
  const next = () => {
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    h ^= h >>> 13;
    return ((h >>> 0) % 10_000) / 10_000;
  };
  return { seed: [next(), next(), next()], warm: next(), oxidation: 0.42 + next() * 0.46 };
}
