"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Barcode, Mic, Save, Scale, ShieldAlert } from "lucide-react";
import { OwnerShell, useOwnerSession } from "@/components/owner/owner-shell";
import { useShop } from "@/components/providers/shop-provider";
import { parseVoiceTranscript } from "@/lib/voice-parser";
import { Product, ShelfLocation, StockRecord } from "@/lib/types";

const LOCATIONS: ShelfLocation[] = [
  "Atta & Rice rack",
  "Dal shelf",
  "Oil & Ghee shelf",
  "Masala rack",
  "Dairy fridge",
  "Snacks rack",
  "Storage room/godown",
  "Counter",
  "Other",
];

export default function OwnerStockPage() {
  const session = useOwnerSession();
  const { catalog, refreshCatalog } = useShop();

  const [products, setProducts] = useState<Product[]>([]);
  const [stock, setStock] = useState<StockRecord[]>([]);
  const [showOnlyXLeft, setShowOnlyXLeft] = useState(true);
  const [voiceText, setVoiceText] = useState("");
  const [barcodeInput, setBarcodeInput] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadSnapshot = useCallback(async () => {
    const res = await fetch("/api/stock", { cache: "no-store" });
    const d = await res.json();
    if (d.products) setProducts(d.products);
    if (d.stock) setStock(d.stock);
    if (typeof d.showOnlyXLeft === "boolean") setShowOnlyXLeft(d.showOnlyXLeft);
  }, []);

  useEffect(() => {
    loadSnapshot();
  }, [loadSnapshot]);

  const handleSingleSave = async (st: StockRecord) => {
    const res = await fetch("/api/stock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        updates: [
          {
            productId: st.productId,
            quantity: st.quantity,
            location: st.location,
            lowStockThreshold: st.lowStockThreshold,
            source: "manual",
            confidence: "confirmed",
            updatedBy: session.name,
          },
        ],
      }),
    });
    if (res.ok) {
      await loadSnapshot();
      await refreshCatalog();
      setStatusMsg(`Saved stock for ${st.productId} (Updated by ${session.name})`);
    }
  };

  const handleToggleOnlyXLeft = async (next: boolean) => {
    setShowOnlyXLeft(next);
    await fetch("/api/stock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ showOnlyXLeft: next }),
    });
    await refreshCatalog();
  };

  const handleVoiceStockApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!voiceText.trim()) return;
    const parsed = parseVoiceTranscript(voiceText, catalog);
    const updates = parsed
      .filter((p) => p.matchedProduct)
      .map((p) => ({
        productId: p.matchedProduct!.id,
        quantity: p.countMultiplier,
        source: "voice",
        confidence: "confirmed",
        updatedBy: session.name,
      }));
    if (updates.length === 0) {
      setStatusMsg("Could not match spoken items — try 'atta five kilo 6 packet, oil 1 litre 3 bottle'.");
      return;
    }
    await fetch("/api/stock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ updates }),
    });
    await loadSnapshot();
    await refreshCatalog();
    setStatusMsg(`Voice stock updated ${updates.length} items (by ${session.name}).`);
    setVoiceText("");
  };

  const handleBarcodeLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const found = products.find((p) => p.barcode === barcodeInput.trim());
    if (!found) {
      setStatusMsg(`No item found for barcode ${barcodeInput}. Try 8901725121112 (Atta 5kg).`);
      return;
    }
    const existing = stock.find((s) => s.productId === found.id);
    if (existing) {
      handleSingleSave({ ...existing, quantity: existing.quantity + 1 });
      setBarcodeInput("");
    }
  };

  return (
    <OwnerShell
      title="Shop Stock (Dukaan ka Stock)"
      subtitle="Packets, loose sacks, thresholds, voice stock & barcode fallbacks"
    >
      {session.role === "staff" && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-bold text-amber-950">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          Staff mode: you can update shelf counts & run Shelf Checks, but only the Owner can change prices or delete items.
        </div>
      )}

      {statusMsg && (
        <div role="status" className="rounded-xl border border-emerald-400 bg-emerald-50 p-3 text-xs font-bold text-signboard">
          ✓ {statusMsg}
        </div>
      )}

      {/* Owner Settings + Voice / Barcode Fallbacks */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Setting: Show Only X left */}
        <div className="rounded-xl border border-border bg-card p-4 shadow-card space-y-2">
          <p className="text-xs font-extrabold uppercase text-signboard">
            Customer Visibility Setting
          </p>
          <label className="flex items-center justify-between gap-2 text-sm font-bold cursor-pointer">
            <span>Show &ldquo;Only X left&rdquo; to customers</span>
            <input
              type="checkbox"
              checked={showOnlyXLeft}
              disabled={session.role !== "owner"}
              onChange={(e) => handleToggleOnlyXLeft(e.target.checked)}
              className="h-5 w-5 accent-signboard"
            />
          </label>
          <p className="text-[11px] text-muted-foreground">
            Exact godown counts are never shown to customers; only low-stock warnings if enabled.
          </p>
        </div>

        {/* Speak Stock Fallback */}
        <form
          onSubmit={handleVoiceStockApply}
          className="rounded-xl border border-border bg-card p-4 shadow-card space-y-2"
        >
          <label htmlFor="voice-stock" className="flex items-center gap-1.5 text-xs font-extrabold uppercase text-signboard">
            <Mic className="h-4 w-4 text-pricetag" /> Speak / Type Stock Update
          </label>
          <div className="flex gap-2">
            <input
              id="voice-stock"
              value={voiceText}
              onChange={(e) => setVoiceText(e.target.value)}
              placeholder="e.g. atta 5 kg 6 packet, oil 1 L 3"
              className="min-h-[40px] flex-1 rounded-lg border border-border bg-background px-2.5 text-xs"
            />
            <button
              type="submit"
              className="min-h-[40px] rounded-lg bg-signboard px-3 text-xs font-bold text-white"
            >
              Apply
            </button>
          </div>
        </form>

        {/* Scan Barcode Fallback */}
        <form
          onSubmit={handleBarcodeLookup}
          className="rounded-xl border border-border bg-card p-4 shadow-card space-y-2"
        >
          <label htmlFor="barcode-stock" className="flex items-center gap-1.5 text-xs font-extrabold uppercase text-signboard">
            <Barcode className="h-4 w-4" /> Scan Barcode (+1 unit)
          </label>
          <div className="flex gap-2">
            <input
              id="barcode-stock"
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
              placeholder="Scan or enter 8901725121112"
              className="min-h-[40px] flex-1 rounded-lg border border-border bg-background px-2.5 text-xs"
            />
            <button
              type="submit"
              className="min-h-[40px] rounded-lg bg-muted px-3 text-xs font-bold hover:bg-amber-100"
            >
              +1
            </button>
          </div>
        </form>
      </div>

      {/* Register Table */}
      <div className="space-y-3">
        {stock.map((st) => {
          const prod = products.find((p) => p.id === st.productId);
          if (!prod) return null;
          return (
            <div
              key={st.productId}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3.5 shadow-card"
            >
              <div className="flex items-center gap-3 min-w-[220px] flex-1">
                <img
                  src={prod.image}
                  alt={prod.name}
                  className="h-12 w-12 rounded-lg bg-muted/40 p-1 object-contain"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-sm font-extrabold">{prod.name}</p>
                    {prod.looseSold && (
                      <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                        <Scale className="h-3 w-3" /> Loose / Sack
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {prod.brand} · {prod.size} · ₹{prod.price} · Updated by{" "}
                    <strong>{st.updatedBy}</strong> ({st.lastUpdated}) via {st.source}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <select
                  aria-label={`Location for ${prod.name}`}
                  value={st.location}
                  onChange={(e) =>
                    setStock((prev) =>
                      prev.map((x) =>
                        x.productId === st.productId
                          ? { ...x, location: e.target.value as ShelfLocation }
                          : x
                      )
                    )
                  }
                  className="min-h-[38px] rounded-lg border border-border bg-background px-2 font-semibold"
                >
                  {LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>

                <label className="flex items-center gap-1 font-bold">
                  Qty:
                  <input
                    type="number"
                    min={0}
                    value={st.quantity}
                    onChange={(e) =>
                      setStock((prev) =>
                        prev.map((x) =>
                          x.productId === st.productId
                            ? { ...x, quantity: Math.max(0, Number(e.target.value)) }
                            : x
                        )
                      )
                    }
                    className="min-h-[38px] w-16 rounded-lg border border-border bg-background px-2 text-center font-extrabold"
                  />
                  <span className="text-muted-foreground">{st.unit}</span>
                </label>

                <label className="flex items-center gap-1 font-semibold">
                  Alert &le;
                  <input
                    type="number"
                    min={0}
                    value={st.lowStockThreshold}
                    onChange={(e) =>
                      setStock((prev) =>
                        prev.map((x) =>
                          x.productId === st.productId
                            ? { ...x, lowStockThreshold: Math.max(0, Number(e.target.value)) }
                            : x
                        )
                      )
                    }
                    className="min-h-[38px] w-14 rounded-lg border border-border bg-background px-2 text-center"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => handleSingleSave(st)}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-signboard px-3 font-bold text-white"
                >
                  <Save className="h-3.5 w-3.5" /> Save
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </OwnerShell>
  );
}
