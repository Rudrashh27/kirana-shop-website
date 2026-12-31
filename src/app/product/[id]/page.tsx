"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Check,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBasket,
  Truck,
} from "lucide-react";
import { useShop } from "@/components/providers/shop-provider";
import { buildWhatsAppLink } from "@/lib/shop-config";
import { ProductCard } from "@/components/shop/product-card";

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { catalog, lang, addToBasket, pincode, pincodeDeliverable, deliveryEta } =
    useShop();

  const product = catalog.find((p) => p.id === params?.id);
  const [qty, setQty] = useState(1);
  const [showBack, setShowBack] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const frequentlyBought = useMemo(() => {
    if (!product) return [];
    const list = (product.frequentlyBoughtWith || [])
      .map((id) => catalog.find((c) => c.id === id))
      .filter(Boolean);
    return list;
  }, [product, catalog]);

  const shopkeeperSuggests = useMemo(() => {
    if (!product) return [];
    return catalog
      .filter((c) => c.id !== product.id && c.category === product.category)
      .slice(0, 4);
  }, [product, catalog]);

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center space-y-3">
        <h1 className="text-2xl font-bold">Item not found</h1>
        <Link href="/" className="font-bold text-signboard underline">
          Return to shop front
        </Link>
      </div>
    );
  }

  const displayName = lang === "hi" ? product.nameHi : product.name;
  const displayDesc = lang === "hi" ? product.descriptionHi : product.description;
  const savings = Math.max(0, product.mrp - product.price);
  const discountPct =
    product.mrp > product.price ? Math.round((savings / product.mrp) * 100) : 0;
  const isOut = product.stockStatus === "out_of_stock";

  const handleAdd = () => {
    addToBasket(product, qty);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-3 py-5 sm:px-4">
      <nav aria-label="Breadcrumb" className="text-xs font-semibold text-muted-foreground">
        <Link href="/" className="hover:text-signboard">Home</Link> /{" "}
        <Link href={`/aisles/${product.category}`} className="hover:text-signboard capitalize">
          {product.category.replace(/-/g, " ")}
        </Link>{" "}
        / <span className="text-foreground">{displayName}</span>
      </nav>

      <div className="grid gap-6 rounded-2xl border border-border bg-card p-5 sm:p-7 shadow-card md:grid-cols-12">
        {/* Image Column */}
        <div className="md:col-span-5 space-y-3">
          <div className="flex aspect-square items-center justify-center rounded-2xl border border-border bg-muted/40 p-6">
            <img
              src={showBack && product.backImage ? product.backImage : product.image}
              alt={displayName}
              className="max-h-72 w-auto object-contain"
            />
          </div>
          {product.backImage && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowBack(false)}
                className={`flex-1 rounded-lg border py-2 text-xs font-bold ${
                  !showBack ? "border-signboard bg-signboard text-white" : "border-border bg-card"
                }`}
              >
                Front Packet
              </button>
              <button
                type="button"
                onClick={() => setShowBack(true)}
                className={`flex-1 rounded-lg border py-2 text-xs font-bold ${
                  showBack ? "border-signboard bg-signboard text-white" : "border-border bg-card"
                }`}
              >
                Pack Info & Nutrition
              </button>
            </div>
          )}
        </div>

        {/* Details Column */}
        <div className="md:col-span-7 space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-signboard">
              {product.brand} · {product.unit}
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-foreground">
              {displayName}
            </h1>
          </div>

          <div className="flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-black text-pricetag">₹{product.price}</span>
            {savings > 0 && (
              <>
                <span className="text-base text-muted-foreground line-through">
                  MRP ₹{product.mrp}
                </span>
                <span className="rounded-lg bg-saffron-light px-2.5 py-1 text-xs font-extrabold text-saffron-foreground">
                  Save ₹{savings} ({discountPct}% off)
                </span>
              </>
            )}
          </div>

          {/* Stock Status */}
          <div>
            {isOut ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-red-50 px-3 py-1 text-xs font-bold text-red-800">
                ✕ Out of stock right now
              </span>
            ) : product.stockStatus === "low_stock" ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900">
                !{" "}
                {product.lowStockRemaining
                  ? `Only ${product.lowStockRemaining} left on shelf`
                  : "Running low on shelf"}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-900">
                ✓ In stock at shop
              </span>
            )}
          </div>

          <p className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-sm text-foreground">
            <strong className="text-signboard">Shopkeeper note:</strong> {displayDesc}
          </p>

          {/* Delivery estimate by pincode */}
          <div className="flex items-center gap-2 rounded-xl bg-trust-light/60 px-3.5 py-2.5 text-xs font-bold text-trust">
            <Truck className="h-4 w-4 shrink-0" />
            <span>
              {pincodeDeliverable
                ? `Delivery to ${pincode}: ${deliveryEta} (Free above ₹499)`
                : `Check pincode ${pincode} in header for local delivery slot`}
            </span>
          </div>

          {/* Quantity Selector + Add to Basket + Buy Now */}
          {!isOut ? (
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="inline-flex min-h-[48px] items-center rounded-xl border border-border bg-background">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-12 w-11 items-center justify-center hover:bg-muted rounded-l-xl"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-base font-extrabold">{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => q + 1)}
                  className="flex h-12 w-11 items-center justify-center hover:bg-muted rounded-r-xl"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-signboard px-5 py-3 text-sm font-extrabold text-white shadow hover:bg-signboard-dark"
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" /> Added to Basket
                  </>
                ) : (
                  <>
                    <ShoppingBasket className="h-4 w-4" /> Add to Basket · ₹{product.price * qty}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  addToBasket(product, qty);
                  router.push("/checkout");
                }}
                className="min-h-[48px] rounded-xl border-2 border-signboard px-5 py-3 text-sm font-extrabold text-signboard hover:bg-signboard/5"
              >
                Buy Now
              </button>
            </div>
          ) : (
            <div className="pt-2">
              <a
                href={buildWhatsAppLink(
                  `Namaste, please notify me when ${product.name} (${product.unit}) is back in stock.`
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-amber-600 px-5 py-3 text-sm font-bold text-white"
              >
                <MessageCircle className="h-4 w-4" />
                Notify me / Ask shopkeeper on WhatsApp
              </a>
            </div>
          )}

          {/* Ask shopkeeper about this item */}
          <div className="border-t border-border pt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-muted-foreground">
              Need loose weight or a different brand?
            </span>
            <a
              href={buildWhatsAppLink(
                `Namaste, I have a question about ${product.name} (${product.unit}).`
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-bold text-signboard underline"
            >
              <MessageCircle className="h-3.5 w-3.5" /> Ask shopkeeper about this item
            </a>
          </div>
        </div>
      </div>

      {/* Frequently Bought Together */}
      {frequentlyBought.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-foreground">
            Frequently bought together
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {frequentlyBought.map((p) => (
              <ProductCard key={p!.id} product={p!} />
            ))}
          </div>
        </section>
      )}

      {/* Shopkeeper Suggests */}
      {shopkeeperSuggests.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-foreground">
            Shopkeeper suggests
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {shopkeeperSuggests.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
