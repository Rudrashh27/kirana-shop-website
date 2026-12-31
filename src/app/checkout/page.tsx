"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, CheckCircle2, MessageCircle, ShieldCheck } from "lucide-react";
import { useShop } from "@/components/providers/shop-provider";
import {
  DELIVERY_SLOTS,
  SHOP_CONFIG,
  buildWhatsAppLink,
  checkPincodeZone,
} from "@/lib/shop-config";

function CheckoutContent() {
  const router = useRouter();
  const params = useSearchParams();
  const {
    basket,
    basketSubtotal,
    pincode,
    setPincode,
    clearBasket,
    removeFromBasket,
    catalog,
    refreshCatalog,
  } = useShop();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [pin, setPin] = useState(pincode);
  const [deliverySlot, setDeliverySlot] = useState(
    params.get("slot") || DELIVERY_SLOTS[2].label
  );
  const [unavailablePref, setUnavailablePref] = useState<"call_me" | "send_substitute">(
    "call_me"
  );
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "Card" | "COD">("COD");
  const [stockConflictIds, setStockConflictIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const couponCode = params.get("coupon") || "";
  const couponObj = SHOP_CONFIG.couponCodes[couponCode];
  const discount =
    couponObj && basketSubtotal >= couponObj.minSubtotal ? couponObj.discount : 0;

  const zone = checkPincodeZone(pin);
  const freeThreshold = zone.zone?.freeAbove ?? SHOP_CONFIG.freeDeliveryThreshold;
  const deliveryFee =
    basketSubtotal >= freeThreshold
      ? 0
      : zone.zone?.deliveryCharge ?? SHOP_CONFIG.standardDeliveryFee;
  const total = Math.max(0, basketSubtotal + deliveryFee - discount);

  // Live stock check before checkout
  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  const outOfStockBasketItems = basket.filter((b) => {
    const prod = catalog.find((c) => c.id === b.productId);
    return prod?.stockStatus === "out_of_stock" || stockConflictIds.includes(b.productId);
  });

  if (basket.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center space-y-4">
        <h1 className="text-2xl font-bold">Your basket is empty</h1>
        <Link href="/" className="inline-block rounded-xl bg-signboard px-5 py-3 text-sm font-bold text-white">
          Go Back to Shop
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          phone,
          address,
          pincode: pin,
          items: basket.map((b) => ({
            productId: b.productId,
            name: b.name,
            unit: b.unit,
            price: b.price,
            mrp: b.mrp,
            quantity: b.quantity,
          })),
          subtotal: basketSubtotal,
          deliveryFee,
          discount,
          total,
          paymentMethod,
          deliverySlot,
          unavailablePref,
        }),
      });
      const data = await res.json();
      if (res.status === 409 && Array.isArray(data.outOfStockIds)) {
        setStockConflictIds(data.outOfStockIds);
        setErrorMsg("An item in your basket just finished at the shop. Please review below.");
        return;
      }
      if (!res.ok) {
        setErrorMsg(data.error || "Could not complete order.");
        return;
      }

      // Save latest receipt to sessionStorage for immediate offline/fast display
      try {
        sessionStorage.setItem(
          `kirana_order_${data.order.orderNumber}`,
          JSON.stringify(data.order)
        );
      } catch {}

      clearBasket();
      await refreshCatalog();
      router.push(`/order/${encodeURIComponent(data.order.orderNumber)}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-3 py-5 sm:px-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">
            Guest Checkout (No Login Needed)
          </h1>
          <p className="text-xs text-muted-foreground">
            3 quick steps · Delivered by our neighborhood scooter rider
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-signboard border border-emerald-200">
          <ShieldCheck className="h-4 w-4" /> GST Bill Provided
        </span>
      </div>

      {/* Live Stock Alert if any item finished */}
      {outOfStockBasketItems.length > 0 && (
        <div
          role="alert"
          className="rounded-2xl border-2 border-red-300 bg-red-50 p-4 space-y-2"
        >
          <p className="flex items-center gap-2 text-sm font-extrabold text-red-900">
            <AlertTriangle className="h-5 w-5" />
            Some items in your basket just finished on the shelf:
          </p>
          {outOfStockBasketItems.map((item) => (
            <div
              key={item.productId}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-2.5 text-xs"
            >
              <span className="font-bold">
                {item.name} ({item.unit}) — Out of stock
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => removeFromBasket(item.productId)}
                  className="rounded bg-red-600 px-2.5 py-1 font-bold text-white"
                >
                  Remove
                </button>
                <a
                  href={buildWhatsAppLink(
                    `Namaste, ${item.name} is out of stock. Can you send a substitute?`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded border border-signboard px-2.5 py-1 font-bold text-signboard"
                >
                  Ask shopkeeper / Substitute
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Stepper Indicator */}
      <nav aria-label="Checkout progress">
        <ol className="grid grid-cols-3 gap-2 text-xs font-bold">
          {[
            { num: 1, title: "1. Address & Pincode" },
            { num: 2, title: "2. Slot & Substitute" },
            { num: 3, title: "3. Payment" },
          ].map((s) => (
            <li
              key={s.num}
              aria-current={step === s.num ? "step" : undefined}
              className={`rounded-xl border px-3 py-2.5 text-center ${
                step === s.num
                  ? "border-signboard bg-signboard text-white"
                  : step > s.num
                    ? "border-emerald-300 bg-emerald-50 text-signboard"
                    : "border-border bg-card text-muted-foreground"
              }`}
            >
              {s.title}
            </li>
          ))}
        </ol>
      </nav>

      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handlePlaceOrder} className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-card lg:col-span-7">
          {errorMsg && (
            <p role="alert" className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs font-bold text-red-900">
              {errorMsg}
            </p>
          )}

          {/* Step 1: Address + Pincode */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold">Step 1: Delivery Address</h2>
              <div>
                <label htmlFor="co-name" className="block text-xs font-bold mb-1">
                  Your Full Name *
                </label>
                <input
                  id="co-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Rajesh Kumar"
                  className="min-h-[48px] w-full rounded-xl border border-border bg-background px-3 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="co-phone" className="block text-xs font-bold mb-1">
                    Mobile Number (for delivery call) *
                  </label>
                  <input
                    id="co-phone"
                    type="tel"
                    inputMode="tel"
                    required
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile"
                    className="min-h-[48px] w-full rounded-xl border border-border bg-background px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="co-pin" className="block text-xs font-bold mb-1">
                    Delivery Pincode *
                  </label>
                  <input
                    id="co-pin"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    autoComplete="postal-code"
                    value={pin}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "").slice(0, 6);
                      setPin(val);
                      setPincode(val);
                    }}
                    className="min-h-[48px] w-full rounded-xl border border-border bg-background px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="co-addr" className="block text-xs font-bold mb-1">
                  House / Flat No., Street & Landmark *
                </label>
                <textarea
                  id="co-addr"
                  rows={3}
                  required
                  autoComplete="street-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Flat 204, Shanti Apartments, near Hanuman Mandir"
                  className="w-full rounded-xl border border-border bg-background p-3 text-sm"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!customerName.trim() || !phone.trim() || !address.trim() || pin.length < 6) {
                    setErrorMsg("Please fill name, phone, 6-digit pincode, and address.");
                    return;
                  }
                  setErrorMsg(null);
                  setStep(2);
                }}
                className="min-h-[48px] w-full rounded-xl bg-signboard px-4 py-3 text-sm font-extrabold text-white"
              >
                Continue to Delivery Slot →
              </button>
            </div>
          )}

          {/* Step 2: Delivery Slot + Substitute Preference */}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold">Step 2: Delivery Slot & Preferences</h2>
              <fieldset className="space-y-2">
                <legend className="text-xs font-bold text-muted-foreground mb-1">
                  Choose Scooter Delivery Window
                </legend>
                {DELIVERY_SLOTS.map((slot) => (
                  <label
                    key={slot.id}
                    className={`flex min-h-[48px] cursor-pointer items-center justify-between rounded-xl border p-3 text-sm ${
                      deliverySlot === slot.label
                        ? "border-signboard bg-emerald-50 font-bold"
                        : "border-border bg-background"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="slot"
                        value={slot.label}
                        checked={deliverySlot === slot.label}
                        onChange={() => setDeliverySlot(slot.label)}
                        className="h-4 w-4 accent-signboard"
                      />
                      {slot.label}
                    </span>
                    <span className="text-xs text-signboard">{slot.availability}</span>
                  </label>
                ))}
              </fieldset>

              <fieldset className="space-y-2 pt-2">
                <legend className="text-xs font-bold text-muted-foreground mb-1">
                  If an item is unavailable while packing:
                </legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  <label
                    className={`flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl border p-3 text-xs font-bold ${
                      unavailablePref === "call_me"
                        ? "border-signboard bg-emerald-50"
                        : "border-border bg-background"
                    }`}
                  >
                    <input
                      type="radio"
                      name="unavail"
                      checked={unavailablePref === "call_me"}
                      onChange={() => setUnavailablePref("call_me")}
                      className="h-4 w-4 accent-signboard"
                    />
                    Call me before packing
                  </label>
                  <label
                    className={`flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl border p-3 text-xs font-bold ${
                      unavailablePref === "send_substitute"
                        ? "border-signboard bg-emerald-50"
                        : "border-border bg-background"
                    }`}
                  >
                    <input
                      type="radio"
                      name="unavail"
                      checked={unavailablePref === "send_substitute"}
                      onChange={() => setUnavailablePref("send_substitute")}
                      className="h-4 w-4 accent-signboard"
                    />
                    Send closest quality substitute
                  </label>
                </div>
              </fieldset>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-h-[48px] rounded-xl border border-border px-4 text-sm font-bold"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="min-h-[48px] flex-1 rounded-xl bg-signboard px-4 text-sm font-extrabold text-white"
                >
                  Continue to Payment →
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Payment */}
          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold">Step 3: Choose Payment Method</h2>
              <fieldset className="space-y-2">
                <legend className="sr-only">Payment method</legend>
                {[
                  {
                    value: "COD" as const,
                    title: "Cash on Delivery (COD)",
                    desc: "Pay cash to our delivery rider after checking items",
                  },
                  {
                    value: "UPI" as const,
                    title: "UPI (GPay / PhonePe / Paytm)",
                    desc: "Scan shop QR at delivery or pay via UPI ID",
                  },
                  {
                    value: "Card" as const,
                    title: "Card at Doorstep (POS Machine)",
                    desc: "Rider brings card machine on scooter",
                  },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 ${
                      paymentMethod === opt.value
                        ? "border-signboard bg-emerald-50"
                        : "border-border bg-background"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === opt.value}
                      onChange={() => setPaymentMethod(opt.value)}
                      className="mt-1 h-4 w-4 accent-signboard"
                    />
                    <div>
                      <span className="block text-sm font-extrabold">{opt.title}</span>
                      <span className="text-xs text-muted-foreground">{opt.desc}</span>
                    </div>
                  </label>
                ))}
              </fieldset>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="min-h-[48px] rounded-xl border border-border px-4 text-sm font-bold"
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  disabled={submitting || outOfStockBasketItems.length > 0}
                  className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-pricetag px-5 text-sm font-extrabold text-white shadow hover:bg-red-700 disabled:opacity-60"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {submitting ? "Sending order to shop counter..." : `Place Order · ₹${total}`}
                </button>
              </div>
            </div>
          )}
        </form>

        {/* Order Bill Preview */}
        <aside className="rounded-2xl border border-border bg-card p-5 shadow-card lg:col-span-5 h-fit space-y-3">
          <h2 className="text-base font-extrabold border-b border-dashed border-border pb-2">
            Items ({basket.length})
          </h2>
          <ul className="space-y-2 text-xs max-h-56 overflow-y-auto">
            {basket.map((i) => (
              <li key={i.productId} className="flex justify-between gap-2">
                <span>
                  {i.name} ({i.unit}) × {i.quantity}
                </span>
                <span className="font-bold">₹{i.price * i.quantity}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-dashed border-border pt-2 space-y-1 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>₹{basketSubtotal}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery</span>
              <span>{deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Coupon Discount</span>
                <span>- ₹{discount}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-black pt-1 border-t border-border">
              <span>Total</span>
              <span className="text-pricetag">₹{total}</span>
            </div>
          </div>

          <a
            href={buildWhatsAppLink(
              `Namaste, I am placing an order for ₹${total} to pincode ${pin}.`
            )}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-1.5 text-xs font-bold text-signboard underline pt-1"
          >
            <MessageCircle className="h-3.5 w-3.5" /> Prefer ordering via WhatsApp?
          </a>
        </aside>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl p-6 text-sm">Loading checkout…</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
