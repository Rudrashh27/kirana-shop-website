import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ShopProvider } from "@/components/providers/shop-provider";
import { CustomerChrome } from "@/components/layout/customer-chrome";
import { getPublicCatalog } from "@/lib/server-store";
import { SHOP_CONFIG } from "@/lib/shop-config";

const fontSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${SHOP_CONFIG.shopName} — Kirana, Ration & Home Delivery`,
  description: `Neighborhood kirana shop serving ${SHOP_CONFIG.area} since ${SHOP_CONFIG.sinceYear}. Daily groceries, monthly ration packs, and same-day home delivery.`,
  icons: {
    icon: "/logo.svg",
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialCatalog = await getPublicCatalog();

  return (
    <html lang="en" className={fontSans.variable}>
      <body className="font-sans antialiased bg-background text-foreground">
        <ShopProvider initialCatalog={initialCatalog}>
          <CustomerChrome>{children}</CustomerChrome>
        </ShopProvider>
      </body>
    </html>
  );
}
