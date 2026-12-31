"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBasket, Trash2, MessageCircle, Tag } from "lucide-react";
import { useShop } from "@/components/providers/shop-provider";
import {
  DELIVERY_SLOTS,
  SHOP_CONFIG,
  buildWhatsAppLink,
  checkPincodeZone,
} from "@/lib/shop-config";

export default function BasketPage() {
  const {
    lang,
    basket,
    basketSubtotal,
    basketSavings,
    updateBasketQty,
    removeFromBasket,
    pincode,
  } = useShop();

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState(DELIVERY_SLOTS[2].label);

  const zone = checkPincodeZone(pincode);
  const freeThreshold = zone.zone?.freeAbove ?? SHOP_CONFIG.freeDeliveryThreshold;
  const remainingForFree = Math.max(0, freeThreshold - basketSubtotal);
  const progressPct = Math.min(100, Math.round((basketSubtotal / freeThreshold) * 100));

  const deliveryFee =
    basketSubtotal === 0 || basketSubtotal >= freeThreshold
      ? 0
      : zone.zone?.deliveryCharge ?? SHOP_CONFIG.standardDeliveryFee;

  const couponObj = appliedCoupon
    ? SHOP_CONFIG.couponCodes[appliedCoupon]
    : undefined;
  const couponDiscount =
    couponObj && basketSubtotal >= couponObj.minSubtotal ? couponObj.discount : 0;

  const finalTotal = Math.max(0, basketSubtotal + deliveryFee - couponDiscount);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    const found = SHOP_CONFIG.couponCodes[code];
    if (!found) {
      setCouponMessage("Try RATION50 (₹999+) or KIRANA25 (₹499+)");
      setAppliedCoupon(null);
      return;
    }
    if (basketSubtotal < found.minSubtotal) {
      setCouponMessage(`Add ₹${found.minSubtotal - basketSubtotal} more to use ${code}`);
      return;
    }
    setAppliedCoupon(code);
    setCouponMessage(`✓ ${found.label} applied!`);
  };

  if (basket.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center space-y-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-muted text-signboard">
          <ShoppingBasket className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-extrabold text-foreground">
          {lang === "hi" ? "आपका झोला खाली है" : "Your shop basket is empty"}
        </h1>
        <p className="text-sm text-muted-foreground">
          Walk the aisles or use voice search to add atta, dal, oil, and daily essentials.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="min-h-[48px] inline-flex items-center rounded-xl bg-signboard px-6 py-3 text-sm font-bold text-white"
          >
            Browse Shelves
          </Link>
          <Link
            href="/ration"
            className="min-h-[48px] inline-flex items-center rounded-xl border border-signboard px-6 py-3 text-sm font-bold text-signboard"
          >
            Create Monthly Ration List
          </Link>
        </div>
      </div>
    );
  }

  const whatsappSummary = basket
    .map((i) => `• ${i.name} (${i.unit}) × ${i.quantity} = ₹${i.price * i.quantity}`)
    .join("\n");

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-3 py-5 sm:px-4">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
        {lang === "hi" ? "आपका झोला और बिल" : "Your Basket & Shop Bill"}
      </h1>

      {/* Free Delivery Progress Bar */}
      <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4">
        <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-signboard">
          <span>
            {remainingForFree === 0
              ? "✓ You unlocked FREE home delivery!"
              : `Add ₹${remainingForFree} more for free delivery`}
          </span>
          <span>{progressPct}%</span>
        </div>
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-emerald-200">
          <div
            className="h-full rounded-full bg-signboard transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Item List */}
        <div className="space-y-3 lg:col-span-7">
          {basket.map((item) => (
            <div
              key={item.productId}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 shadow-card"
            >
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-16 w-16 shrink-0 rounded-lg bg-muted/40 p-1 object-contain"
                />
                <div className="min-w-0">
                  <Link
                    href={`/product/${item.productId}`}
                    className="block truncate text-sm font-extrabold text-foreground hover:text-signboard"
                  >
                    {lang === "hi" ? item.nameHi : item.name}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {item.brand} · {item.unit}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-sm font-black text-pricetag">
                      ₹{item.price * item.quantity}
                    </span>
                    {item.mrp > item.price && (
                      <span className="text-xs text-muted-foreground line-through">
                        ₹{item.mrp * item.quantity}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="inline-flex min-h-[42px] items-center rounded-lg border border-signboard bg-background">
                  <button
                    type="button"
                    aria-label={`Remove one ${item.name}`}
                    onClick={() => updateBasketQty(item.productId, item.quantity - 1)}
                    className="flex h-10 w-9 items-center justify-center hover:bg-muted rounded-l-lg"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-2.5 text-sm font-extrabold">{item.quantity}</span>
                  <button
                    type="button"
                    aria-label={`Add one more ${item.name}`}
                    onClick={() => updateBasketQty(item.productId, item.quantity + 1)}
                    className="flex h-10 w-9 items-center justify-center hover:bg-muted rounded-r-lg"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  aria-label={`Remove ${item.name} from basket`}
                  onClick={() => removeFromBasket(item.productId)}
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground hover:bg-red-50 hover:text-pricetag"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Kirana Bill Summary */}
        <aside className="space-y-4 rounded-2xl border-2 border-border bg-card p-5 shadow-card lg:col-span-5 h-fit">
          <h2 className="border-b border-dashed border-border pb-2 text-lg font-extrabold">
            Counter Bill Summary
          </h2>

          {/* Coupon Form */}
          <form onSubmit={handleApplyCoupon} className="space-y-1.5">
            <label htmlFor="coupon-code" className="flex items-center gap-1 text-xs font-bold text-muted-foreground">
              <Tag className="h-3.5 w-3.5 text-saffron" /> Have a shop coupon? (RATION50 / KIRANA25)
            </label>
            <div className="flex gap-2">
              <input
                id="coupon-code"
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Enter code"
                className="min-h-[42px] flex-1 rounded-lg border border-border bg-background px-3 text-sm uppercase"
              />
              <button
                type="submit"
                className="min-h-[42px] rounded-lg bg-muted px-4 text-xs font-bold hover:bg-amber-100"
              >
                Apply
              </button>
            </div>
            {couponMessage && (
              <p className="text-xs font-semibold text-signboard">{couponMessage}</p>
            )}
          </form>

          {/* Delivery Slot Preview */}
          <div>
            <label htmlFor="basket-slot" className="block text-xs font-bold text-muted-foreground mb-1">
              Preferred Delivery Slot
            </label>
            <select
              id="basket-slot"
              value={selectedSlot}
              onChange={(e) => setSelectedSlot(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-border bg-background px-3 text-sm font-semibold"
            >
              {DELIVERY_SLOTS.map((s) => (
                <option key={s.id} value={s.label}>
                  {s.label} ({s.availability})
                </option>
              ))}
            </select>
          </div>

          <dl className="space-y-2 border-t border-dashed border-border pt-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Items Total</dt>
              <dd className="font-bold">₹{basketSubtotal}</dd>
            </div>
            <div className="flex justify-between text-emerald-800">
              <dt>Savings vs MRP</dt>
              <dd className="font-bold">- ₹{basketSavings}</dd>
            </div>
            {couponDiscount > 0 && (
              <div className="flex justify-between text-emerald-800">
                <dt>Coupon ({appliedCoupon})</dt>
                <dd className="font-bold">- ₹{couponDiscount}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Scooter Delivery ({pincode})</dt>
              <dd className="font-bold">
                {deliveryFee === 0 ? (
                  <span className="text-emerald-700">FREE</span>
                ) : (
                  `₹${deliveryFee}`
                )}
              </dd>
            </div>
            <div className="flex justify-between border-t border-border pt-2 text-lg font-black">
              <dt>Total Bill</dt>
              <dd className="text-pricetag">₹{finalTotal}</dd>
            </div>
          </dl>

          <p className="text-xs font-medium text-muted-foreground">
            ✓ Total savings on this order: <strong>₹{basketSavings + couponDiscount}</strong> · GST bill provided
          </p>

          <div className="space-y-2.5 pt-1">
            <Link
              href={`/checkout?slot=${encodeURIComponent(selectedSlot)}${
                appliedCoupon ? `&coupon=${appliedCoupon}` : ""
              }`}
              className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-signboard px-4 py-3 text-sm font-extrabold text-white shadow hover:bg-signboard-dark"
            >
              Proceed to Checkout (Guest Allowed) →
            </Link>
            <a
              href={buildWhatsAppLink(
                `Namaste ${SHOP_CONFIG.shopName}, please send this basket (${selectedSlot}):\n${whatsappSummary}\nTotal: ₹${finalTotal}`
              )}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border-2 border-emerald-600 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-900 hover:bg-emerald-100"
            >
              <MessageCircle className="h-4 w-4" />
              Order Basket on WhatsApp
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
