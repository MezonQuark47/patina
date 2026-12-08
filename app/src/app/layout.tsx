import type { Metadata } from "next";
import { Familjen_Grotesk, Fragment_Mono, Libre_Caslon_Display, Libre_Caslon_Text } from "next/font/google";

import { Masthead } from "@/components/shell/Masthead";
import { Providers } from "@/components/shell/Providers";
import "./globals.css";

const display = Libre_Caslon_Display({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const caslon = Libre_Caslon_Text({
  weight: ["400", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-caslon",
});
const text = Familjen_Grotesk({ subsets: ["latin"], variable: "--font-text" });
const mono = Fragment_Mono({ weight: "400", subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: { default: "Patina — a market for things that keep their marks", template: "%s · Patina" },
  description:
    "Patina is an NFT market on Thru. List, buy and mint pieces priced in THRU or THRUSD, settled in a single transaction.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${caslon.variable} ${text.variable} ${mono.variable}`}>
      <body>
        <Providers>
          <Masthead />
          {children}
        </Providers>
      </body>
    </html>
  );
}
