"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { SHOP_CONFIG, checkPincodeZone } from "@/lib/shop-config";
import { BasketItem, Language, ProductWithAvailability } from "@/lib/types";

interface ShopContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  pincode: string;
  setPincode: (pin: string) => void;
  pincodeDeliverable: boolean;
  deliveryEta: string;
  basket: BasketItem[];
  basketCount: number;
  basketSubtotal: number;
  basketSavings: number;
  addToBasket: (product: ProductWithAvailability, qty?: number) => void;
  updateBasketQty: (productId: string, qty: number) => void;
  removeFromBasket: (productId: string) => void;
  clearBasket: () => void;
  toastMessage: string | null;
  dismissToast: () => void;
  catalog: ProductWithAvailability[];
  refreshCatalog: () => Promise<void>;
}

const ShopContext = createContext<ShopContextValue | null>(null);

const STORAGE_BASKET = "kirana_basket_v1";
const STORAGE_LANG = "kirana_lang_v1";
const STORAGE_PINCODE = "kirana_pincode_v1";

export function ShopProvider({
  children,
  initialCatalog,
}: {
  children: React.ReactNode;
  initialCatalog: ProductWithAvailability[];
}) {
  const [lang, setLangState] = useState<Language>("en");
  const [pincode, setPincodeState] = useState<string>("110001");
  const [basket, setBasket] = useState<BasketItem[]>([]);
  const [catalog, setCatalog] = useState<ProductWithAvailability[]>(initialCatalog);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setCatalog(initialCatalog);
  }, [initialCatalog]);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(STORAGE_LANG) as Language | null;
      if (savedLang === "en" || savedLang === "hi") setLangState(savedLang);
      const savedPin = localStorage.getItem(STORAGE_PINCODE);
      if (savedPin) setPincodeState(savedPin);
      const savedBasket = localStorage.getItem(STORAGE_BASKET);
      if (savedBasket) {
        const parsed = JSON.parse(savedBasket);
        if (Array.isArray(parsed)) setBasket(parsed);
      }
    } catch {
      // ignore localStorage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BASKET, JSON.stringify(basket));
    } catch {
      // ignore
    }
  }, [basket]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_LANG, next);
    } catch {}
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === "en" ? "hi" : "en");
  }, [lang, setLang]);

  const setPincode = useCallback((pin: string) => {
    const clean = pin.replace(/\D/g, "").slice(0, 6);
    setPincodeState(clean);
    try {
      localStorage.setItem(STORAGE_PINCODE, clean);
    } catch {}
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const refreshCatalog = useCallback(async () => {
    try {
      const res = await fetch("/api/catalog", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.products)) {
          setCatalog(data.products);
        }
      }
    } catch {
      // ignore network error
    }
  }, []);

  const addToBasket = useCallback(
    (product: ProductWithAvailability, qty = 1) => {
      if (product.stockStatus === "out_of_stock") {
        showToast(
          lang === "hi"
            ? `${product.nameHi} अभी स्टॉक में नहीं है`
            : `${product.name} is currently out of stock`
        );
        return;
      }
      setBasket((prev) => {
        const idx = prev.findIndex((i) => i.productId === product.id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + qty };
          return copy;
        }
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            nameHi: product.nameHi,
            brand: product.brand,
            unit: product.unit,
            price: product.price,
            mrp: product.mrp,
            image: product.image,
            quantity: qty,
          },
        ];
      });
      showToast(
        lang === "hi"
          ? `${product.nameHi} (${product.unit}) झोले में जुड़ा`
          : `Added ${product.name} (${product.unit}) to Basket`
      );
    },
    [lang, showToast]
  );

  const updateBasketQty = useCallback((productId: string, qty: number) => {
    setBasket((prev) => {
      if (qty <= 0) return prev.filter((i) => i.productId !== productId);
      return prev.map((i) =>
        i.productId === productId ? { ...i, quantity: qty } : i
      );
    });
  }, []);

  const removeFromBasket = useCallback((productId: string) => {
    setBasket((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearBasket = useCallback(() => {
    setBasket([]);
  }, []);

  const zoneInfo = useMemo(() => checkPincodeZone(pincode), [pincode]);

  const basketCount = useMemo(
    () => basket.reduce((sum, i) => sum + i.quantity, 0),
    [basket]
  );

  const basketSubtotal = useMemo(
    () => basket.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [basket]
  );

  const basketSavings = useMemo(
    () =>
      basket.reduce(
        (sum, i) => sum + Math.max(0, i.mrp - i.price) * i.quantity,
        0
      ),
    [basket]
  );

  const deliveryEta = zoneInfo.deliverable
    ? lang === "hi"
      ? zoneInfo.zone?.etaTextHi ?? "आज शाम 6–8 बजे डिलीवरी"
      : zoneInfo.zone?.etaText ?? "Delivered today, 6–8 PM"
    : lang === "hi"
      ? `केवल ${SHOP_CONFIG.area} पिनकोड में डिलीवरी`
      : "Enter a local pincode (110001–110004) to check delivery";

  return (
    <ShopContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        pincode,
        setPincode,
        pincodeDeliverable: zoneInfo.deliverable,
        deliveryEta,
        basket,
        basketCount,
        basketSubtotal,
        basketSavings,
        addToBasket,
        updateBasketQty,
        removeFromBasket,
        clearBasket,
        toastMessage,
        dismissToast: () => setToastMessage(null),
        catalog,
        refreshCatalog,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside ShopProvider");
  return ctx;
}
