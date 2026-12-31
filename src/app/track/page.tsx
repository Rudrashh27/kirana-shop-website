"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, MessageCircle, Package, Search, Truck } from "lucide-react";
import { buildWhatsAppLink } from "@/lib/shop-config";
import { OrderRecord, OrderStatus } from "@/lib/types";

const STEPS: Array<{ key: OrderStatus; label: string; note: string }> = [
  { key: "received", label: "Order Received", note: "Slip printed at shop counter" },
  { key: "packing", label: "Packing at Counter", note: "Checking atta, dal & expiry dates" },
  { key: "out_for_delivery", label: "Out on Scooter", note: "Raju is on the way to your lane" },
  { key: "delivered", label: "Delivered", note: "Handed over with GST bill" },
];

function TrackContent() {
  const params = useSearchParams();
  const initialOrder = params.get("order") || "KRN-1042";

  const [orderInput, setOrderInput] = useState(initialOrder);
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchOrder = async (num: string) => {
    if (!num.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/orders?orderNumber=${encodeURIComponent(num.trim())}`
      );
      const data = await res.json();
      if (!res.ok || !data.order) {
        setOrder(null);
        setError(data.error || "Order not found.");
      } else {
        setOrder(data.order);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrder) fetchOrder(initialOrder);
  }, [initialOrder]);

  const currentIdx = order
    ? Math.max(
        0,
        STEPS.findIndex((s) => s.key === order.status)
      )
    : -1;

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-3 py-6 sm:px-4">
      <div className="rounded-2xl border border-border bg-card p-5 shadow-card space-y-3">
        <h1 className="text-2xl font-extrabold text-foreground">Track Your Order</h1>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Enter your receipt number (try demo orders <strong>KRN-1042</strong> or{" "}
          <strong>KRN-1041</strong>).
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchOrder(orderInput);
          }}
          className="flex gap-2"
        >
          <label htmlFor="track-num" className="sr-only">
            Order receipt number
          </label>
          <input
            id="track-num"
            type="text"
            value={orderInput}
            onChange={(e) => setOrderInput(e.target.value)}
            placeholder="e.g. KRN-1042"
            className="min-h-[46px] flex-1 rounded-xl border border-border bg-background px-3 text-sm font-bold uppercase"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl bg-signboard px-5 text-sm font-bold text-white"
          >
            <Search className="h-4 w-4" />
            Track
          </button>
        </form>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm font-bold text-red-900">
          {error}
        </div>
      )}

      {order && (
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-card space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div>
              <p className="text-xs font-bold uppercase text-muted-foreground">
                Receipt Number
              </p>
              <h2 className="text-xl font-black text-signboard">{order.orderNumber}</h2>
            </div>
            <div className="text-right text-xs">
              <p className="font-bold text-foreground">{order.deliverySlot}</p>
              <p className="text-muted-foreground">
                ₹{order.total} · {order.paymentMethod}
              </p>
            </div>
          </div>

          <ol className="space-y-3">
            {STEPS.map((st, idx) => {
              const done = idx <= currentIdx;
              return (
                <li
                  key={st.key}
                  className={`flex items-start gap-3 rounded-xl border p-3.5 ${
                    done
                      ? "border-signboard bg-emerald-50"
                      : "border-border bg-background opacity-60"
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      done ? "bg-signboard text-white" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {done ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-foreground">{st.label}</p>
                    <p className="text-xs text-muted-foreground">{st.note}</p>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
            <Link
              href={`/order/${encodeURIComponent(order.orderNumber)}`}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-signboard underline"
            >
              <Package className="h-4 w-4" /> View Full Receipt
            </Link>
            <a
              href={buildWhatsAppLink(
                `Namaste, checking status of my order ${order.orderNumber}.`
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
            >
              <MessageCircle className="h-4 w-4" /> Ask Delivery Update on WhatsApp
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-3xl p-6 text-sm">Loading order tracker…</div>}>
      <TrackContent />
    </Suspense>
  );
}
