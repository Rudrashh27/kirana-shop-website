"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Grid, Home, MessageCircle, Search, ShoppingBasket } from "lucide-react";
import { useShop } from "@/components/providers/shop-provider";
import { t } from "@/lib/i18n";

export function MobileBottomBar() {
  const pathname = usePathname();
  const { lang, basketCount } = useShop();
  const copy = t(lang);

  // Owner area has its own mobile bottom bar
  if (pathname.startsWith("/owner")) return null;

  const items = [
    { href: "/", label: copy.navHome, icon: Home },
    { href: "/aisles", label: copy.navAisles, icon: Grid },
    { href: "/search", label: copy.navSearch, icon: Search },
    { href: "/basket", label: copy.navBasket, icon: ShoppingBasket, badge: basketCount },
    { href: "/counter", label: copy.navTalk, icon: MessageCircle },
  ];

  return (
    <nav
      aria-label="Mobile shop navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-border bg-card/95 backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`relative flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-bold ${
                  active ? "text-signboard bg-muted/60" : "text-muted-foreground"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span className="absolute right-3 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-pricetag px-1 text-[10px] font-extrabold text-white">
                    {item.badge}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
