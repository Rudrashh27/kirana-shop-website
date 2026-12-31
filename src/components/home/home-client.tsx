"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Camera,
  CheckCircle2,
  ClipboardList,
  MapPin,
  MessageCircle,
  Mic,
  Search,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useShop } from "@/components/providers/shop-provider";
import { AISLES } from "@/lib/catalog";
import { t } from "@/lib/i18n";
import {
  DELIVERY_SLOTS,
  DELIVERY_ZONES,
  SHOP_CONFIG,
  buildWhatsAppLink,
} from "@/lib/shop-config";
import { FeaturedShelf } from "@/components/shelf/featured-shelf";
import { ProductCard } from "@/components/shop/product-card";
import { VoiceSearchDialog } from "@/components/search/voice-search-dialog";

export function HomeClient() {
  const {
    lang,
    catalog,
    pincode,
    setPincode,
    pincodeDeliverable,
    deliveryEta,
    addToBasket,
  } = useShop();
  const copy = t(lang);
  const router = useRouter();

  const [heroPin, setHeroPin] = useState(pincode);
  const [heroQuery, setHeroQuery] = useState("");
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [uploadedListName, setUploadedListName] = useState<string | null>(null);

  const popularProducts = catalog.filter((p) => p.popular).slice(0, 8);
  const rationPack1 = catalog.find((p) => p.id === "ration-pack-1");
  const rationPack4 = catalog.find((p) => p.id === "ration-pack-4");

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroQuery.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-3 py-5 sm:px-4 sm:py-7">
      {/* 1. Shopfront Hero */}
      <section className="overflow-hidden rounded-2xl border-2 border-signboard/25 bg-card shadow-card">
        <div className="grid items-center gap-0 md:grid-cols-12">
          <div className="order-2 space-y-4 p-5 sm:p-7 md:order-1 md:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-bold text-signboard">
              <span>🏪</span>
              <span>{copy.trustEndorsement}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground leading-[1.15]">
              {copy.heroHeadline}
            </h1>

            <p className="text-sm sm:text-base text-muted-foreground">
              {copy.heroSub}
            </p>

            {/* Quick Pincode Check + Search in Hero */}
            <div className="grid gap-2.5 sm:grid-cols-2">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setPincode(heroPin);
                }}
                className="flex items-center gap-1.5 rounded-xl border border-border bg-background p-1.5"
              >
                <MapPin className="ml-1.5 h-4 w-4 shrink-0 text-signboard" />
                <label htmlFor="hero-pin" className="sr-only">
                  Pincode
                </label>
                <input
                  id="hero-pin"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={heroPin}
                  onChange={(e) => setHeroPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder={copy.pincodePlaceholder}
                  className="min-w-0 flex-1 bg-transparent px-1 text-sm font-semibold focus:outline-none"
                />
                <button
                  type="submit"
                  className="min-h-[38px] rounded-lg bg-signboard px-3 text-xs font-bold text-white"
                >
                  {copy.checkBtn}
                </button>
              </form>

              <form
                onSubmit={handleHeroSearch}
                className="flex items-center gap-1 rounded-xl border border-border bg-background p-1.5"
              >
                <Search className="ml-1.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <label htmlFor="hero-search" className="sr-only">
                  Search kirana items
                </label>
                <input
                  id="hero-search"
                  type="search"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Atta, dal, tel…"
                  className="min-w-0 flex-1 bg-transparent px-1 text-sm focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setVoiceOpen(true)}
                  aria-label="Speak your item"
                  className="flex min-h-[38px] items-center gap-1 rounded-lg bg-amber-100 px-2.5 text-xs font-bold text-amber-950"
                >
                  <Mic className="h-4 w-4 text-pricetag" />
                </button>
              </form>
            </div>

            {/* Pincode Status Line */}
            <p className="text-xs font-semibold text-trust">
              {pincodeDeliverable ? (
                <span>✓ Pincode {pincode}: {deliveryEta}</span>
              ) : (
                <span>⚠ Pincode {pincode} outside local zone — ask on WhatsApp</span>
              )}
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#popular-shelf"
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-signboard px-6 py-3 text-sm font-extrabold text-white shadow hover:bg-signboard-dark"
              >
                {copy.enterShop} →
              </a>
              <a
                href={buildWhatsAppLink(
                  `Namaste ${SHOP_CONFIG.shopName}, I want to order daily kirana items.`
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border-2 border-emerald-600 bg-emerald-50 px-5 py-3 text-sm font-extrabold text-emerald-900 hover:bg-emerald-100"
              >
                <MessageCircle className="h-4 w-4 text-emerald-700" />
                {copy.orderWhatsapp}
              </a>
            </div>

            <p className="text-xs font-medium text-muted-foreground">
              {copy.deliveryPromise}
            </p>
          </div>

          {/* Shopfront Real Photo (LCP Priority) */}
          <div className="order-1 relative md:order-2 md:col-span-5 h-56 sm:h-72 md:h-full min-h-[260px]">
            <img
              src="/images/shopfront.webp"
              alt={`${SHOP_CONFIG.shopName} neighborhood kirana shop entrance with atta sacks and stocked shelves`}
              fetchPriority="high"
              className="h-full w-full object-cover"
            />
            <div className="absolute bottom-3 left-3 rounded-lg bg-signboard/90 px-3 py-1.5 text-xs font-bold text-white shadow">
              📍 {SHOP_CONFIG.area} · Open 7 AM – 10 PM
            </div>
          </div>
        </div>
      </section>

      {/* 2. Aaj ka Offer Board (Chalkboard Style) */}
      <section aria-label="Today's Shop Offers" className="kirana-chalkboard rounded-2xl p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
          <div className="flex items-center gap-2">
            <span className="rounded bg-saffron px-2.5 py-0.5 text-xs font-black uppercase text-saffron-foreground">
              Aaj ka Offer
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold text-amber-200">
              {copy.offerTitle}
            </h2>
          </div>
          <Link href="/offers" className="text-xs font-bold text-amber-300 underline">
            See all offers →
          </Link>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-white/15 bg-white/5 p-3.5">
            <p className="text-xs font-bold uppercase text-saffron">Free Delivery</p>
            <p className="mt-1 text-sm font-semibold text-white">{copy.offer1}</p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/5 p-3.5">
            <p className="text-xs font-bold uppercase text-saffron">Ration Savings</p>
            <p className="mt-1 text-sm font-semibold text-white">{copy.offer2}</p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/5 p-3.5">
            <p className="text-xs font-bold uppercase text-saffron">Easy Payment</p>
            <p className="mt-1 text-sm font-semibold text-white">{copy.offer3}</p>
          </div>
        </div>
      </section>

      {/* 3. Featured Shelf (Wooden plank kirana shelf — Section 12) */}
      <FeaturedShelf />

      {/* 4. Aisle Signs (Vibrant category boards) */}
      <section aria-labelledby="aisles-heading">
        <div className="flex items-end justify-between gap-2 mb-4">
          <div>
            <h2 id="aisles-heading" className="text-xl sm:text-2xl font-extrabold text-foreground">
              {copy.aisleHeading}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">{copy.aisleSub}</p>
          </div>
          <Link href="/aisles" className="text-xs font-bold text-signboard underline">
            All 10 aisles →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {AISLES.map((aisle) => (
            <Link
              key={aisle.slug}
              href={`/aisles/${aisle.slug}`}
              style={{
                backgroundColor: aisle.accentBg,
                borderColor: aisle.accentBorder,
              }}
              className="group flex flex-col justify-between rounded-xl border-2 p-3 transition hover:-translate-y-0.5 hover:shadow-card"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-2xl" aria-hidden="true">
                  {aisle.emoji}
                </span>
                <img
                  src={aisle.image}
                  alt=""
                  loading="lazy"
                  className="h-12 w-12 object-contain transition group-hover:scale-105"
                />
              </div>
              <div className="mt-2">
                <p className="text-sm font-extrabold text-foreground leading-tight">
                  {lang === "hi" ? aisle.nameHi : aisle.name}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground line-clamp-1">
                  {lang === "hi" ? aisle.taglineHi : aisle.tagline}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Popular Shelf */}
      <section id="popular-shelf" aria-labelledby="popular-heading" className="scroll-mt-28">
        <div className="kirana-shelf-strip rounded-t-xl px-4 py-3 flex items-end justify-between gap-2">
          <div>
            <h2 id="popular-heading" className="text-xl sm:text-2xl font-extrabold text-foreground">
              {copy.popularHeading}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">{copy.popularSub}</p>
          </div>
          <Link href="/search" className="text-xs font-bold text-signboard underline">
            View all items →
          </Link>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {popularProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 6. Monthly Ration Counter */}
      <section
        aria-labelledby="ration-heading"
        className="rounded-2xl border-2 border-signboard/30 bg-gradient-to-br from-emerald-50 via-background to-amber-50 p-5 sm:p-7"
      >
        <div className="grid gap-6 md:grid-cols-12 md:items-center">
          <div className="space-y-3 md:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-signboard px-3 py-1 text-xs font-bold text-white">
              <ClipboardList className="h-3.5 w-3.5" />
              Ghar ka Stock · Monthly Ration
            </span>
            <h2 id="ration-heading" className="text-2xl font-extrabold text-foreground">
              {copy.rationHeading}
            </h2>
            <p className="text-sm text-muted-foreground">{copy.rationSub}</p>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link
                href="/ration"
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-signboard px-5 py-2.5 text-sm font-extrabold text-white hover:bg-signboard-dark"
              >
                {copy.createRationList}
              </Link>
              <button
                type="button"
                onClick={() => setVoiceOpen(true)}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-bold text-foreground hover:bg-muted"
              >
                <Mic className="h-4 w-4 text-pricetag" />
                {copy.speakRationList}
              </button>
              <label className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-bold text-foreground hover:bg-muted">
                <Camera className="h-4 w-4 text-signboard" />
                <span>{uploadedListName ? `Uploaded: ${uploadedListName}` : copy.uploadRationPhoto}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setUploadedListName(f.name);
                  }}
                />
              </label>
            </div>

            {uploadedListName && (
              <div className="rounded-xl border border-emerald-300 bg-white p-3 text-xs">
                <p className="font-bold text-signboard">
                  ✓ Photo &ldquo;{uploadedListName}&rdquo; selected — send directly to our counter on WhatsApp:
                </p>
                <a
                  href={buildWhatsAppLink(
                    `Namaste, I am sending my handwritten monthly ration list photo (${uploadedListName}).`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Send List Photo on WhatsApp
                </a>
              </div>
            )}
          </div>

          {/* Ready Packs: 1 Person & Family of 4 */}
          <div className="grid gap-3 sm:grid-cols-2 md:col-span-6">
            {[rationPack1, rationPack4]
              .filter(Boolean)
              .map((pack) => (
                <div
                  key={pack!.id}
                  className="flex flex-col justify-between rounded-xl border border-border bg-card p-4 shadow-card"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-saffron-light px-2 py-0.5 text-[11px] font-bold text-saffron-foreground">
                        Save ₹{pack!.mrp - pack!.price}
                      </span>
                      <span className="text-xs font-semibold text-muted-foreground">
                        {pack!.unit}
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-extrabold text-foreground">
                      {lang === "hi" ? pack!.nameHi : pack!.name}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {lang === "hi" ? pack!.descriptionHi : pack!.description}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                    <div>
                      <span className="text-lg font-black text-pricetag">₹{pack!.price}</span>
                      <span className="ml-1.5 text-xs text-muted-foreground line-through">
                        ₹{pack!.mrp}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToBasket(pack!, 1)}
                      className="min-h-[42px] rounded-lg bg-signboard px-3.5 py-1.5 text-xs font-bold text-white hover:bg-signboard-dark"
                    >
                      + Add Pack
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </section>

      {/* 7. Delivery Scooter Strip & Structured Delivery Slots */}
      <section aria-labelledby="delivery-heading" className="rounded-2xl border border-border bg-card p-5 shadow-card">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <img
              src="/images/delivery-scooter.webp"
              alt="Neighborhood kirana scooter delivery rider with grocery crate"
              loading="lazy"
              className="aspect-video w-full rounded-xl object-cover border border-border"
            />
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
              <span className="rounded-lg bg-trust-light px-2.5 py-1 text-trust">UPI Accepted</span>
              <span className="rounded-lg bg-trust-light px-2.5 py-1 text-trust">Cash on Delivery</span>
              <span className="rounded-lg bg-trust-light px-2.5 py-1 text-trust">Card at Door</span>
              <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-signboard">Free Delivery ₹499+</span>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-trust">
                <Truck className="h-4 w-4" />
                Local Scooter Delivery
              </p>
              <h2 id="delivery-heading" className="text-xl sm:text-2xl font-extrabold text-foreground">
                {copy.deliveryHeading}
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground">{copy.deliverySub}</p>
            </div>

            {/* Structured Delivery Slots Grid */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {DELIVERY_SLOTS.map((slot) => (
                <div
                  key={slot.id}
                  className="flex items-center justify-between rounded-xl border border-border bg-background px-3.5 py-2.5"
                >
                  <div>
                    <p className="text-xs font-extrabold text-foreground">
                      {lang === "hi" ? slot.labelHi : slot.label}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {slot.spotsLeft} scooter spots open
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      slot.availability === "Filling fast"
                        ? "bg-amber-100 text-amber-900"
                        : "bg-emerald-100 text-emerald-900"
                    }`}
                  >
                    {lang === "hi" ? slot.availabilityHi : slot.availability}
                  </span>
                </div>
              ))}
            </div>

            {/* Delivery Areas Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/60 px-3.5 py-2.5 text-xs">
              <div className="flex flex-wrap gap-2">
                <span className="font-bold text-foreground">Pincodes:</span>
                {DELIVERY_ZONES.map((z) => (
                  <span key={z.pincode} className="rounded bg-card px-2 py-0.5 font-semibold border border-border">
                    {z.pincode} (₹{z.deliveryCharge})
                  </span>
                ))}
              </div>
              <Link href="/delivery" className="font-bold text-signboard underline">
                Full area chart →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Shopkeeper Trust Section */}
      <section aria-labelledby="trust-heading" className="rounded-2xl border border-border bg-card p-5 sm:p-7 shadow-card">
        <div className="grid gap-6 md:grid-cols-12 md:items-center">
          <div className="flex items-center gap-4 md:col-span-5">
            <img
              src="/images/owner.webp"
              alt={`${SHOP_CONFIG.ownerName}, Owner of ${SHOP_CONFIG.shopName}`}
              loading="lazy"
              className="h-28 w-28 sm:h-36 sm:w-36 shrink-0 rounded-2xl object-cover border-2 border-saffron shadow"
            />
            <img
              src="/images/shelf-aisle.webp"
              alt="Clean stocked shelves inside the kirana store"
              loading="lazy"
              className="h-28 sm:h-36 flex-1 rounded-2xl object-cover border border-border"
            />
          </div>

          <div className="space-y-3 md:col-span-7">
            <h2 id="trust-heading" className="text-xl sm:text-2xl font-extrabold text-foreground">
              {copy.trustHeading}
            </h2>
            <p className="text-sm text-muted-foreground">
              Serving <strong>{SHOP_CONFIG.area}</strong> since{" "}
              <strong>{SHOP_CONFIG.sinceYear}</strong>. Every sack of atta, chawal, and dal is checked at our counter before packing. Call or WhatsApp {SHOP_CONFIG.ownerName} anytime if an item is missing or damaged.
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs font-bold">
              <div className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2">
                <ShieldCheck className="h-4 w-4 text-signboard shrink-0" />
                <span>FSSAI: {SHOP_CONFIG.fssaiNumber}</span>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2">
                <CheckCircle2 className="h-4 w-4 text-signboard shrink-0" />
                <span>GST Bill Provided</span>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2">
                <CheckCircle2 className="h-4 w-4 text-signboard shrink-0" />
                <span>Same-Day Easy Return</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <VoiceSearchDialog open={voiceOpen} onClose={() => setVoiceOpen(false)} />
    </div>
  );
}
