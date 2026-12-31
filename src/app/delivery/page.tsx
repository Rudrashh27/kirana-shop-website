"use client";

import React, { useState } from "react";
import { MapPin, Truck, CheckCircle2, AlertCircle } from "lucide-react";
import {
  DELIVERY_SLOTS,
  DELIVERY_ZONES,
  SHOP_CONFIG,
  buildWhatsAppLink,
  checkPincodeZone,
} from "@/lib/shop-config";
import { useShop } from "@/components/providers/shop-provider";

export default function DeliveryAreasPage() {
  const { pincode, setPincode } = useShop();
  const [inputPin, setInputPin] = useState(pincode);
  const res = checkPincodeZone(inputPin);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-3 py-6 sm:px-4">
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-card">
        <div className="grid gap-6 md:grid-cols-12 md:items-center">
          <div className="space-y-3 md:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-trust-light px-3 py-1 text-xs font-bold text-trust">
              <Truck className="h-4 w-4" /> Same-day Local Scooter Delivery
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Delivery Areas, Charges & Timings
            </h1>
            <p className="text-sm text-muted-foreground">
              Free home delivery on orders ₹{SHOP_CONFIG.freeDeliveryThreshold}+ across our main neighborhood lanes.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setPincode(inputPin);
              }}
              className="flex max-w-sm gap-2"
            >
              <label htmlFor="deliv-pin" className="sr-only">
                Enter your pincode
              </label>
              <input
                id="deliv-pin"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={inputPin}
                onChange={(e) => setInputPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="Enter pincode (110001)"
                className="min-h-[46px] flex-1 rounded-xl border border-border bg-background px-3 text-sm font-bold"
              />
              <button
                type="submit"
                className="min-h-[46px] rounded-xl bg-signboard px-4 text-sm font-bold text-white"
              >
                Check
              </button>
            </form>

            {inputPin.length === 6 && (
              <p
                className={`flex items-center gap-1.5 text-sm font-bold ${
                  res.deliverable ? "text-emerald-800" : "text-amber-800"
                }`}
              >
                {res.deliverable ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    We deliver to {res.zone?.areaName} ({res.zone?.etaText})
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-4 w-4" />
                    Pincode {inputPin} is outside our regular scooter route —{" "}
                    <a
                      href={buildWhatsAppLink(`Do you deliver to pincode ${inputPin}?`)}
                      target="_blank"
                      rel="noreferrer"
                      className="underline"
                    >
                      ask on WhatsApp
                    </a>
                  </>
                )}
              </p>
            )}
          </div>

          <div className="md:col-span-5">
            <img
              src="/images/delivery-scooter.webp"
              alt="Delivery scooter"
              className="rounded-xl border border-border object-cover w-full"
            />
          </div>
        </div>
      </div>

      {/* Area Chart Table */}
      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        <table className="w-full text-left text-sm">
          <caption className="p-4 text-left font-extrabold text-base border-b border-border">
            Neighborhood Delivery Pincodes & Fees
          </caption>
          <thead className="bg-muted/60 text-xs uppercase">
            <tr>
              <th scope="col" className="px-4 py-3">Pincode</th>
              <th scope="col" className="px-4 py-3">Neighborhood / Lanes</th>
              <th scope="col" className="px-4 py-3">Delivery Speed</th>
              <th scope="col" className="px-4 py-3">Charge</th>
              <th scope="col" className="px-4 py-3">Free Above</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-xs sm:text-sm">
            {DELIVERY_ZONES.map((z) => (
              <tr key={z.pincode}>
                <td className="px-4 py-3 font-extrabold text-signboard">
                  <MapPin className="inline h-3.5 w-3.5 mr-1" />
                  {z.pincode}
                </td>
                <td className="px-4 py-3">{z.areaName}</td>
                <td className="px-4 py-3 font-semibold text-trust">{z.etaText}</td>
                <td className="px-4 py-3 font-bold">₹{z.deliveryCharge}</td>
                <td className="px-4 py-3 font-bold text-emerald-700">₹{z.freeAbove}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Morning & Evening Slots */}
      <section className="space-y-3">
        <h2 className="text-xl font-extrabold">Today&apos;s Scooter Delivery Slots</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {DELIVERY_SLOTS.map((slot) => (
            <div
              key={slot.id}
              className="flex items-center justify-between rounded-xl border border-border bg-card p-4 shadow-card"
            >
              <div>
                <p className="font-extrabold text-sm">{slot.label}</p>
                <p className="text-xs text-muted-foreground">{slot.spotsLeft} delivery slots open</p>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-signboard">
                {slot.availability}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
