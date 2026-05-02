import type { Metadata, Viewport } from "next";
import { Unbounded, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { TgProvider } from "@/components/TgProvider";
import { CurrencyProvider } from "@/components/CurrencyProvider";
import { CartProvider } from "@/components/CartProvider";
import { MarqueeTicker } from "@/components/MarqueeTicker";
import { BottomNav } from "@/components/BottomNav";
import { getSettings } from "@/lib/settings";

const display = Unbounded({
  weight: ["700", "800", "900"],
  subsets: ["latin", "cyrillic"],
  variable: "--font-display",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin", "cyrillic"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VOSEM // ВОСЕМЬ",
  description: "SK8 / ARCHIVE / STREETWEAR — V8 store",
  applicationName: "VOSEM",
  openGraph: {
    title: "VOSEM // ВОСЕМЬ",
    description: "SK8 / ARCHIVE / STREETWEAR",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSettings().catch(() => ({
    fxKztToRub: 0.18,
    fxKztToUsd: 0.0021,
    marqueeText: "VOSEM // ВОСЕМЬ // SK8 // ARCHIVE // STREETWEAR",
    contactsText: "Telegram: @vosem_store",
    termsText: "Доставка: 2-4 недели. Оплата: Kaspi.",
  }));

  return (
    <html lang="ru" className={`${display.variable} ${mono.variable}`}>
      <head>
        <script src="https://telegram.org/js/telegram-web-app.js" async />
      </head>
      <body className="grain bg-bg text-fg">
        <TgProvider>
          <CurrencyProvider initialFx={settings}>
            <CartProvider>
              <div className="tg-safe-top">
                <MarqueeTicker text={settings.marqueeText} />
              </div>
              <main className="pb-24">{children}</main>
              <BottomNav />
            </CartProvider>
          </CurrencyProvider>
        </TgProvider>
      </body>
    </html>
  );
}
