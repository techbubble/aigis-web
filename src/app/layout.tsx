import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const serif = Instrument_Serif({ variable: "--font-serif", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });

const description = "Telligis reads commercial real estate data and reports and maps what changed, where and when, with a briefing for any area and period.";

export const metadata: Metadata = {
  metadataBase: new URL("https://telligis.com"),
  title: "Telligis · Geographic intelligence for commercial real estate",
  description,
  applicationName: "Telligis",
  openGraph: { type: "website", siteName: "Telligis", title: "Telligis · Geographic intelligence for commercial real estate", description, url: "/" },
  twitter: { card: "summary_large_image", title: "Telligis · Geographic intelligence for commercial real estate", description },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${serif.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-ink text-fog">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
