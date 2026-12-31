"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { AISLES } from "@/lib/catalog";
import { useShop } from "@/components/providers/shop-provider";
import { ProductCard } from "@/components/shop/product-card";

export default function AisleDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || "atta-rice-dal";
  const { lang, catalog } = useShop();

  const aisle = AISLES.find((a) => a.slug === slug);
  const aisleProducts = useMemo(
    () => catalog.filter((p) => p.category === slug),
    [catalog, slug]
  );

  const [localSearch, setLocalSearch] = useState("");
  const [brandFilter, setBrandFilter] = useState("all");
  const [sizeFilter, setSizeFilter] = useState("all");
  const [maxPrice, setMaxPrice] = useState<number>(5000);
  const [inStockOnly, setInStockOnly] = useState(false);

  const brands = useMemo(
    () => Array.from(new Set(aisleProducts.map((p) => p.brand))),
    [aisleProducts]
  );
  const sizes = useMemo(
    () => Array.from(new Set(aisleProducts.map((p) => p.size))),
    [aisleProducts]
  );

  const filtered = useMemo(() => {
    const q = localSearch.trim().toLowerCase();
    return aisleProducts.filter((p) => {
      if (brandFilter !== "all" && p.brand !== brandFilter) return false;
      if (sizeFilter !== "all" && p.size !== sizeFilter) return false;
      if (p.price > maxPrice) return false;
      if (inStockOnly && p.stockStatus === "out_of_stock") return false;
      if (
        q &&
        !`${p.name} ${p.nameHi} ${p.brand} ${p.unit}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [aisleProducts, brandFilter, sizeFilter, maxPrice, inStockOnly, localSearch]);

  if (!aisle) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <h1 className="text-2xl font-bold">Aisle not found</h1>
        <Link href="/aisles" className="mt-4 inline-block font-bold text-signboard underline">
          Back to all aisles
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-3 py-5 sm:px-4">
      {/* Aisle Sign Header with Category Name and Shelf Photo */}
      <div className="overflow-hidden rounded-2xl border-2 border-signboard/30 bg-card shadow-card">
        <div className="grid items-center md:grid-cols-12">
          <div className="p-5 sm:p-6 md:col-span-7">
            <Link href="/aisles" className="text-xs font-bold text-signboard underline">
              ← All Aisles
            </Link>
            <div className="mt-2 flex items-center gap-2.5">
              <span className="text-3xl" aria-hidden="true">
                {aisle.emoji}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                {lang === "hi" ? aisle.nameHi : aisle.name}
              </h1>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {lang === "hi" ? aisle.taglineHi : aisle.tagline}
            </p>

            {/* Search inside this aisle */}
            <search className="mt-4 block max-w-md">
              <form
                onSubmit={(e) => e.preventDefault()}
                className="flex items-center rounded-xl border border-border bg-background px-3"
              >
                <Search className="h-4 w-4 text-muted-foreground" />
                <label htmlFor="aisle-search" className="sr-only">
                  Search inside {aisle.name}
                </label>
                <input
                  id="aisle-search"
                  type="search"
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  placeholder={`Search in ${aisle.name}…`}
                  className="min-h-[44px] w-full bg-transparent px-2 text-sm focus:outline-none"
                />
              </form>
            </search>
          </div>

          <div className="h-40 md:col-span-5 md:h-52">
            <img
              src="/images/shelf-aisle.webp"
              alt={`${aisle.name} shelf at the store`}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Simple Filters: Brand, Size, Price, In Stock */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-3 text-xs">
        <span className="inline-flex items-center gap-1 font-bold text-foreground">
          <SlidersHorizontal className="h-4 w-4 text-signboard" />
          Filter Shelf:
        </span>

        <label className="flex items-center gap-1.5">
          <span className="font-semibold text-muted-foreground">Brand:</span>
          <select
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            className="min-h-[38px] rounded-lg border border-border bg-background px-2 font-semibold"
          >
            <option value="all">All Brands</option>
            {brands.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-1.5">
          <span className="font-semibold text-muted-foreground">Size:</span>
          <select
            value={sizeFilter}
            onChange={(e) => setSizeFilter(e.target.value)}
            className="min-h-[38px] rounded-lg border border-border bg-background px-2 font-semibold"
          >
            <option value="all">All Sizes</option>
            {sizes.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-1.5">
          <span className="font-semibold text-muted-foreground">Price:</span>
          <select
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="min-h-[38px] rounded-lg border border-border bg-background px-2 font-semibold"
          >
            <option value={5000}>Any Price</option>
            <option value={100}>Under ₹100</option>
            <option value={250}>Under ₹250</option>
            <option value={500}>Under ₹500</option>
          </select>
        </label>

        <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3 font-semibold">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 accent-signboard"
          />
          In stock only
        </label>
      </div>

      {/* Shelf Rows with Shelf Strip Background */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center space-y-2">
          <p className="font-bold text-foreground">
            No items match your filter in this aisle.
          </p>
          <button
            type="button"
            onClick={() => {
              setBrandFilter("all");
              setSizeFilter("all");
              setMaxPrice(5000);
              setInStockOnly(false);
              setLocalSearch("");
            }}
            className="rounded-lg bg-signboard px-4 py-2 text-xs font-bold text-white"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="kirana-shelf-strip rounded-t-xl px-4 py-2 text-xs font-bold text-muted-foreground">
            Showing {filtered.length} items on {aisle.name} rack
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
