import type { Metadata } from "next";

import { Colophon } from "@/components/shell/Colophon";
import { PageHead } from "@/components/shell/PageHead";
import { StudioHome } from "@/components/studio/StudioHome";

export const metadata: Metadata = { title: "Create" };

export default function CreatePage() {
  return (
    <>
      <PageHead title="Create">
        <p>Make a collection and mint into it, or launch a drop that collectors mint from themselves. Everything you create belongs to your wallet.</p>
      </PageHead>
      <main style={{ maxWidth: "var(--max)", margin: "0 auto" }}>
        <StudioHome />
      </main>
      <Colophon />
    </>
  );
}
