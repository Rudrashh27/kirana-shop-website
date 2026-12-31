import React from "react";
import { SHOP_CONFIG } from "@/lib/shop-config";

export default function PoliciesPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-3 py-6 sm:px-4">
      <h1 className="text-2xl sm:text-3xl font-extrabold">
        Shop Policies — Delivery, Returns & Privacy
      </h1>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-card space-y-2">
        <h2 className="text-lg font-extrabold text-signboard">1. Delivery Policy</h2>
        <p className="text-sm text-muted-foreground">
          We deliver across local neighborhood pincodes in morning and evening scooter slots. Orders ₹{SHOP_CONFIG.freeDeliveryThreshold} and above get free delivery. Below ₹{SHOP_CONFIG.freeDeliveryThreshold}, a flat ₹20–₹30 rider fee applies and is shown clearly before checkout.
        </p>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-card space-y-2">
        <h2 className="text-lg font-extrabold text-signboard">2. Easy Return & Replacement Policy</h2>
        <p className="text-sm text-muted-foreground">
          If any packet is torn, expired, leaked, or if a weight feels short, message or call {SHOP_CONFIG.ownerName} on the same day. Our rider will replace the item or refund the exact amount in cash/UPI on the next trip — no lengthy forms.
        </p>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-card space-y-2">
        <h2 className="text-lg font-extrabold text-signboard">3. Customer Privacy Policy</h2>
        <p className="text-sm text-muted-foreground">
          You do not need to create an account to browse or order. Your name, phone number, and house address are used strictly to pack and deliver your groceries and share GST receipts. We never sell or share customer phone numbers with third parties.
        </p>
      </section>
    </div>
  );
}
