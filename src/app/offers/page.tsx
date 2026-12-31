"use client";

import React from "react";
import { useShop } from "@/components/providers/shop-provider";
import { ProductCard } from "@/components/shop/product-card";
import { SHOP_CONFIG } from "@/lib/shop-config";

export default function OffersPage() {
  const { catalog } = useShop();
  const discounted = catalog.filter((p) => p.mrp > p.price);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-3 py-6 sm:px-4">
      <div className="kirana-chalkboard rounded-2xl p-6 text-white">
        <span className="rounded bg-saffron px-2.5 py-0.5 text-xs font-black uppercase text-saffron-foreground">
          Aaj ka Offer
        </span>
        <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-amber-200">
          Today&apos;s Kirana Offers & Ration Savings
        </h1>
        <div className="mt-4 grid gap-3 sm:grid-cols-3 text-sm">
          <div className="rounded-xl border border-white/15 bg-white/5 p-3">
            <strong className="text-saffron block">Code: RATION50</strong>
            ₹50 off on ₹999+ monthly ration basket
          </div>
          <div className="rounded-xl border border-white/15 bg-white/5 p-3">
            <strong className="text-saffron block">Code: KIRANA25</strong>
            ₹25 off on ₹499+ grocery basket
          </div>
          <div className="rounded-xl border border-white/15 bg-white/5 p-3">
            <strong className="text-saffron block">Free Scooter Delivery</strong>
            On all orders ₹{SHOP_CONFIG.freeDeliveryThreshold}+
          </div>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold">Items Below MRP Today</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {discounted.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
