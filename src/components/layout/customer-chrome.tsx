"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { SignboardHeader } from "@/components/layout/signboard-header";
import { ShopFooter } from "@/components/layout/shop-footer";
import { MobileBottomBar } from "@/components/layout/mobile-bottom-bar";
import { TalkToShopWidget } from "@/components/counter/talk-to-shop";

export function CustomerChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isOwnerRoute = pathname.startsWith("/owner");

  if (isOwnerRoute) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <SignboardHeader />
      <main id="main-content" tabIndex={-1} className="flex-1">
        {children}
      </main>
      <ShopFooter />
      <MobileBottomBar />
      <TalkToShopWidget />
    </div>
  );
}
