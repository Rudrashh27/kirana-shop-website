"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  Camera,
  Check,
  CheckCheck,
  Moon,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { OwnerShell, useOwnerSession } from "@/components/owner/owner-shell";
import { useShop } from "@/components/providers/shop-provider";
import {
  DetectedShelfItem,
  Product,
  ShelfLocation,
  StockRecord,
} from "@/lib/types";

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

export default function ShelfCheckPage() {
  const session = useOwnerSession();
  const { refreshCatalog } = useShop();

  const [mode, setMode] = useState<"shelf_check" | "closing_check">("shelf_check");
  const [location, setLocation] = useState<ShelfLocation>("Atta & Rice rack");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [detecting, setDetecting] = useState(false);
  const [detectNote, setDetectNote] = useState<string | null>(null);
  const [detectedItems, setDetectedItems] = useState<DetectedShelfItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [currentStock, setCurrentStock] = useState<StockRecord[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [missedProductId, setMissedProductId] = useState<string>("");

  useEffect(() => {
    fetch("/api/stock", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.products) {
          setProducts(d.products);
          setMissedProductId(d.products[0]?.id || "");
        }
        if (d.stock) setCurrentStock(d.stock);
      });
  }, []);

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setSavedBanner(null);
    setDetectNote(null);
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);
    setDetecting(true);

    try {
      const fd = new FormData();
      fd.append("image", file);
      fd.append("location", location);
      const res = await fetch("/api/shelf-check/detect", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (Array.isArray(data.items)) {
        setDetectedItems(data.items);
        if (data.note) setDetectNote(data.note);
      } else {
        setDetectNote(data.error || "Could not detect items — add items manually below.");
      }
    } catch {
      setDetectNote("Photo detection failed — use Add Missed Item below so stock never blocks.");
    } finally {
      setDetecting(false);
    }
  };

  const updateItem = (id: string, patch: Partial<DetectedShelfItem>) => {
    setDetectedItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, ...patch } : it))
    );
  };

  const confirmAllHighConfidence = () => {
    setDetectedItems((prev) =>
      prev.map((it) =>
        it.confidence === "high" ? { ...it, confirmed: true } : it
      )
    );
  };

  const addMissedItem = () => {
    const prod = products.find((p) => p.id === missedProductId);
    if (!prod) return;
    setDetectedItems((prev) => [
      ...prev,
      {
        id: `manual-${Date.now()}`,
        productId: prod.id,
        item_name: prod.name,
        brand: prod.brand,
        size: prod.size,
        detected_count: 1,
        confidence: "high",
        confirmed: true,
      },
    ]);
  };

  const activeItems = detectedItems.filter((i) => !i.removed);

  const handleSaveStock = async () => {
    const updates = activeItems
      .filter((i) => i.productId)
      .map((i) => ({
        productId: i.productId!,
        quantity: i.markedFinished ? 0 : i.detected_count,
        location,
        source: mode === "closing_check" ? "closing_check" : "photo",
        confidence: i.confirmed ? "confirmed" : "guessed",
        updatedBy: session.name,
      }));

    if (updates.length === 0) {
      setDetectNote("Link or add at least one catalog item before updating Shop Stock.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
      });
      const data = await res.json();
      if (res.ok) {
        await refreshCatalog();
        setSavedBanner(
          `Stock updated — ${data.updatedCount} items · Last shelf check: ${data.lastShelfCheckLabel} (by ${session.name})`
        );
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <OwnerShell
      title="Shelf Check — Photo Stock Counter"
      subtitle="Take one shelf photo at a time, confirm or edit counts, then update Shop Stock"
    >
      {/* Mode Switch: Shelf Check vs Closing Stock Check */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setMode("shelf_check")}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold ${
            mode === "shelf_check"
              ? "bg-signboard text-white"
              : "border border-border bg-card text-foreground"
          }`}
        >
          <Camera className="h-4 w-4" /> Regular Shelf Check
        </button>
        <button
          type="button"
          onClick={() => setMode("closing_check")}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold ${
            mode === "closing_check"
              ? "bg-signboard text-white"
              : "border border-border bg-card text-foreground"
          }`}
        >
          <Moon className="h-4 w-4" /> Closing Check (Compare Expected vs Photo)
        </button>
      </div>

      {savedBanner && (
        <div
          role="status"
          className="rounded-xl border-2 border-emerald-400 bg-emerald-50 p-4 text-sm font-extrabold text-signboard"
        >
          ✓ {savedBanner}
        </div>
      )}

      {/* Step 1 & 2: Choose Location & Take/Upload Photo */}
      <div className="grid gap-5 rounded-2xl border border-border bg-card p-5 shadow-card md:grid-cols-12">
        <div className="space-y-4 md:col-span-6">
          <div>
            <label htmlFor="sc-loc" className="block text-xs font-extrabold uppercase tracking-wide text-signboard mb-1.5">
              1. Choose Shelf Location
            </label>
            <select
              id="sc-loc"
              value={location}
              onChange={(e) => setLocation(e.target.value as ShelfLocation)}
              className="min-h-[48px] w-full rounded-xl border border-border bg-background px-3 text-sm font-bold"
            >
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>

          <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-3 text-xs space-y-1">
            <p className="font-extrabold text-amber-950">Photo Tips for Accurate Counting:</p>
            <ul className="list-disc pl-4 space-y-0.5 text-amber-950">
              <li>Keep packets facing camera</li>
              <li>Take one shelf at a time</li>
              <li>Good light helps</li>
              <li>For loose sacks, take photo of sack + weighing slip if available</li>
            </ul>
          </div>

          <div className="flex flex-wrap gap-3">
            <label className="inline-flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-signboard px-4 py-3 text-sm font-extrabold text-white shadow hover:bg-signboard-dark">
              <Camera className="h-5 w-5" />
              <span>Take Shelf Photo</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                onChange={(e) => handleFileChange(e.target.files?.[0])}
              />
            </label>

            <label className="inline-flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-signboard bg-white px-4 py-3 text-sm font-extrabold text-signboard hover:bg-muted">
              <Upload className="h-4 w-4" />
              <span>Upload from Gallery</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => handleFileChange(e.target.files?.[0])}
              />
            </label>
          </div>

          <button
            type="button"
            onClick={async () => {
              // Convenient 1-tap sample shelf photo test using existing /images/shelf-aisle.webp
              const res = await fetch("/images/shelf-aisle.webp");
              const blob = await res.blob();
              const file = new File([blob], "shelf-aisle.webp", { type: "image/webp" });
              await handleFileChange(file);
            }}
            className="text-xs font-bold text-signboard underline"
          >
            Test Shelf Check with sample shop shelf photo →
          </button>
        </div>

        <div className="flex items-center justify-center rounded-xl border border-dashed border-border bg-muted/40 p-4 md:col-span-6 min-h-[220px]">
          {detecting ? (
            <p className="text-sm font-bold text-signboard animate-pulse">
              Counting packets on {location} via server Vision API…
            </p>
          ) : previewUrl ? (
            <img
              src={previewUrl}
              alt={`Captured ${location} photo`}
              className="max-h-64 w-auto rounded-lg object-contain"
            />
          ) : (
            <p className="text-xs text-muted-foreground text-center">
              Shelf photo preview will appear here after capture or upload.
            </p>
          )}
        </div>
      </div>

      {/* Step 4 & 5: Detection Review & Confirmation */}
      {(detectedItems.length > 0 || detectNote) && (
        <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold">
                Review Detected Counts ({activeItems.length} items)
              </h2>
              <p className="text-xs text-muted-foreground">
                Photo detection never silently overwrites stock. Confirm or edit counts below.
              </p>
            </div>
            <button
              type="button"
              onClick={confirmAllHighConfidence}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-signboard bg-emerald-50 px-3.5 py-2 text-xs font-extrabold text-signboard"
            >
              <CheckCheck className="h-4 w-4" /> Confirm all high-confidence items
            </button>
          </div>

          {detectNote && (
            <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-950">
              {detectNote}
            </p>
          )}

          <div className="space-y-2.5">
            {activeItems.map((item) => {
              const expected = currentStock.find((s) => s.productId === item.productId);
              const diff = expected ? item.detected_count - expected.quantity : null;
              return (
                <div
                  key={item.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 ${
                    item.confirmed
                      ? "border-emerald-400 bg-emerald-50/50"
                      : item.confidence === "low"
                        ? "border-amber-400 bg-amber-50/50"
                        : "border-border bg-background"
                  }`}
                >
                  <div className="min-w-[200px] flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-extrabold">{item.item_name}</p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          item.confidence === "high"
                            ? "bg-emerald-100 text-emerald-900"
                            : item.confidence === "medium"
                              ? "bg-sky-100 text-sky-900"
                              : "bg-amber-200 text-amber-950"
                        }`}
                      >
                        {item.confidence === "low"
                          ? "Low confidence — Please check"
                          : `${item.confidence} confidence`}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {item.brand} · {item.size}
                      {mode === "closing_check" && expected && (
                        <span className="ml-2 font-bold text-foreground">
                          · Expected: {expected.quantity} → Photo: {item.detected_count} (
                          {diff! >= 0 ? `+${diff}` : diff})
                        </span>
                      )}
                    </p>
                  </div>

                  {/* Count Edit + Actions */}
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="flex items-center gap-1.5 text-xs font-bold">
                      Count:
                      <input
                        type="number"
                        min={0}
                        value={item.markedFinished ? 0 : item.detected_count}
                        onChange={(e) =>
                          updateItem(item.id, {
                            detected_count: Math.max(0, Number(e.target.value)),
                            markedFinished: Number(e.target.value) === 0,
                          })
                        }
                        className="min-h-[40px] w-20 rounded-lg border border-border bg-white px-2 text-center text-sm font-extrabold"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => updateItem(item.id, { confirmed: !item.confirmed })}
                      className={`inline-flex min-h-[40px] items-center gap-1 rounded-lg px-3 text-xs font-bold ${
                        item.confirmed
                          ? "bg-signboard text-white"
                          : "border border-signboard text-signboard bg-white"
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      {item.confirmed ? "Confirmed" : "Confirm count"}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        updateItem(item.id, {
                          detected_count: 0,
                          markedFinished: true,
                          confirmed: true,
                        })
                      }
                      className="min-h-[40px] rounded-lg border border-red-300 bg-red-50 px-2.5 text-xs font-bold text-red-900"
                    >
                      Mark finished
                    </button>

                    <button
                      type="button"
                      aria-label={`Remove ${item.item_name}`}
                      onClick={() => updateItem(item.id, { removed: true })}
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-pricetag"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Missed Item Fallback */}
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
            <label htmlFor="missed-item" className="text-xs font-bold">
              Add missed item:
            </label>
            <select
              id="missed-item"
              value={missedProductId}
              onChange={(e) => setMissedProductId(e.target.value)}
              className="min-h-[42px] flex-1 rounded-lg border border-border bg-background px-3 text-xs font-semibold"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.unit})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={addMissedItem}
              className="inline-flex min-h-[42px] items-center gap-1 rounded-lg bg-muted px-3 text-xs font-bold hover:bg-amber-100"
            >
              <Plus className="h-4 w-4" /> Add missed item
            </button>
          </div>

          {/* Final Confirm & Update Shop Stock Button */}
          <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <AlertCircle className="h-4 w-4" /> Will record &ldquo;Updated by {session.name}&rdquo;
            </p>
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveStock}
              className="min-h-[50px] rounded-xl bg-signboard px-6 py-3 text-sm font-extrabold text-white shadow hover:bg-signboard-dark disabled:opacity-60"
            >
              {saving ? "Updating Shop Stock..." : "Update Shop Stock"}
            </button>
          </div>
        </section>
      )}
    </OwnerShell>
  );
}
