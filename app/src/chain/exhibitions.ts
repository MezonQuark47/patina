import "server-only";

import { EXHIBITIONS, type Exhibition } from "@/content/exhibitions";
import { getCollection, type CollectionItem } from "./server";

export type HungRoom = Exhibition["rooms"][number] & { name: string | null; items: CollectionItem[] };
export type HungExhibition = Omit<Exhibition, "rooms"> & { rooms: HungRoom[]; count: number; cover: CollectionItem | null };

/** An exhibition with its rooms filled from the chain: current owners, prices and auctions included. */
export async function getExhibition(slug: string): Promise<HungExhibition | null> {
  const show = EXHIBITIONS.find((e) => e.slug === slug);
  if (!show) return null;
  const rooms = await Promise.all(
    show.rooms.map(async (room) => {
      const detail = await getCollection(room.collection).catch(() => null);
      const all = detail?.items ?? [];
      const items = room.pieces
        ? room.pieces.map((name) => all.find((i) => i.meta.name === name)).filter((i): i is CollectionItem => Boolean(i))
        : [...all].sort((a, b) => Number(a.id) - Number(b.id));
      return { ...room, name: detail?.name ?? null, items };
    }),
  );
  const count = rooms.reduce((n, r) => n + r.items.length, 0);
  return { ...show, rooms, count, cover: rooms.find((r) => r.items.length)?.items[0] ?? null };
}

export async function getExhibitions(): Promise<HungExhibition[]> {
  const shows = await Promise.all(EXHIBITIONS.map((e) => getExhibition(e.slug)));
  return shows.filter((s): s is HungExhibition => s !== null).sort((a, b) => b.opens.localeCompare(a.opens));
}
