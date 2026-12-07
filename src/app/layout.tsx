import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/piazzolla/opsz.css";
import "@fontsource-variable/piazzolla/opsz-italic.css";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HideOnAdmin } from "@/components/HideOnAdmin";
import { siteUrl } from "@/lib/format";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "irlandinsider.de – Irland durch meine Augen", template: "%s · irlandinsider.de" },
  description: "Persönliche Reiseberichte, Fotos, Lieblingsorte und praktische Tipps für Irland – ein privates Reiseportal über die grüne Insel.",
  openGraph: { type: "website", locale: "de_DE", siteName: "irlandinsider.de" },
};

export const viewport: Viewport = {
  themeColor: "#0c3039",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body className="min-h-dvh">
        <a href="#inhalt" className="sr-only z-[100] rounded bg-atlantic px-4 py-2 text-mist focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Zum Inhalt springen
        </a>
        <Header />
        <div id="inhalt">{children}</div>
        <HideOnAdmin>
          <Footer />
        </HideOnAdmin>
      </body>
    </html>
  );
}
