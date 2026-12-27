import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const serif = Instrument_Serif({ variable: "--font-serif", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });

const description = "Telligis reads LightBox EDR and ERIS radius reports and prior Phase I/II PDFs, maps findings on the target parcel with ASTM search radii, and writes an ASTM E1527-21 structured REC briefing with click-to-source citations.";

export const metadata: Metadata = {
  metadataBase: new URL("https://telligis.com"),
  title: "Telligis · Phase I ESA workpapers for ASTM E1527-21",
  description,
  applicationName: "Telligis",
  openGraph: { type: "website", siteName: "Telligis", title: "Telligis · Phase I ESA workpapers for ASTM E1527-21", description, url: "/" },
  twitter: { card: "summary_large_image", title: "Telligis · Phase I ESA workpapers for ASTM E1527-21", description },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${serif.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-ink text-fog">
        {children}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
