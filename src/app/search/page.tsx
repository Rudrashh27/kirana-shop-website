"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { MessageCircle, Mic, Phone, Search, Camera } from "lucide-react";
import { useShop } from "@/components/providers/shop-provider";
import { searchCatalog } from "@/lib/voice-parser";
import { buildTelLink, buildWhatsAppLink } from "@/lib/shop-config";
import { ProductCard } from "@/components/shop/product-card";
import { VoiceSearchDialog } from "@/components/search/voice-search-dialog";

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQ = searchParams.get("q") || "";
  const [inputQ, setInputQ] = useState(initialQ);
  const [voiceOpen, setVoiceOpen] = useState(false);

  const { catalog, pincode, pincodeDeliverable, deliveryEta } = useShop();

  const activeQuery = searchParams.get("q") || "";

  const { exact, similar } = useMemo(() => {
    if (!activeQuery.trim()) {
      return { exact: catalog, similar: [] };
    }
    return searchCatalog(activeQuery, catalog);
  }, [activeQuery, catalog]);

  // Frequently bought together & Shopkeeper suggests
  const frequentlyBought = useMemo(() => {
    const ids = new Set<string>();
    for (const item of exact) {
      item.frequentlyBoughtWith?.forEach((fid) => ids.add(fid));
    }
    return catalog.filter(
      (p) => ids.has(p.id) && !exact.some((e) => e.id === p.id)
    );
  }, [exact, catalog]);

  const shopkeeperSuggests = useMemo(
    () =>
      catalog
        .filter((p) => p.featured && !exact.some((e) => e.id === p.id))
        .slice(0, 4),
    [exact, catalog]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(inputQ.trim() ? `/search?q=${encodeURIComponent(inputQ.trim())}` : "/search");
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-3 py-5 sm:px-4">
      {/* Search + Mic Header */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl sm:text-2xl font-extrabold text-foreground">
            {activeQuery ? `Results for "${activeQuery}"` : "Search Whole Kirana Store"}
          </h1>
          <span className="rounded-full bg-trust-light px-3 py-1 text-xs font-bold text-trust">
            {pincodeDeliverable
              ? `Pincode ${pincode}: ${deliveryEta}`
              : `Pincode ${pincode}: Check delivery`}
          </span>
        </div>

        <search>
          <form onSubmit={handleSubmit} className="flex flex-wrap gap-2">
            <div className="flex min-w-[220px] flex-1 items-center rounded-xl border border-border bg-background px-3">
              <Search className="h-4 w-4 text-muted-foreground" />
              <label htmlFor="page-search" className="sr-only">
                Search kirana items
              </label>
              <input
                id="page-search"
                type="search"
                value={inputQ}
                onChange={(e) => setInputQ(e.target.value)}
                placeholder="What do you need? atta, chawal, dal, oil…"
                className="min-h-[46px] w-full bg-transparent px-2.5 text-sm focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setVoiceOpen(true)}
              className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl bg-amber-100 px-4 text-xs font-bold text-amber-950 hover:bg-amber-200"
            >
              <Mic className="h-4 w-4 text-pricetag" />
              Speak / Boliyе
            </button>
            <button
              type="submit"
              className="min-h-[46px] rounded-xl bg-signboard px-5 text-sm font-bold text-white hover:bg-signboard-dark"
            >
              Search
            </button>
          </form>
        </search>
      </div>

      {/* No exact match fallback */}
      {activeQuery && exact.length === 0 && (
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-5 space-y-3">
          <h2 className="text-lg font-extrabold text-foreground">
            No exact match. Ask shopkeeper — we may have it behind the counter
          </h2>
          <p className="text-sm text-muted-foreground">
            Many local spices, loose dals, and regional items are kept behind the counter and not listed online yet.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={buildWhatsAppLink(
                `Namaste, do you have "${activeQuery}" behind the counter?`
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
            >
              <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
            </a>
            <a
              href={buildTelLink()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-signboard bg-white px-4 py-2 text-xs font-bold text-signboard"
            >
              <Phone className="h-4 w-4" /> Call Shop
            </a>
            <button
              type="button"
              onClick={() => setVoiceOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-white px-4 py-2 text-xs font-bold text-foreground"
            >
              <Camera className="h-4 w-4 text-signboard" /> Send voice note / photo of list
            </button>
            <a
              href="/counter"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-signboard px-4 py-2 text-xs font-bold text-white"
            >
              Request this item
            </a>
          </div>
        </div>
      )}

      {/* Group 1: Best match */}
      {exact.length > 0 && (
        <section aria-labelledby="best-match-heading" className="space-y-3">
          <h2 id="best-match-heading" className="text-lg font-extrabold text-foreground">
            {activeQuery ? `Best match (${exact.length})` : `All Shelf Items (${exact.length})`}
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {exact.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Group 2: Other packs / similar */}
      {similar.length > 0 && (
        <section aria-labelledby="similar-heading" className="space-y-3">
          <h2 id="similar-heading" className="text-lg font-extrabold text-foreground">
            Other packs & similar items
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {similar.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Group 3: Frequently bought with this */}
      {frequentlyBought.length > 0 && (
        <section aria-labelledby="freq-heading" className="space-y-3">
          <h2 id="freq-heading" className="text-lg font-extrabold text-foreground">
            Frequently bought with this
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {frequentlyBought.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Group 4: Shopkeeper suggests */}
      {shopkeeperSuggests.length > 0 && (
        <section aria-labelledby="suggests-heading" className="space-y-3">
          <h2 id="suggests-heading" className="text-lg font-extrabold text-foreground">
            Shopkeeper suggests
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {shopkeeperSuggests.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <VoiceSearchDialog open={voiceOpen} onClose={() => setVoiceOpen(false)} />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl p-6 text-sm">Loading shelf search…</div>}>
      <SearchContent />
    </Suspense>
  );
}
