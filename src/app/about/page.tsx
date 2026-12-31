import React from "react";
import Link from "next/link";
import { ShieldCheck, Phone, MessageCircle } from "lucide-react";
import { SHOP_CONFIG, buildTelLink, buildWhatsAppLink } from "@/lib/shop-config";

export default function AboutShopPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-3 py-6 sm:px-4">
      <div className="grid gap-6 rounded-2xl border border-border bg-card p-5 sm:p-7 shadow-card md:grid-cols-12 md:items-center">
        <div className="space-y-3 md:col-span-7">
          <p className="text-xs font-extrabold uppercase tracking-wider text-signboard">
            Serving {SHOP_CONFIG.area} since {SHOP_CONFIG.sinceYear}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            About {SHOP_CONFIG.shopName}
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Started by <strong>{SHOP_CONFIG.ownerName}</strong> in {SHOP_CONFIG.sinceYear}, our neighborhood kirana store supplies clean grains, cold-pressed oils, fresh dairy, and complete monthly ration kits to families across {SHOP_CONFIG.area}.
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Whether you prefer walking in, sending a handwritten parchi on WhatsApp, speaking your list by voice, or ordering online for evening scooter delivery, every order gets a proper GST bill and personal quality check.
          </p>
          <div className="flex flex-wrap gap-2 pt-1 text-xs font-bold">
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-signboard border border-emerald-200">
              <ShieldCheck className="h-4 w-4" /> FSSAI: {SHOP_CONFIG.fssaiNumber}
            </span>
            <a
              href={buildTelLink()}
              className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5"
            >
              <Phone className="h-4 w-4 text-signboard" /> {SHOP_CONFIG.phone}
            </a>
            <a
              href={buildWhatsAppLink("Namaste!")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-white"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp Shop
            </a>
          </div>
        </div>

        <div className="space-y-3 md:col-span-5">
          <img
            src="/images/shopfront.webp"
            alt={`${SHOP_CONFIG.shopName} front`}
            className="rounded-xl border border-border object-cover w-full"
          />
          <div className="flex items-center gap-3 rounded-xl bg-muted/60 p-3">
            <img
              src="/images/owner.webp"
              alt={SHOP_CONFIG.ownerName}
              className="h-14 w-14 rounded-full object-cover border border-saffron"
            />
            <div className="text-xs">
              <p className="font-extrabold">{SHOP_CONFIG.ownerName}</p>
              <p className="text-muted-foreground">Owner · Available at counter 7 AM – 10 PM</p>
            </div>
          </div>
        </div>
      </div>

      <div className="text-center">
        <Link
          href="/aisles"
          className="inline-flex min-h-[48px] items-center rounded-xl bg-signboard px-6 py-3 text-sm font-extrabold text-white"
        >
          Walk the Shop Aisles →
        </Link>
      </div>
    </div>
  );
}
