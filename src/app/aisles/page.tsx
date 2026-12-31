"use client";

import React from "react";
import Link from "next/link";
import { AISLES } from "@/lib/catalog";
import { useShop } from "@/components/providers/shop-provider";

export default function AislesIndexPage() {
  const { lang, catalog } = useShop();

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-3 py-6 sm:px-4">
      <div className="rounded-2xl border border-border bg-signboard p-6 text-white shadow-card">
        <h1 className="text-2xl sm:text-3xl font-extrabold">
          {lang === "hi" ? "दुकान के सभी रैक (Aisles)" : "All Shop Aisles"}
        </h1>
        <p className="mt-1 text-sm text-emerald-100">
          {lang === "hi"
            ? "किराना, दाल, तेल, मसाले और मासिक राशन — हर सेक्शन में ताज़ा स्टॉक।"
            : "Browse every rack in our neighborhood kirana store."}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {AISLES.map((aisle) => {
          const count = catalog.filter((p) => p.category === aisle.slug).length;
          return (
            <Link
              key={aisle.slug}
              href={`/aisles/${aisle.slug}`}
              style={{
                backgroundColor: aisle.accentBg,
                borderColor: aisle.accentBorder,
              }}
              className="flex items-center justify-between gap-4 rounded-2xl border-2 p-4 shadow-card transition hover:-translate-y-0.5"
            >
              <div>
                <span className="text-2xl" aria-hidden="true">
                  {aisle.emoji}
                </span>
                <h2 className="mt-1 text-lg font-extrabold text-foreground">
                  {lang === "hi" ? aisle.nameHi : aisle.name}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {lang === "hi" ? aisle.taglineHi : aisle.tagline}
                </p>
                <span className="mt-2 inline-block rounded-full bg-card px-2.5 py-0.5 text-[11px] font-bold text-signboard border border-border">
                  {count} items on shelf →
                </span>
              </div>
              <img
                src={aisle.image}
                alt={aisle.name}
                className="h-20 w-20 shrink-0 object-contain"
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
