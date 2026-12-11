import type { Metadata } from "next";

import { Colophon } from "@/components/shell/Colophon";
import { ToProfile } from "@/components/vault/ToProfile";

export const metadata: Metadata = { title: "Your profile" };

export default function AccountPage() {
  return (
    <>
      <main style={{ maxWidth: "var(--max)", margin: "0 auto" }}>
        <ToProfile />
      </main>
      <Colophon />
    </>
  );
}
