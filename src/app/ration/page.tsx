"use client";

import React, { useState } from "react";
import { Camera, Check, ClipboardList, MessageCircle, Mic, ShoppingBasket } from "lucide-react";
import { useShop } from "@/components/providers/shop-provider";
import { buildWhatsAppLink } from "@/lib/shop-config";
import { VoiceSearchDialog } from "@/components/search/voice-search-dialog";

export default function MonthlyRationPage() {
  const { catalog, addToBasket, lang } = useShop();
  const [selectedIds, setSelectedIds] = useState<Record<string, number>>({
    "atta-5kg": 2,
    "rice-5kg": 1,
    "toor-dal-1kg": 2,
    "oil-1l": 2,
    "sugar-1kg": 2,
    "tea-500g": 1,
  });
  const [customNotes, setCustomNotes] = useState("");
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [addedAll, setAddedAll] = useState(false);

  const stapleItems = catalog.filter((p) => p.category !== "monthly-ration");
  const readyPacks = catalog.filter((p) => p.category === "monthly-ration");

  const toggleItem = (id: string) => {
    setSelectedIds((prev) => {
      const copy = { ...prev };
      if (copy[id]) delete copy[id];
      else copy[id] = 1;
      return copy;
    });
  };

  const setItemQty = (id: string, qty: number) => {
    setSelectedIds((prev) => {
      if (qty <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: qty };
    });
  };

  const estimatedTotal = Object.entries(selectedIds).reduce((sum, [id, q]) => {
    const p = catalog.find((c) => c.id === id);
    return sum + (p ? p.price * q : 0);
  }, 0);

  const handleAddListToBasket = () => {
    for (const [id, qty] of Object.entries(selectedIds)) {
      const p = catalog.find((c) => c.id === id);
      if (p && p.stockStatus !== "out_of_stock") {
        addToBasket(p, qty);
      }
    }
    setAddedAll(true);
    setTimeout(() => setAddedAll(false), 2000);
  };

  const whatsappRationText = [
    "Namaste, here is my Monthly Ration List:",
    ...Object.entries(selectedIds).map(([id, qty]) => {
      const p = catalog.find((c) => c.id === id);
      return p ? `• ${p.name} (${p.unit}) × ${qty}` : "";
    }),
    customNotes ? `Extra items: ${customNotes}` : "",
    photoName ? `Handwritten list photo: ${photoName}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div className="mx-auto max-w-6xl space-y-7 px-3 py-6 sm:px-4">
      <div className="rounded-2xl border-2 border-signboard/30 bg-signboard p-6 text-white shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-saffron px-3 py-0.5 text-xs font-extrabold text-saffron-foreground">
              <ClipboardList className="h-3.5 w-3.5" /> Ghar ka Stock
            </span>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold">
              {lang === "hi" ? "मासिक राशन काउंटर" : "Monthly Ration Counter"}
            </h1>
            <p className="mt-1 text-sm text-emerald-100">
              Aapki list, hamari zimmedari — tick items below, speak your list, or upload your handwritten paper parchi.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setVoiceOpen(true)}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-saffron px-4 py-2 text-xs font-extrabold text-saffron-foreground"
            >
              <Mic className="h-4 w-4" /> Speak your ration list
            </button>
            <label className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20">
              <Camera className="h-4 w-4" />
              <span>{photoName ? `Photo: ${photoName}` : "Upload photo of handwritten list"}</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setPhotoName(f.name);
                }}
              />
            </label>
          </div>
        </div>
      </div>

      {/* Ready Ration Packs */}
      <section className="space-y-3">
        <h2 className="text-xl font-extrabold">Ready Monthly Ration Packs</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {readyPacks.map((pack) => (
            <div
              key={pack.id}
              className="flex items-center justify-between gap-4 rounded-2xl border-2 border-emerald-300 bg-card p-4 shadow-card"
            >
              <div className="flex items-center gap-3">
                <img src={pack.image} alt={pack.name} className="h-20 w-20 object-contain" />
                <div>
                  <span className="rounded bg-saffron-light px-2 py-0.5 text-[11px] font-bold text-saffron-foreground">
                    Save ₹{pack.mrp - pack.price}
                  </span>
                  <h3 className="mt-1 text-base font-extrabold">{pack.name}</h3>
                  <p className="text-xs text-muted-foreground">{pack.description}</p>
                  <p className="mt-1 text-base font-black text-pricetag">
                    ₹{pack.price}{" "}
                    <span className="text-xs font-normal text-muted-foreground line-through">
                      ₹{pack.mrp}
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => addToBasket(pack, 1)}
                className="min-h-[44px] shrink-0 rounded-xl bg-signboard px-4 py-2 text-xs font-bold text-white"
              >
                + Add Kit
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Monthly Ration Builder */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-8">
          <h2 className="text-xl font-extrabold">Build Your Custom Ration List</h2>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {stapleItems.map((item) => {
              const qty = selectedIds[item.id] || 0;
              const oos = item.stockStatus === "out_of_stock";
              return (
                <div
                  key={item.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border p-3 ${
                    qty > 0 ? "border-signboard bg-emerald-50/70" : "border-border bg-card"
                  }`}
                >
                  <label className="flex items-center gap-2.5 min-w-0 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={qty > 0}
                      disabled={oos}
                      onChange={() => toggleItem(item.id)}
                      className="h-5 w-5 accent-signboard shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="block truncate text-sm font-bold">{item.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {item.unit} · ₹{item.price} {oos ? "(Out of stock)" : ""}
                      </span>
                    </div>
                  </label>

                  {qty > 0 && (
                    <select
                      aria-label={`Quantity for ${item.name}`}
                      value={qty}
                      onChange={(e) => setItemQty(item.id, Number(e.target.value))}
                      className="min-h-[38px] rounded-lg border border-border bg-white px-2 text-xs font-bold"
                    >
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n}>{n} ×</option>
                      ))}
                    </select>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Summary Card */}
        <aside className="rounded-2xl border-2 border-border bg-card p-5 shadow-card lg:col-span-4 h-fit space-y-4">
          <h2 className="text-lg font-extrabold">Your Ration Summary</h2>
          <p className="text-xs text-muted-foreground">
            {Object.keys(selectedIds).length} items selected · Estimated Bill:{" "}
            <strong className="text-base text-pricetag">₹{estimatedTotal}</strong>
          </p>

          <div>
            <label htmlFor="ration-notes" className="block text-xs font-bold mb-1">
              Extra loose items / notes (e.g. 250g jeera, 1kg besan)
            </label>
            <textarea
              id="ration-notes"
              rows={3}
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              placeholder="Write anything else from your kitchen parchi…"
              className="w-full rounded-xl border border-border bg-background p-2.5 text-sm"
            />
          </div>

          <button
            type="button"
            onClick={handleAddListToBasket}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-signboard px-4 py-3 text-sm font-extrabold text-white hover:bg-signboard-dark"
          >
            {addedAll ? (
              <>
                <Check className="h-4 w-4" /> Added to Basket!
              </>
            ) : (
              <>
                <ShoppingBasket className="h-4 w-4" /> Add List to Basket (₹{estimatedTotal})
              </>
            )}
          </button>

          <a
            href={buildWhatsAppLink(whatsappRationText)}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white"
          >
            <MessageCircle className="h-4 w-4" /> Send Ration List on WhatsApp
          </a>
        </aside>
      </div>

      <VoiceSearchDialog open={voiceOpen} onClose={() => setVoiceOpen(false)} />
    </div>
  );
}
