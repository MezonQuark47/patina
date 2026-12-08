import { getHeight, getOpenListings } from "@/chain/server";
import { Hero } from "@/components/landing/Hero";
import { Marks } from "@/components/landing/Marks";
import { Metals } from "@/components/landing/Metals";
import { Settlement } from "@/components/landing/Settlement";
import { Shelf } from "@/components/landing/Shelf";
import { SmoothScroll } from "@/components/landing/SmoothScroll";
import { Colophon } from "@/components/shell/Colophon";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [height, listings] = await Promise.all([getHeight(), getOpenListings().catch(() => [])]);

  return (
    <SmoothScroll>
      <main>
        <Hero height={height} />
        <Marks />
        <Settlement />
        <Metals />
        <Shelf listings={listings} />
      </main>
      <Colophon large />
    </SmoothScroll>
  );
}
