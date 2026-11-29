import type { Metadata, Viewport } from "next";
import { inter, exo2, orbitron } from "@/lib/fonts";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartProvider } from "@/lib/cart";
import "./globals.css";

export const metadata: Metadata = {
  title: "Apex Academy — Creating Opportunities Through Baseball",
  description: "Baseball development in Boston. Hitting, pitching, strength, speed, recruiting — built for the next level.",
  applicationName: "Apex Academy",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/logos/favicon-192.9b516a.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: "/logos/favicon-192.9b516a.png",
  },
  appleWebApp: {
    capable: true,
    title: "Apex Academy",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${exo2.variable} ${orbitron.variable}`}>
      <body>
        <a
          href="#main-content"
          className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-apex bg-apex px-5 py-3 font-display text-label font-bold uppercase tracking-button text-ink no-underline transition-transform duration-(--dur-base) ease-apex focus:translate-y-0"
        >
          Skip to content
        </a>
        <CartProvider>
          <Navbar />
          <div id="main-content" tabIndex={-1} className="flex flex-1 flex-col outline-none">
            {children}
          </div>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
