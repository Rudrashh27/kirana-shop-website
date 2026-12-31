"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  PackageX,
  ShoppingBag,
} from "lucide-react";
import { OwnerShell } from "@/components/owner/owner-shell";
import { CallbackRequest, OrderRecord, Product, StockRecord } from "@/lib/types";

interface SnapshotData {
  products: Product[];
  stock: StockRecord[];
  orders: OrderRecord[];
  callbacks: CallbackRequest[];
  lastShelfCheckLabel: string;
}

export default function OwnerRegisterDashboardPage() {
  const [data, setData] = useState<SnapshotData | null>(null);

  useEffect(() => {
    fetch("/api/stock", { cache: "no-store" })
      .then((r) => r.json())
      .then(setData);
  }, []);

  const lowStock = data?.stock.filter((s) => s.status === "low_stock") ?? [];
  const outStock = data?.stock.filter((s) => s.status === "out_of_stock") ?? [];
  const needsConfirm = data?.stock.filter((s) => s.confidence === "guessed") ?? [];
  const pendingCallbacks =
    data?.callbacks.filter((c) => c.status === "pending") ?? [];

  return (
    <OwnerShell
      title="Today's Shop Register"
      subtitle="Daily orders, shelf checks, and items needing refill"
    >
      {/* Big CTA: Take Shelf Photo + Last Check Time */}
      <div className="rounded-2xl border-2 border-signboard bg-signboard p-5 sm:p-6 text-white shadow-card flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-200">
            <Clock className="h-4 w-4" />
            Last shelf check: {data?.lastShelfCheckLabel || "Today, 10:30 AM"}
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold">
            Count a shelf in seconds using your phone camera
          </h2>
          <p className="text-xs sm:text-sm text-emerald-100">
            Review detected counts before updating Shop Stock. Customer availability updates immediately.
          </p>
        </div>

        <Link
          href="/owner/shelf-check"
          className="inline-flex min-h-[54px] items-center gap-2.5 rounded-xl bg-saffron px-6 py-3 text-base font-extrabold text-saffron-foreground shadow-lg hover:bg-amber-400"
        >
          <Camera className="h-5 w-5" />
          Take shelf photo
        </Link>
      </div>

      {/* Register Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Link
          href="/owner/orders"
          className="rounded-xl border border-border bg-card p-4 shadow-card hover:border-signboard"
        >
          <ShoppingBag className="h-5 w-5 text-signboard" />
          <p className="mt-2 text-2xl font-black">{data?.orders.length ?? 0}</p>
          <p className="text-xs font-bold text-muted-foreground">Today&apos;s Orders</p>
        </Link>

        <Link
          href="/owner/low-stock"
          className="rounded-xl border border-amber-300 bg-amber-50 p-4 shadow-card"
        >
          <AlertTriangle className="h-5 w-5 text-amber-700" />
          <p className="mt-2 text-2xl font-black text-amber-900">{lowStock.length}</p>
          <p className="text-xs font-bold text-amber-900">Running Low</p>
        </Link>

        <Link
          href="/owner/low-stock"
          className="rounded-xl border border-red-300 bg-red-50 p-4 shadow-card"
        >
          <PackageX className="h-5 w-5 text-pricetag" />
          <p className="mt-2 text-2xl font-black text-red-900">{outStock.length}</p>
          <p className="text-xs font-bold text-red-900">Out of Stock</p>
        </Link>

        <Link
          href="/owner/stock"
          className="rounded-xl border border-border bg-card p-4 shadow-card hover:border-signboard"
        >
          <CheckCircle2 className="h-5 w-5 text-trust" />
          <p className="mt-2 text-2xl font-black">
            {needsConfirm.length + pendingCallbacks.length}
          </p>
          <p className="text-xs font-bold text-muted-foreground">
            Needs Confirmation / Calls
          </p>
        </Link>
      </div>

      {/* Register Split: Today's Orders + Low Stock Alerts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-card space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold">Recent Customer Orders</h2>
            <Link href="/owner/orders" className="text-xs font-bold text-signboard underline">
              Manage all →
            </Link>
          </div>
          <div className="divide-y divide-border">
            {(data?.orders ?? []).slice(0, 4).map((ord) => (
              <div key={ord.id} className="flex items-center justify-between py-2.5 text-xs">
                <div>
                  <p className="font-extrabold text-sm">
                    {ord.orderNumber} · {ord.customerName}
                  </p>
                  <p className="text-muted-foreground">
                    {ord.items.length} items · {ord.deliverySlot} · {ord.paymentMethod}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-black text-pricetag text-sm">₹{ord.total}</p>
                  <span className="inline-block rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-signboard">
                    {ord.status.replace(/_/g, " ")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-card space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold">Items Needing Restock</h2>
            <Link href="/owner/low-stock" className="text-xs font-bold text-signboard underline">
              Open Low Stock →
            </Link>
          </div>
          <div className="divide-y divide-border">
            {[...outStock, ...lowStock].slice(0, 5).map((st) => {
              const prod = data?.products.find((p) => p.id === st.productId);
              return (
                <div key={st.productId} className="flex items-center justify-between py-2.5 text-xs">
                  <div>
                    <p className="font-extrabold text-sm">{prod?.name || st.productId}</p>
                    <p className="text-muted-foreground">
                      {st.location} · Updated by {st.updatedBy} ({st.lastUpdated})
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 font-bold ${
                      st.status === "out_of_stock"
                        ? "bg-red-100 text-red-900"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {st.quantity} {st.unit}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </OwnerShell>
  );
}
