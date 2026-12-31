"use client";

import React, { useEffect, useState } from "react";
import { OwnerShell } from "@/components/owner/owner-shell";
import { OrderRecord, OrderStatus } from "@/lib/types";

const STATUSES: OrderStatus[] = [
  "received",
  "packing",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

export default function OwnerOrdersPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  const load = async () => {
    const res = await fetch("/api/stock", { cache: "no-store" });
    const d = await res.json();
    if (d.orders) setOrders(d.orders);
  };

  useEffect(() => {
    load();
  }, []);

  const changeStatus = async (orderNumber: string, status: OrderStatus) => {
    await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber, status }),
    });
    await load();
  };

  return (
    <OwnerShell
      title="Orders & Scooter Delivery"
      subtitle="Pack items at counter and update rider status"
    >
      <div className="space-y-3">
        {orders.map((ord) => (
          <div
            key={ord.id}
            className="rounded-2xl border border-border bg-card p-4 shadow-card space-y-3"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-3">
              <div>
                <p className="text-base font-black text-signboard">
                  {ord.orderNumber} · {ord.customerName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {ord.phone} · {ord.address} (PIN {ord.pincode})
                </p>
                <p className="mt-1 text-xs font-semibold text-trust">
                  Slot: {ord.deliverySlot} · If unavailable:{" "}
                  {ord.unavailablePref === "call_me" ? "Call customer" : "Send substitute"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-black text-pricetag">₹{ord.total}</p>
                <p className="text-xs font-bold">{ord.paymentMethod}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <ul className="text-xs space-y-0.5">
                {ord.items.map((it, idx) => (
                  <li key={idx}>
                    • {it.name} ({it.unit}) × <strong>{it.quantity}</strong>
                  </li>
                ))}
              </ul>

              <label className="flex items-center gap-2 text-xs font-bold">
                Order Status:
                <select
                  value={ord.status}
                  onChange={(e) =>
                    changeStatus(ord.orderNumber, e.target.value as OrderStatus)
                  }
                  className="min-h-[40px] rounded-lg border border-border bg-background px-3 font-bold"
                >
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st.replace(/_/g, " ").toUpperCase()}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        ))}
      </div>
    </OwnerShell>
  );
}
