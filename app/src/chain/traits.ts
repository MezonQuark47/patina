import { seedFrom } from "@/lib/plate-params";

import type { PieceMeta } from "./metadata";

export type Trait = { type: string; value: string };

function band<T>(x: number, edges: number[], labels: T[]): T {
  const i = edges.findIndex((e) => x < e);
  return labels[i === -1 ? labels.length - 1 : i];
}

/** A plate's look is fully determined by its seed, so its traits are too. */
export function plateTraits(seed: string): Trait[] {
  const p = seedFrom(seed);
  const angle = (p.seed[0] - 0.5) * 1.4;
  return [
    { type: "Coverage", value: band(p.oxidation, [0.55, 0.67, 0.78], ["Fresh", "Weathered", "Mottled", "Verdigris"]) },
    { type: "Alloy", value: band(p.warm, [0.33, 0.66], ["Red copper", "Bronze", "Gilded"]) },
    { type: "Grain", value: Math.abs(angle) < 0.15 ? "Level" : angle < 0 ? "Falling" : "Rising" },
    { type: "Bloom", value: band(p.seed[2], [0.33, 0.66], ["Broad", "Medium", "Fine"]) },
  ];
}

export function traitsOf(meta: PieceMeta, address: string): Trait[] {
  if (meta.attributes.length) return meta.attributes;
  if (meta.image) return [];
  return plateTraits(meta.plate ?? address);
}

export type TraitTable = Record<string, Record<string, number>>;

export function tally(all: Trait[][]): TraitTable {
  const table: TraitTable = {};
  for (const traits of all) {
    for (const t of traits) {
      table[t.type] ??= {};
      table[t.type][t.value] = (table[t.type][t.value] ?? 0) + 1;
    }
  }
  return table;
}

/** Sum of inverse frequencies: rarer combinations score higher. */
export function rarityScore(traits: Trait[], table: TraitTable, total: number) {
  return traits.reduce((sum, t) => sum + total / (table[t.type]?.[t.value] ?? total), 0);
}
