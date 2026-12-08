import type { Metadata } from "next";

import { Studio } from "@/components/studio/Studio";
import { Colophon } from "@/components/shell/Colophon";
import { PageHead } from "@/components/shell/PageHead";

export const metadata: Metadata = { title: "Studio" };

export default function StudioPage() {
  return (
    <>
      <main>
        <PageHead
          index="02"
          kicker="The studio"
          title={
            <>
              Cast a <em>plate</em>
            </>
          }
        >
          <p>
            Open a collection, then cast pieces into it. A plate is generated from its seed and drawn the same way
            everywhere it appears, so the whole piece fits on-chain. You can also point a piece at your own image.
          </p>
        </PageHead>
        <Studio />
      </main>
      <Colophon />
    </>
  );
}
