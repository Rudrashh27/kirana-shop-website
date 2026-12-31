"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Mic,
  Phone,
  Search,
  ShoppingBasket,
  MessageCircle,
  Languages,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useShop } from "@/components/providers/shop-provider";
import { t } from "@/lib/i18n";
import {
  SHOP_CONFIG,
  buildTelLink,
  buildWhatsAppLink,
  isShopCurrentlyOpen,
} from "@/lib/shop-config";
import { VoiceSearchDialog } from "@/components/search/voice-search-dialog";

export function SignboardHeader() {
  const {
    lang,
    toggleLang,
    pincode,
    setPincode,
    pincodeDeliverable,
    deliveryEta,
    basketCount,
    basketSubtotal,
    toastMessage,
    dismissToast,
  } = useShop();
  const copy = t(lang);
  const router = useRouter();
  const openNow = isShopCurrentlyOpen();

  const [query, setQuery] = useState("");
  const [pinInput, setPinInput] = useState(pincode);
  const [pinChecked, setPinChecked] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  };

  const handlePincodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPincode(pinInput);
    setPinChecked(true);
  };

  return (
    <>
      <a href="#main-content" className="skip-link visually-hidden rounded bg-saffron px-3 py-2 text-sm font-bold text-saffron-foreground shadow">
        Skip to shop content
      </a>

      <header className="sticky top-0 z-40 border-b-4 border-saffron bg-signboard text-signboard-foreground shadow-md">
        {/* Top utility strip: hours, trust line, phone, WhatsApp, EN/HI toggle */}
        <div className="border-b border-white/15 bg-signboard-dark/70 px-3 py-1.5 text-xs">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-semibold ${
                  openNow
                    ? "bg-emerald-900/90 text-emerald-100 border border-emerald-400/40"
                    : "bg-amber-950 text-amber-200 border border-amber-400/40"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${openNow ? "bg-emerald-400" : "bg-amber-400"}`}
                />
                {openNow ? copy.openNow : copy.closedNow} ·{" "}
                {lang === "hi" ? SHOP_CONFIG.hours.displayHi : SHOP_CONFIG.hours.display}
              </span>
              <span className="hidden md:inline text-emerald-100/80">
                {copy.trustEndorsement}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={buildTelLink()}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-emerald-50 hover:bg-white/10"
              >
                <Phone className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{SHOP_CONFIG.phone}</span>
              </a>
              <a
                href={buildWhatsAppLink("Namaste, I want to place a kirana order.")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-1 font-semibold text-white hover:bg-emerald-500"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={toggleLang}
                aria-label="Switch language between English and Hindi"
                className="inline-flex items-center gap-1 rounded-md border border-saffron/70 bg-saffron px-2.5 py-1 font-bold text-saffron-foreground hover:bg-amber-400"
              >
                <Languages className="h-3.5 w-3.5" />
                <span>{lang === "en" ? "हिंदी" : "English"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Signboard Row */}
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-3 py-2.5 sm:px-4">
          {/* Logo + Shop Wordmark */}
          <Link href="/" className="flex items-center gap-2.5 rounded-lg pr-2">
            <img
              src="/logo.svg"
              alt={`${SHOP_CONFIG.shopName} logo`}
              width={44}
              height={44}
              className="h-11 w-11 shrink-0 rounded-xl border border-saffron/60 shadow-sm"
            />
            <div>
              <p className="text-base sm:text-xl font-extrabold tracking-tight text-white leading-none">
                {SHOP_CONFIG.shopName}
              </p>
              <p className="mt-0.5 text-[11px] sm:text-xs font-medium text-amber-200">
                {copy.tagline}
              </p>
            </div>
          </Link>

          {/* Pincode Checker */}
          <form
            onSubmit={handlePincodeSubmit}
            className="order-3 flex w-full items-center gap-1.5 rounded-xl bg-white/10 px-2.5 py-1.5 text-xs lg:order-2 lg:w-auto"
          >
            <MapPin className="h-4 w-4 shrink-0 text-saffron" aria-hidden="true" />
            <label htmlFor="header-pincode" className="sr-only">
              {copy.pincodePrompt}
            </label>
            <input
              id="header-pincode"
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value.replace(/\D/g, "").slice(0, 6));
                setPinChecked(false);
              }}
              placeholder={copy.pincodePlaceholder}
              className="w-28 bg-transparent text-xs font-semibold text-white placeholder:text-emerald-100/70 focus:outline-none"
            />
            <button
              type="submit"
              className="min-h-[32px] rounded-lg bg-saffron px-2.5 py-1 text-xs font-bold text-saffron-foreground hover:bg-amber-400"
            >
              {copy.checkBtn}
            </button>
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-emerald-100">
              {pincodeDeliverable ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                  {pinChecked ? deliveryEta : `${pincode} ✓`}
                </>
              ) : (
                <>
                  <AlertCircle className="h-3.5 w-3.5 text-amber-300" />
                  Check area
                </>
              )}
            </span>
          </form>

          {/* Search Bar with Mic Button + Sticky Basket Chip */}
          <div className="order-2 flex w-full flex-1 items-center gap-2 lg:order-3 lg:w-auto lg:max-w-lg">
            <search className="flex-1">
              <form
                onSubmit={handleSearch}
                className="flex items-center rounded-xl border border-white/25 bg-white text-foreground shadow-inner"
              >
                <label htmlFor="header-search" className="sr-only">
                  {copy.searchPlaceholder}
                </label>
                <Search className="ml-3 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <input
                  id="header-search"
                  name="q"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={copy.searchPlaceholder}
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  className="min-h-[44px] w-full bg-transparent px-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setVoiceOpen(true)}
                  aria-label="Speak your item using voice search"
                  className="mr-1 inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-200"
                >
                  <Mic className="h-4 w-4 text-pricetag" />
                  <span className="hidden sm:inline">{copy.speakBtn}</span>
                </button>
              </form>
            </search>

            {/* Sticky Basket Chip */}
            <Link
              href="/basket"
              aria-label={`Open basket with ${basketCount} items, total ₹${basketSubtotal}`}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border-2 border-saffron bg-saffron px-3 py-1.5 text-sm font-extrabold text-saffron-foreground shadow hover:bg-amber-400"
            >
              <ShoppingBasket className="h-5 w-5" />
              <div className="leading-tight text-left">
                <span className="block text-[10px] uppercase tracking-wide">
                  {copy.basketLabel} ({basketCount})
                </span>
                <span className="block text-sm font-black">₹{basketSubtotal}</span>
              </div>
            </Link>
          </div>
        </div>

        {/* Secondary Aisle Strip Navigation (Desktop) */}
        <nav
          aria-label="Primary shop navigation"
          className="hidden border-t border-white/10 bg-signboard-dark/45 px-4 py-1.5 text-xs font-semibold text-emerald-50 md:block"
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Link href="/" className="hover:text-saffron">
                {copy.navHome}
              </Link>
              <Link href="/aisles" className="hover:text-saffron">
                All Aisles
              </Link>
              <Link href="/ration" className="hover:text-saffron">
                Monthly Ration
              </Link>
              <Link href="/offers" className="hover:text-saffron">
                Aaj ka Offer
              </Link>
              <Link href="/delivery" className="hover:text-saffron">
                Delivery Areas & Slots
              </Link>
              <Link href="/track" className="hover:text-saffron">
                Track Order
              </Link>
              <Link href="/counter" className="hover:text-saffron">
                Shop Counter
              </Link>
            </div>
            <Link href="/about" className="text-amber-200 hover:text-white">
              About Shop
            </Link>
          </div>
        </nav>
      </header>

      {/* Non-blocking Basket Update Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-xl border-2 border-saffron bg-signboard px-4 py-2.5 text-sm font-bold text-white shadow-xl md:bottom-6"
        >
          <span>✓ {toastMessage}</span>
          <Link
            href="/basket"
            onClick={dismissToast}
            className="rounded-lg bg-saffron px-2.5 py-1 text-xs font-extrabold text-saffron-foreground"
          >
            View Basket →
          </Link>
        </div>
      )}

      <VoiceSearchDialog open={voiceOpen} onClose={() => setVoiceOpen(false)} />
    </>
  );
}
