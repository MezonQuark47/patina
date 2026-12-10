"use client";

import Link from "next/link";

import { Artwork } from "@/components/piece/Artwork";
import { Popover } from "@/components/shell/Popover";
import type { MyCollection } from "./collections";
import { Chevron } from "./Frame";
import c from "./create.module.css";

/** A collection's first piece, or an empty tile before it has one. */
export function Cover({ collection, size = 96 }: { collection: MyCollection; size?: number }) {
  return collection.cover ? (
    <Artwork meta={collection.cover.meta} address={collection.cover.address} size={size} alt="" />
  ) : (
    <span className={c.blankArt} />
  );
}

function Row({ collection, note }: { collection: MyCollection; note?: string | null }) {
  return (
    <>
      <span className={c.thumb}>
        <Cover collection={collection} />
      </span>
      <span className={c.pickName}>
        <b>{collection.label}</b>
        <small>{note ?? `${collection.nextId} minted`}</small>
      </span>
    </>
  );
}

/**
 * Which of your collections this goes into. A collection that cannot take it
 * right now stays in the list, greyed, with the reason. The last row starts a
 * new collection and comes back here after.
 */
export function CollectionPicker({
  collections,
  value,
  onChange,
  blocked,
  next,
}: {
  collections: MyCollection[];
  value: string | null;
  onChange: (mint: string) => void;
  blocked?: (collection: MyCollection) => string | null;
  next: "mint" | "drop" | "settings";
}) {
  const current = collections.find((col) => col.address === value) ?? null;
  return (
    <Popover
      label="Choose a collection"
      className={c.picker}
      panelClassName={c.pickPanel}
      align="start"
      button={
        <>
          {current ? <Row collection={current} /> : <span className={c.pickPlaceholder}>Choose a collection</span>}
          <Chevron down />
        </>
      }
    >
      {(close) => (
        <div className={c.pickList}>
          {collections.map((col) => {
            const why = blocked?.(col) ?? null;
            return (
              <button
                key={col.address}
                className={c.pickRow}
                data-on={col.address === value}
                disabled={Boolean(why)}
                onClick={() => {
                  onChange(col.address);
                  close();
                }}
              >
                <Row collection={col} note={why} />
              </button>
            );
          })}
          <Link href={`/studio/collection?next=${next}`} className={c.pickNew}>
            <span aria-hidden>+</span>
            Create a new collection
          </Link>
        </div>
      )}
    </Popover>
  );
}
