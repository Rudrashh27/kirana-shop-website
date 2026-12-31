"use client";

import React from "react";
import Link from "next/link";
import { Minus, Plus, MessageCircle } from "lucide-react";
import { useShop } from "@/components/providers/shop-provider";
import { t } from "@/lib/i18n";
import { buildWhatsAppLink } from "@/lib/shop-config";
import { ProductWithAvailability } from "@/lib/types";

export function ProductCard({ product }: { product: ProductWithAvailability }) {
  const { lang, basket, addToBasket, updateBasketQty } = useShop();
  const copy = t(lang);

  const inBasket = basket.find((b) => b.productId === product.id);
  const discountPct =
    product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;
  const displayName = lang === "hi" ? product.nameHi : product.name;
  const isOut = product.stockStatus === "out_of_stock";

  return (
    <article className="flex flex-col justify-between rounded-xl border border-border bg-card p-3 shadow-card transition hover:border-signboard/50">
      <div>
        {/* Discount + Stock header */}
        <div className="flex items-center justify-between gap-1 mb-2 min-h-[22px]">
          {discountPct > 0 ? (
            <span className="rounded bg-saffron-light px-1.5 py-0.5 text-[11px] font-extrabold text-saffron-foreground">
              {discountPct}% OFF
            </span>
          ) : (
            <span />
          )}

          {/* Never rely on colour alone for stock status */}
          {product.stockStatus === "out_of_stock" ? (
            <span className="inline-flex items-center gap-1 rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-bold text-red-800 border border-red-200">
              ✕ {copy.outOfStock}
            </span>
          ) : product.stockStatus === "low_stock" ? (
            <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-900 border border-amber-300">
              !{" "}
              {product.lowStockRemaining
                ? `Only ${product.lowStockRemaining} left`
                : "Low stock"}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-900 border border-emerald-200">
              ✓ {copy.inStock}
            </span>
          )}
        </div>

        {/* Packet image */}
        <Link
          href={`/product/${product.id}`}
          className="mb-2.5 flex aspect-[4/3] items-center justify-center rounded-lg bg-muted/40 p-2"
        >
          <img
            src={product.image}
            alt={displayName}
            loading="lazy"
            className={`max-h-28 w-auto object-contain ${isOut ? "opacity-55 grayscale" : ""}`}
          />
        </Link>

        {/* Title + Unit */}
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          {product.brand} · {product.unit}
        </p>
        <Link href={`/product/${product.id}`}>
          <h3 className="mt-0.5 line-clamp-2 text-sm font-bold text-foreground hover:text-signboard leading-snug">
            {displayName}
          </h3>
        </Link>
      </div>

      {/* Price tag + Add button */}
      <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-border/70">
        <div>
          <span className="block text-base font-extrabold text-pricetag leading-none">
            ₹{product.price}
          </span>
          {product.mrp > product.price && (
            <span className="text-[11px] text-muted-foreground line-through">
              ₹{product.mrp}
            </span>
          )}
        </div>

        {isOut ? (
          <a
            href={buildWhatsAppLink(`Namaste, when will ${product.name} (${product.unit}) be back in stock?`)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[42px] items-center gap-1 rounded-lg border border-amber-400 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-100"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Ask
          </a>
        ) : inBasket ? (
          <div className="inline-flex min-h-[42px] items-center rounded-lg border-2 border-signboard bg-signboard text-white">
            <button
              type="button"
              aria-label={`Decrease quantity of ${product.name}`}
              onClick={() => updateBasketQty(product.id, inBasket.quantity - 1)}
              className="flex h-10 w-9 items-center justify-center hover:bg-signboard-dark rounded-l-md"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="px-2 text-sm font-extrabold">{inBasket.quantity}</span>
            <button
              type="button"
              aria-label={`Increase quantity of ${product.name}`}
              onClick={() => addToBasket(product, 1)}
              className="flex h-10 w-9 items-center justify-center hover:bg-signboard-dark rounded-r-md"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => addToBasket(product, 1)}
            className="min-h-[42px] rounded-lg border-2 border-signboard bg-signboard px-4 py-1.5 text-xs font-extrabold text-white hover:bg-signboard-dark"
          >
            + {copy.addBtn}
          </button>
        )}
      </div>
    </article>
  );
}
