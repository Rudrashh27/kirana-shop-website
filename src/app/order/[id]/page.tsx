"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckCircle2, MessageCircle, Printer, Truck } from "lucide-react";
import { SHOP_CONFIG, buildWhatsAppLink } from "@/lib/shop-config";
import { OrderRecord } from "@/lib/types";

export default function OrderReceiptPage() {
  const params = useParams<{ id: string }>();
  const orderNumber = decodeURIComponent(params?.id || "");
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const cached = sessionStorage.getItem(`kirana_order_${orderNumber}`);
        if (cached) {
          setOrder(JSON.parse(cached));
          setLoading(false);
        }
      } catch {}

      try {
        const res = await fetch(
          `/api/orders?orderNumber=${encodeURIComponent(orderNumber)}`
        );
        if (res.ok) {
          const data = await res.json();
          if (data.order) setOrder(data.order);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [orderNumber]);

  if (loading) {
    return <div className="mx-auto max-w-2xl p-8 text-sm">Loading shop receipt…</div>;
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center space-y-3">
        <h1 className="text-2xl font-bold">Receipt {orderNumber} not found</h1>
        <Link href="/track" className="font-bold text-signboard underline">
          Try Order Tracking
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-3 py-6 sm:px-4">
      <div className="rounded-2xl border-2 border-border bg-[#FFFDF7] p-6 shadow-card font-mono text-sm">
        {/* Receipt Header */}
        <div className="border-b-2 border-dashed border-stone-400 pb-4 text-center space-y-1">
          <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 font-sans text-xs font-extrabold text-signboard">
            <CheckCircle2 className="h-4 w-4" />
            Order Received at Counter
          </div>
          <h1 className="font-sans text-xl font-black text-foreground pt-1">
            {SHOP_CONFIG.shopName}
          </h1>
          <p className="text-xs text-muted-foreground">{SHOP_CONFIG.address}</p>
          <p className="text-xs text-muted-foreground">
            FSSAI: {SHOP_CONFIG.fssaiNumber} · Ph: {SHOP_CONFIG.phone}
          </p>
        </div>

        {/* Order Meta */}
        <div className="grid grid-cols-2 gap-2 border-b border-dashed border-stone-400 py-3 text-xs">
          <div>
            <span className="text-muted-foreground">RECEIPT NO:</span>
            <p className="font-bold text-base text-signboard">{order.orderNumber}</p>
          </div>
          <div className="text-right">
            <span className="text-muted-foreground">PAYMENT:</span>
            <p className="font-bold">{order.paymentMethod}</p>
          </div>
          <div>
            <span className="text-muted-foreground">CUSTOMER:</span>
            <p className="font-bold">{order.customerName}</p>
            <p>{order.phone}</p>
          </div>
          <div className="text-right">
            <span className="text-muted-foreground">DELIVERY SLOT:</span>
            <p className="font-bold">{order.deliverySlot}</p>
            <p>PIN: {order.pincode}</p>
          </div>
        </div>

        {/* Items */}
        <table className="w-full border-b border-dashed border-stone-400 py-3 text-xs">
          <caption className="sr-only">Order items receipt</caption>
          <thead>
            <tr className="border-b border-stone-300 text-left text-muted-foreground">
              <th scope="col" className="py-2">Item</th>
              <th scope="col" className="py-2 text-center">Qty</th>
              <th scope="col" className="py-2 text-right">Amt</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, idx) => (
              <tr key={idx} className="border-b border-stone-200/60">
                <td className="py-2 pr-2">
                  <span className="font-bold">{item.name}</span>
                  <span className="block text-[11px] text-muted-foreground">
                    {item.unit} @ ₹{item.price}
                  </span>
                </td>
                <td className="py-2 text-center font-bold">{item.quantity}</td>
                <td className="py-2 text-right font-bold">
                  ₹{item.price * item.quantity}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="space-y-1 py-3 text-xs">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>₹{order.subtotal}</span>
          </div>
          <div className="flex justify-between">
            <span>Delivery Charge</span>
            <span>{order.deliveryFee === 0 ? "FREE" : `₹${order.deliveryFee}`}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Discount</span>
              <span>- ₹{order.discount}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-stone-400 pt-2 text-base font-black">
            <span>TOTAL BILL</span>
            <span className="text-pricetag">₹{order.total}</span>
          </div>
        </div>

        <p className="rounded-lg bg-muted/60 p-2.5 text-center font-sans text-xs font-bold text-signboard">
          ✓ GST bill will be provided with your grocery packet · Easy same-day return
        </p>

        {/* Actions */}
        <div className="mt-5 flex flex-wrap gap-2.5 font-sans">
          <Link
            href={`/track?order=${encodeURIComponent(order.orderNumber)}`}
            className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-signboard px-4 py-2 text-xs font-bold text-white"
          >
            <Truck className="h-4 w-4" /> Track Order Status
          </Link>
          <a
            href={buildWhatsAppLink(
              `Namaste, my order number is ${order.orderNumber} (₹${order.total}). Please confirm packing.`
            )}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
          >
            <MessageCircle className="h-4 w-4" /> WhatsApp Counter
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-border bg-white px-4 py-2 text-xs font-bold"
          >
            <Printer className="h-4 w-4" /> Print
          </button>
        </div>
      </div>
    </div>
  );
}
