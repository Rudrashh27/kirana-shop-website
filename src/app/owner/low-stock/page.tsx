"use client";

import React, { useEffect, useState } from "react";
import { MessageCircle, Plus } from "lucide-react";
import { OwnerShell, useOwnerSession } from "@/components/owner/owner-shell";
import { useShop } from "@/components/providers/shop-provider";
import { buildWhatsAppLink } from "@/lib/shop-config";
import { Product, StockRecord } from "@/lib/types";

export default function LowStockPage() {
  const session = useOwnerSession();
  const { refreshCatalog } = useShop();
  const [products, setProducts] = useState<Product[]>([]);
  const [stock, setStock] = useState<StockRecord[]>([]);

  const load = async () => {
    const res = await fetch("/api/stock", { cache: "no-store" });
    const d = await res.json();
    if (d.products) setProducts(d.products);
    if (d.stock) setStock(d.stock);
  };

  useEffect(() => {
    load();
  }, []);

  const finished = stock.filter((s) => s.status === "out_of_stock");
  const runningLow = stock.filter((s) => s.status === "low_stock");

  const quickRestock = async (st: StockRecord, addQty: number) => {
    await fetch("/api/stock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        updates: [
          {
            productId: st.productId,
            quantity: st.quantity + addQty,
            source: "manual",
            confidence: "confirmed",
            updatedBy: session.name,
          },
        ],
      }),
    });
    await load();
    await refreshCatalog();
  };

  const reorderText = [...finished, ...runningLow]
    .map((s) => {
      const p = products.find((pr) => pr.id === s.productId);
      return p ? `• ${p.name} (${p.unit}) — current: ${s.quantity} ${s.unit}` : "";
    })
    .filter(Boolean)
    .join("\n");

  return (
    <OwnerShell
      title="Low Stock & Reorder List"
      subtitle="Finished items, running-low shelves, and quick distributor reorder"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-card">
        <p className="text-sm font-bold">
          {finished.length} finished · {runningLow.length} running low
        </p>
        <a
          href={buildWhatsAppLink(`Reorder List for Shop:\n${reorderText}`)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white"
        >
          <MessageCircle className="h-4 w-4" /> Send Reorder List on WhatsApp
        </a>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-pricetag">
            Finished Today (Out of Stock)
          </h2>
          {finished.length === 0 ? (
            <p className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
              Nothing finished right now.
            </p>
          ) : (
            finished.map((s) => {
              const p = products.find((pr) => pr.id === s.productId);
              return (
                <div
                  key={s.productId}
                  className="flex items-center justify-between rounded-xl border-2 border-red-200 bg-red-50/70 p-3.5"
                >
                  <div>
                    <p className="font-extrabold text-sm">{p?.name || s.productId}</p>
                    <p className="text-xs text-muted-foreground">
                      {s.location} · Alert below {s.lowStockThreshold} {s.unit}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => quickRestock(s, 10)}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-signboard px-3 text-xs font-bold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add 10
                  </button>
                </div>
              );
            })
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-amber-800">
            Running Low (Below Threshold)
          </h2>
          {runningLow.length === 0 ? (
            <p className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
              All shelves above threshold.
            </p>
          ) : (
            runningLow.map((s) => {
              const p = products.find((pr) => pr.id === s.productId);
              return (
                <div
                  key={s.productId}
                  className="flex items-center justify-between rounded-xl border-2 border-amber-300 bg-amber-50 p-3.5"
                >
                  <div>
                    <p className="font-extrabold text-sm">{p?.name || s.productId}</p>
                    <p className="text-xs text-amber-900">
                      Only {s.quantity} {s.unit} left (threshold: {s.lowStockThreshold})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => quickRestock(s, 10)}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-signboard px-3 text-xs font-bold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Restock +10
                  </button>
                </div>
              );
            })
          )}
        </section>
      </div>
    </OwnerShell>
  );
}
