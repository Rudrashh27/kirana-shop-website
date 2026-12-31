"use client";

import React, {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { Check, MessageCircle, RotateCw, ShoppingBasket, X, ChevronLeft, ChevronRight } from "lucide-react";
import { buildWhatsAppLink } from "@/lib/shop-config";

export interface RailGarment {
  id: string;
  productId: string;
  name: string;
  description: string;
  tag: string;
  price: number;
  mrp?: number;
  unit: string;
  inStock: boolean;
  stockStatus?: "in_stock" | "low_stock" | "out_of_stock";
  lowStockRemaining?: number | null;
  brand?: string;
  image: string;
  backImage?: string;
  nutritionImage?: string;
  sideImage?: string;
  details: string[];
  deliveryEstimate?: string;
}

export interface ProductShelfLabels {
  front: string;
  back: string;
  close: string;
  show: string;
}

export interface ProductShelfProps {
  items: RailGarment[];
  hanger?: "none";
  autoplay?: boolean;
  interval?: number;
  labels?: ProductShelfLabels;
  eyebrow?: string;
  heading?: string;
  caption?: string;
  action?: React.ReactNode;
  onAddToBasket: (productId: string) => void;
  onBuyNow?: (productId: string) => void;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export function ProductShelf({
  items,
  autoplay = true,
  interval = 3200,
  labels = { front: "Product", back: "Info", close: "Close", show: "Show" },
  eyebrow,
  heading,
  caption,
  action,
  onAddToBasket,
  onBuyNow,
}: ProductShelfProps) {
  const shelfItems = useMemo(() => items.slice(0, 7), [items]);
  const stageRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const captionId = useId();
  const titleId = useId();

  const [containerWidth, setContainerWidth] = useState(960);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [turnedIndex, setTurnedIndex] = useState<number | null>(null);
  const [selectedItem, setSelectedItem] = useState<RailGarment | null>(null);
  const [showBackInDetail, setShowBackInDetail] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  // Physics refs for 1D spring/wobble on the wooden shelf
  const swings = useRef<Array<HTMLDivElement | null>>([]);
  const angles = useRef<number[]>([]);
  const velocities = useRef<number[]>([]);
  const targets = useRef<number[]>([]);
  const dragStartX = useRef<number | null>(null);
  const lastDragX = useRef<number>(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    ro.observe(el);
    setContainerWidth(el.clientWidth || 960);
    return () => ro.disconnect();
  }, []);

  // Responsive stage dimensions (no railY header space)
  const size = useMemo(() => {
    const carousel = containerWidth < 680;
    const h = carousel ? 210 : containerWidth < 960 ? 235 : 265;
    const plankHeight = Math.round(h * 0.045);
    const shelfY = Math.round(h * 0.98);
    const bottom = 1;
    const stageHeight = h * bottom + plankHeight + h * 0.06 + 34;
    const packetWidth = carousel ? Math.min(168, containerWidth * 0.48) : Math.min(138, (containerWidth - 48) / Math.max(shelfItems.length, 1) - 10);
    return { carousel, h, plankHeight, shelfY, stageHeight, packetWidth };
  }, [containerWidth, shelfItems.length]);

  // Initialize arrays
  useEffect(() => {
    angles.current = shelfItems.map(() => 0);
    velocities.current = shelfItems.map(() => 0);
    targets.current = shelfItems.map(() => 0);
  }, [shelfItems]);

  // Autoplay gentle spotlight turn (disabled under reducedMotion or pause)
  useEffect(() => {
    if (!autoplay || reducedMotion || isPaused || selectedItem || shelfItems.length === 0) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % shelfItems.length;
        setTurnedIndex(next);
        // Subtle wobble impulse on the active item
        if (velocities.current[next] !== undefined) {
          velocities.current[next] += (next % 2 === 0 ? 1 : -1) * 0.9;
        }
        return next;
      });
    }, interval);
    return () => clearInterval(timer);
  }, [autoplay, reducedMotion, isPaused, selectedItem, shelfItems.length, interval]);

  // 1D Spring physics step() with bottom-pivot wobble clamped to [-3, 3] deg
  useEffect(() => {
    if (reducedMotion) return;
    let raf = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;

      for (let i = 0; i < shelfItems.length; i++) {
        const node = swings.current[i];
        if (!node) continue;
        const angle = angles.current[i] ?? 0;
        const vel = velocities.current[i] ?? 0;
        const target = targets.current[i] ?? 0;

        const stiffness = 95;
        const damping = 9.5;
        const accel = -stiffness * (angle - target) - damping * vel;
        // Halved impulse per Section 12 spec: 0.0022 instead of 0.0045
        const impulse = clamp(-accel, -6000, 6000) * 0.0022;
        const nextVel = (vel + accel * dt) * 0.985;
        const nextAngle = clamp(angle + nextVel * dt + impulse * 0.05, -3, 3);

        angles.current[i] = nextAngle;
        velocities.current[i] = nextVel;

        node.style.transformOrigin = "50% 100%";
        node.style.transform = `rotate(${nextAngle.toFixed(2)}deg)`;
      }
      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion, shelfItems.length]);

  const nudgeNeighbor = useCallback(
    (index: number, direction: number) => {
      if (reducedMotion) return;
      if (velocities.current[index] !== undefined) {
        velocities.current[index] += direction * 1.4;
      }
      if (velocities.current[index - 1] !== undefined) {
        velocities.current[index - 1] += direction * 0.7;
      }
      if (velocities.current[index + 1] !== undefined) {
        velocities.current[index + 1] += direction * 0.7;
      }
    },
    [reducedMotion]
  );

  const openDetail = useCallback((item: RailGarment, idx: number) => {
    setActiveIndex(idx);
    setSelectedItem(item);
    setShowBackInDetail(false);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selectedItem && !dialog.open) {
      dialog.showModal();
    } else if (!selectedItem && dialog.open) {
      dialog.close();
    }
  }, [selectedItem]);

  // Keyboard navigation in detail dialog
  useEffect(() => {
    if (!selectedItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        setShowBackInDetail((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedItem]);

  const handleStageKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = (idx + 1) % shelfItems.length;
      setActiveIndex(next);
      setTurnedIndex(next);
      nudgeNeighbor(next, 1);
      stageRef.current?.querySelectorAll<HTMLButtonElement>("[data-shelf-item]")[next]?.focus();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = (idx - 1 + shelfItems.length) % shelfItems.length;
      setActiveIndex(prev);
      setTurnedIndex(prev);
      nudgeNeighbor(prev, -1);
      stageRef.current?.querySelectorAll<HTMLButtonElement>("[data-shelf-item]")[prev]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      setActiveIndex(0);
      setTurnedIndex(0);
      stageRef.current?.querySelectorAll<HTMLButtonElement>("[data-shelf-item]")[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      const last = shelfItems.length - 1;
      setActiveIndex(last);
      setTurnedIndex(last);
      stageRef.current?.querySelectorAll<HTMLButtonElement>("[data-shelf-item]")[last]?.focus();
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    dragStartX.current = e.clientX;
    lastDragX.current = e.clientX;
    setIsPaused(true);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - lastDragX.current;
    lastDragX.current = e.clientX;
    if (Math.abs(dx) > 2 && !reducedMotion) {
      nudgeNeighbor(activeIndex, clamp(dx * 0.08, -1.5, 1.5));
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragStartX.current === null) return;
    const totalDx = e.clientX - dragStartX.current;
    if (size.carousel && Math.abs(totalDx) > 36) {
      if (totalDx < 0) {
        setActiveIndex((p) => (p + 1) % shelfItems.length);
      } else {
        setActiveIndex((p) => (p - 1 + shelfItems.length) % shelfItems.length);
      }
    }
    dragStartX.current = null;
    setIsPaused(false);
  };

  const handleAdd = (productId: string) => {
    onAddToBasket(productId);
    setJustAddedId(productId);
    setTimeout(() => setJustAddedId(null), 1500);
  };

  const activeItem = shelfItems[activeIndex];

  return (
    <section
      aria-label="Featured Kirana Shelf"
      className="rounded-2xl border border-border bg-card shadow-card overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        setTurnedIndex(null);
      }}
    >
      {/* Header strip */}
      <div className="flex flex-wrap items-end justify-between gap-3 px-4 pt-4 pb-2 sm:px-6">
        <div>
          {eyebrow && (
            <p className="text-xs font-semibold uppercase tracking-wider text-signboard">
              {eyebrow}
            </p>
          )}
          {heading && (
            <h2 className="text-xl sm:text-2xl font-bold text-foreground leading-tight">
              {heading}
            </h2>
          )}
          {caption && (
            <p id={captionId} className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              {caption}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>

      {/* Shelf Stage — warm cream wall behind the wooden plank */}
      <div
        ref={stageRef}
        role="region"
        aria-roledescription="product shelf"
        aria-label="Featured shelf, use arrow keys to browse"
        aria-describedby={caption ? captionId : undefined}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        style={{
          height: `${size.stageHeight}px`,
          background:
            "linear-gradient(180deg, #FBF7EE 0%, #F5ECDA 72%, #EADDC2 95%, #DFCFAF 100%)",
          touchAction: "pan-y",
        }}
        className="relative w-full select-none overflow-hidden"
      >
        {/* Faint upper shelf suggestion line for depth */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-10 h-px bg-amber-900/10"
        />

        {/* Mobile Carousel Controls */}
        {size.carousel && shelfItems.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous item on shelf"
              onClick={() =>
                setActiveIndex((p) => (p - 1 + shelfItems.length) % shelfItems.length)
              }
              className="absolute left-2 top-1/2 -translate-y-8 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card/90 text-foreground shadow-sm hover:bg-muted"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Next item on shelf"
              onClick={() => setActiveIndex((p) => (p + 1) % shelfItems.length)}
              className="absolute right-2 top-1/2 -translate-y-8 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card/90 text-foreground shadow-sm hover:bg-muted"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* Packets sitting flush on the shelf plank (bottom = shelfY) */}
        <div
          className="relative mx-auto h-full max-w-6xl px-3 sm:px-6"
          style={{ perspective: "900px" }}
        >
          {shelfItems.map((item, i) => {
            const isTurned = turnedIndex === i || (size.carousel && activeIndex === i);
            const tiltDeg = ((i % 5) - 2) * 1.1; // -2.2deg to +2.2deg paper tag tilt

            // In carousel mode on mobile, center active item and show neighbors offset
            let carouselStyle: React.CSSProperties = {};
            if (size.carousel) {
              const offset = i - activeIndex;
              const wrappedOffset =
                offset > shelfItems.length / 2
                  ? offset - shelfItems.length
                  : offset < -shelfItems.length / 2
                    ? offset + shelfItems.length
                    : offset;
              const visible = Math.abs(wrappedOffset) <= 1;
              carouselStyle = {
                position: "absolute",
                left: "50%",
                transform: `translateX(calc(-50% + ${wrappedOffset * (size.packetWidth * 0.92)}px)) scale(${wrappedOffset === 0 ? 1 : 0.82})`,
                opacity: visible ? (wrappedOffset === 0 ? 1 : 0.6) : 0,
                zIndex: wrappedOffset === 0 ? 20 : 10,
                pointerEvents: visible ? "auto" : "none",
              };
            }

            return (
              <div
                key={item.id}
                style={
                  size.carousel
                    ? {
                        top: 0,
                        height: `${size.shelfY}px`,
                        width: `${size.packetWidth}px`,
                        transition: reducedMotion
                          ? "none"
                          : "transform 340ms cubic-bezier(0.22,1,0.36,1), opacity 240ms ease",
                        ...carouselStyle,
                      }
                    : {
                        position: "absolute",
                        top: 0,
                        left: `${((i + 0.5) / shelfItems.length) * 100}%`,
                        transform: "translateX(-50%)",
                        height: `${size.shelfY}px`,
                        width: `${size.packetWidth}px`,
                        zIndex: isTurned ? 20 : 10 + i,
                      }
                }
              >
                {/* Soft ambient shadow behind product */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-1 left-1/2 h-[74%] w-[72%] -translate-x-[56%] rounded-2xl bg-amber-950/15 blur-md"
                />

                {/* Contact shadow directly under each product on the plank */}
                <div
                  aria-hidden="true"
                  style={{
                    top: `${size.shelfY - 3}px`,
                    width: "62%",
                    height: "6px",
                    opacity: isTurned ? 0.2 : 0.35,
                  }}
                  className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-full bg-stone-950 blur-[2px] transition-opacity"
                />

                {/* Swing / Wobble wrapper with bottom pivot */}
                <div
                  ref={(el) => {
                    swings.current[i] = el;
                  }}
                  className="relative flex h-full w-full items-end justify-center"
                  style={{ transformOrigin: "50% 100%" }}
                >
                  <button
                    type="button"
                    data-shelf-item
                    tabIndex={activeIndex === i ? 0 : -1}
                    aria-pressed={selectedItem?.id === item.id}
                    aria-label={`${item.name}, ${item.unit}, ${item.tag}. ${
                      item.inStock ? "In stock" : "Out of stock"
                    }. Press Enter for details`}
                    onKeyDown={(e) => handleStageKeyDown(e, i)}
                    onMouseEnter={() => {
                      setActiveIndex(i);
                      setTurnedIndex(i);
                      nudgeNeighbor(i, 1);
                    }}
                    onFocus={() => {
                      setActiveIndex(i);
                      setTurnedIndex(i);
                    }}
                    onClick={() => openDetail(item, i)}
                    className="group relative flex h-[86%] w-full items-end justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {/* 3D Turning Packet Container */}
                    <div
                      className="relative h-full w-full flex items-end justify-center"
                      style={{
                        transformStyle: "preserve-3d",
                        transition: reducedMotion
                          ? "none"
                          : "transform 460ms cubic-bezier(0.22, 1, 0.36, 1)",
                        transform: isTurned
                          ? item.backImage || item.nutritionImage
                            ? "rotateY(165deg) scale(1.04)"
                            : "rotateY(-24deg) scale(1.05)"
                          : "rotateY(0deg)",
                      }}
                    >
                      {/* Front Image — sits flush on shelf bottom */}
                      <img
                        src={item.image}
                        alt={`${item.name} ${item.unit}`}
                        className="max-h-full max-w-full object-contain object-bottom drop-shadow-sm"
                        style={{ backfaceVisibility: "hidden" }}
                      />
                      {/* Back / Info Image when turning */}
                      {(item.backImage || item.nutritionImage) && (
                        <img
                          src={item.backImage || item.nutritionImage}
                          alt={`${item.name} nutrition and info`}
                          className="absolute inset-x-0 bottom-0 mx-auto max-h-full max-w-full object-contain object-bottom"
                          style={{
                            backfaceVisibility: "hidden",
                            transform: "rotateY(180deg)",
                          }}
                        />
                      )}
                    </div>

                    {/* Out of stock overlay stamp */}
                    {!item.inStock && (
                      <span className="absolute top-4 rounded bg-stone-900/85 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                        Out of Stock
                      </span>
                    )}
                  </button>
                </div>

                {/* Paper Price Tag clipped to the wooden shelf lip directly below */}
                <div
                  style={{
                    top: `${size.shelfY + size.plankHeight - 2}px`,
                    left: "50%",
                    transform: `translateX(-50%) rotate(${tiltDeg}deg)`,
                  }}
                  className="pointer-events-none absolute z-30 flex flex-col items-center"
                >
                  {/* 6px clip string/wire */}
                  <div className="h-[6px] w-[1.5px] bg-stone-600" aria-hidden="true" />
                  <div className="kirana-paper-tag relative rounded px-2 py-0.5 text-center leading-none">
                    {/* Tiny hole punch */}
                    <span
                      aria-hidden="true"
                      className="mx-auto mb-0.5 block h-1 w-1 rounded-full bg-stone-400"
                    />
                    <span className="block text-xs font-extrabold text-pricetag">
                      {item.tag}
                    </span>
                    <span className="block text-[9px] font-semibold text-muted-foreground">
                      {item.unit}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Wooden Shelf Plank + Shelf Lip */}
        <div
          aria-hidden="true"
          style={{
            top: `${size.shelfY}px`,
            height: `${size.plankHeight}px`,
            background:
              "linear-gradient(180deg, #C79258 0%, #A8733D 48%, #855628 100%), repeating-linear-gradient(90deg, rgba(60,30,10,0.06) 0px, rgba(60,30,10,0.06) 18px, transparent 18px, transparent 42px)",
          }}
          className="pointer-events-none absolute inset-x-0 z-10 border-t border-amber-200/70 shadow-md"
        />
        {/* Shelf Lip (shelfY + plankHeight) */}
        <div
          aria-hidden="true"
          style={{ top: `${size.shelfY + size.plankHeight}px` }}
          className="pointer-events-none absolute inset-x-0 z-10 h-1.5 bg-[#663F1C] shadow-lg"
        />
      </div>

      {/* Live Region Status Caption */}
      <div
        aria-live="polite"
        className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/40 px-4 py-2 text-xs text-muted-foreground sm:px-6"
      >
        <span>
          {activeItem ? (
            <>
              <strong className="text-foreground">{activeItem.name}</strong> ({activeItem.unit}) ·{" "}
              <span className="font-semibold text-pricetag">{activeItem.tag}</span> — Tap packet to
              inspect or add to basket
            </>
          ) : (
            "Tap any packet on the shelf"
          )}
        </span>
        {size.carousel && (
          <div className="flex items-center gap-1.5">
            {shelfItems.map((it, idx) => (
              <button
                key={it.id}
                type="button"
                aria-label={`Show ${it.name}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-2.5 rounded-full transition-all ${
                  idx === activeIndex ? "w-5 bg-signboard" : "w-2.5 bg-border"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Native <dialog> Detail Modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => setSelectedItem(null)}
        onClick={(e) => {
          const rect = dialogRef.current?.getBoundingClientRect();
          if (
            rect &&
            (e.clientX < rect.left ||
              e.clientX > rect.right ||
              e.clientY < rect.top ||
              e.clientY > rect.bottom)
          ) {
            setSelectedItem(null);
          }
        }}
        className="m-auto w-[min(94vw,680px)] rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-2xl"
      >
        {selectedItem && (
          <div className="grid gap-4 p-4 sm:grid-cols-[230px_1fr] sm:p-6">
            {/* Left: 3D Flip Product / Info Preview */}
            <div className="flex flex-col items-center justify-between rounded-xl border border-border bg-muted/40 p-4">
              <div
                className="relative flex h-52 w-full items-center justify-center"
                style={{ perspective: "800px" }}
              >
                <div
                  className="relative flex h-full w-full items-center justify-center"
                  style={{
                    transformStyle: "preserve-3d",
                    transition: reducedMotion ? "none" : "transform 450ms ease",
                    transform: showBackInDetail ? "rotateY(180deg)" : "rotateY(0deg)",
                  }}
                >
                  <img
                    src={selectedItem.image}
                    alt={selectedItem.name}
                    className="max-h-48 w-auto object-contain"
                    style={{ backfaceVisibility: "hidden" }}
                  />
                  <img
                    src={
                      selectedItem.backImage ||
                      selectedItem.nutritionImage ||
                      selectedItem.image
                    }
                    alt={`${selectedItem.name} pack details`}
                    className="absolute inset-0 m-auto max-h-48 w-auto object-contain"
                    style={{
                      backfaceVisibility: "hidden",
                      transform: "rotateY(180deg)",
                    }}
                  />
                </div>
              </div>

              {/* Front / Back ("Product" / "Info") Toggle */}
              <div className="mt-3 flex w-full rounded-lg border border-border bg-card p-1">
                <button
                  type="button"
                  onClick={() => setShowBackInDetail(false)}
                  className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition ${
                    !showBackInDetail
                      ? "bg-signboard text-white"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {labels.front}
                </button>
                <button
                  type="button"
                  onClick={() => setShowBackInDetail(true)}
                  className={`flex-1 inline-flex items-center justify-center gap-1 rounded-md py-1.5 text-xs font-semibold transition ${
                    showBackInDetail
                      ? "bg-signboard text-white"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  {labels.back}
                </button>
              </div>
            </div>

            {/* Right: Kirana Details & Basket Actions */}
            <div className="flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    {selectedItem.brand && (
                      <p className="text-xs font-semibold uppercase tracking-wide text-signboard">
                        {selectedItem.brand} · {selectedItem.unit}
                      </p>
                    )}
                    <h1 id={titleId} className="text-lg sm:text-xl font-bold text-foreground">
                      {selectedItem.name}
                    </h1>
                  </div>
                  <button
                    type="button"
                    aria-label={labels.close}
                    onClick={() => setSelectedItem(null)}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border text-foreground hover:bg-muted"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Price + MRP + Discount */}
                <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
                  <span className="text-2xl font-extrabold text-pricetag">
                    ₹{selectedItem.price}
                  </span>
                  {selectedItem.mrp && selectedItem.mrp > selectedItem.price && (
                    <>
                      <span className="text-sm text-muted-foreground line-through">
                        MRP ₹{selectedItem.mrp}
                      </span>
                      <span className="rounded bg-saffron-light px-2 py-0.5 text-xs font-bold text-saffron-foreground">
                        Save ₹{selectedItem.mrp - selectedItem.price} (
                        {Math.round(
                          ((selectedItem.mrp - selectedItem.price) / selectedItem.mrp) * 100
                        )}
                        % off)
                      </span>
                    </>
                  )}
                </div>

                {/* Stock Status Badge (Text + Icon + Color, never color alone) */}
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {selectedItem.stockStatus === "out_of_stock" || !selectedItem.inStock ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-red-300 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-800">
                      ✕ Out of stock
                    </span>
                  ) : selectedItem.stockStatus === "low_stock" ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                      !{" "}
                      {selectedItem.lowStockRemaining
                        ? `Only ${selectedItem.lowStockRemaining} left`
                        : "Running low"}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-900">
                      ✓ In stock at shop
                    </span>
                  )}

                  <span className="text-xs font-medium text-trust">
                    🛵 {selectedItem.deliveryEstimate || "Delivered today, 6–8 PM"}
                  </span>
                </div>

                {/* Shopkeeper Note */}
                <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-sm text-foreground">
                  <strong className="text-signboard">Shopkeeper says:</strong>{" "}
                  {selectedItem.description}
                </p>

                {/* Bullet Details */}
                <ul className="mt-3 grid grid-cols-2 gap-1.5 text-xs text-muted-foreground">
                  {selectedItem.details.map((d, idx) => (
                    <li key={idx} className="rounded bg-muted/60 px-2 py-1">
                      {d}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                {selectedItem.inStock ? (
                  <>
                    <button
                      type="button"
                      autoFocus
                      onClick={() => handleAdd(selectedItem.productId)}
                      className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-signboard px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-signboard-dark"
                    >
                      {justAddedId === selectedItem.productId ? (
                        <>
                          <Check className="h-4 w-4" /> Added to Basket
                        </>
                      ) : (
                        <>
                          <ShoppingBasket className="h-4 w-4" /> Add to Basket
                        </>
                      )}
                    </button>
                    {onBuyNow && (
                      <button
                        type="button"
                        onClick={() => {
                          onBuyNow(selectedItem.productId);
                          setSelectedItem(null);
                        }}
                        className="min-h-[48px] rounded-xl border-2 border-signboard px-4 py-2.5 text-sm font-bold text-signboard hover:bg-signboard/5"
                      >
                        Buy Now
                      </button>
                    )}
                  </>
                ) : (
                  <a
                    href={buildWhatsAppLink(
                      `Namaste, is ${selectedItem.name} (${selectedItem.unit}) available or can you arrange it?`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-amber-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Out of stock — Ask shopkeeper
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
