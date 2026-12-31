"use client";

import React, { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useShop } from "@/components/providers/shop-provider";
import { ProductShelf, RailGarment } from "@/components/ui/product-shelf";

export function FeaturedShelf() {
  const { catalog, lang, addToBasket, deliveryEta, pincodeDeliverable } = useShop();
  const router = useRouter();

  const featuredProducts = useMemo(() => {
    const picked = catalog.filter((p) => p.featured).slice(0, 7);
    return picked.length > 0 ? picked : catalog.slice(0, 7);
  }, [catalog]);

  const railItems: RailGarment[] = useMemo(
    () =>
      featuredProducts.map((p) => {
        const stockLabel =
          p.stockStatus === "out_of_stock"
            ? "Out of stock"
            : p.stockStatus === "low_stock"
              ? p.lowStockRemaining
                ? `Only ${p.lowStockRemaining} left`
                : "Running low"
              : "In stock";

        return {
          id: p.id,
          productId: p.id,
          name: lang === "hi" ? p.nameHi : p.name,
          description: lang === "hi" ? p.descriptionHi : p.description,
          tag: `₹${p.price}`,
          price: p.price,
          mrp: p.mrp,
          unit: p.unit,
          inStock: p.stockStatus !== "out_of_stock",
          stockStatus: p.stockStatus,
          lowStockRemaining: p.lowStockRemaining,
          brand: p.brand,
          image: p.image,
          backImage: p.backImage,
          nutritionImage: p.backImage,
          details: [
            `Brand: ${p.brand}`,
            `Pack: ${p.unit}`,
            `Shelf life: ${p.shelfLife}`,
            `Status: ${stockLabel}`,
          ],
          deliveryEstimate: pincodeDeliverable
            ? deliveryEta
            : "Delivered today, 6–8 PM",
        };
      }),
    [featuredProducts, lang, deliveryEta, pincodeDeliverable]
  );

  const handleAddById = (productId: string) => {
    const found = catalog.find((p) => p.id === productId);
    if (found) addToBasket(found, 1);
  };

  const handleBuyNow = (productId: string) => {
    const found = catalog.find((p) => p.id === productId);
    if (found && found.stockStatus !== "out_of_stock") {
      addToBasket(found, 1);
      router.push("/basket");
    }
  };

  return (
    <ProductShelf
      items={railItems}
      hanger="none"
      autoplay={true}
      interval={3200}
      labels={{
        front: lang === "hi" ? "पैकेट" : "Product",
        back: lang === "hi" ? "जानकारी" : "Info",
        close: lang === "hi" ? "बंद करें" : "Close",
        show: lang === "hi" ? "देखें" : "Show",
      }}
      eyebrow={lang === "hi" ? "ताज़ा माल, दुकान से" : "Taaza maal, dukaan se"}
      heading={lang === "hi" ? "आज का ताज़ा स्टॉक" : "Aaj ka Fresh Stock"}
      caption={
        lang === "hi"
          ? "पैकेट पर टैप या स्वाइप करें — पूरी जानकारी देखें"
          : "Hover or swipe — packets turn to show details"
      }
      action={
        <a
          href="#popular-shelf"
          className="inline-flex min-h-[40px] items-center rounded-lg border border-border bg-muted/60 px-3 py-1.5 text-xs font-bold text-signboard hover:bg-muted"
        >
          {lang === "hi" ? "पूरा रैक देखें →" : "See full shelf →"}
        </a>
      }
      onAddToBasket={handleAddById}
      onBuyNow={handleBuyNow}
    />
  );
}
