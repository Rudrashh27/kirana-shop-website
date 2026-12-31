"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import {
  Camera,
  MessageCircle,
  Mic,
  Phone,
  PhoneCall,
  X,
  CheckCircle2,
} from "lucide-react";
import { useShop } from "@/components/providers/shop-provider";
import { t } from "@/lib/i18n";
import {
  SHOP_CONFIG,
  buildTelLink,
  buildWhatsAppLink,
  isShopCurrentlyOpen,
} from "@/lib/shop-config";

const QUICK_PROMPTS = [
  "Do you deliver to my area?",
  "Is this item in stock?",
  "I need monthly ration",
  "I want to change my order",
  "Talk to the owner",
  "Delivery is late",
];

export function TalkToShopWidget() {
  const { lang } = useShop();
  const copy = t(lang);
  const openNow = isShopCurrentlyOpen();

  const [panelOpen, setPanelOpen] = useState(false);
  const [selectedPrompt, setSelectedPrompt] = useState<string>("");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [preferredTime, setPreferredTime] = useState("Within 15 minutes");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [listFileName, setListFileName] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (panelOpen && !dialog.open) {
      dialog.showModal();
    } else if (!panelOpen && dialog.open) {
      dialog.close();
    }
  }, [panelOpen]);

  const handleSubmitCallback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !message.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/callbacks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          phone,
          message: listFileName
            ? `${message} [Attached ration list photo: ${listFileName}]`
            : message,
          preferredTime: openNow ? preferredTime : "Morning when shop opens (7 AM – 9 AM)",
          topic: selectedPrompt || undefined,
        }),
      });
      if (res.ok) {
        setSubmitted(true);
        setMessage("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Desktop floating bottom-right Shopkeeper button */}
      <button
        type="button"
        onClick={() => {
          setSubmitted(false);
          setPanelOpen(true);
        }}
        aria-label="Talk to Shop Counter"
        className="fixed bottom-5 right-5 z-40 hidden md:flex items-center gap-3 rounded-full border-2 border-saffron bg-signboard py-2 pl-2 pr-4 text-left text-white shadow-xl hover:bg-signboard-dark"
      >
        <img
          src="/images/owner.webp"
          alt="Shopkeeper at the counter"
          width={44}
          height={44}
          className="h-11 w-11 rounded-full object-cover border-2 border-saffron"
        />
        <div className="leading-tight">
          <span className="block text-sm font-extrabold">{copy.talkToShop}</span>
          <span className="flex items-center gap-1 text-[11px] text-emerald-200">
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${openNow ? "bg-emerald-400" : "bg-amber-400"}`}
            />
            {openNow ? "Shopkeeper at counter" : "Closed · Leave message"}
          </span>
        </div>
      </button>

      {/* Native <dialog> Shop Counter Panel */}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => setPanelOpen(false)}
        className="m-auto w-[min(95vw,520px)] rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 bg-signboard px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <img
              src="/images/owner.webp"
              alt={SHOP_CONFIG.ownerName}
              className="h-12 w-12 rounded-full object-cover border-2 border-saffron"
            />
            <div>
              <h1 id={titleId} className="text-base font-extrabold">
                Shop Counter · {SHOP_CONFIG.shopName}
              </h1>
              <p className="text-xs text-emerald-100">
                {openNow ? copy.repliesFast : copy.closedReply}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPanelOpen(false)}
            aria-label="Close Talk to Shop panel"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[78dvh] overflow-y-auto space-y-4 p-5">
          {!openNow && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
              <strong>Shop is closed. Opens at 7 AM (Counter staffed 7 AM – 10 PM).</strong>{" "}
              After-hours assistant — shop staff will reply when open.
            </div>
          )}

          {/* Direct Action Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={buildWhatsAppLink(
                selectedPrompt
                  ? `Namaste ${SHOP_CONFIG.shopName}, ${selectedPrompt}`
                  : `Namaste ${SHOP_CONFIG.shopName}, I have a question at the shop counter.`
              )}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Chat
            </a>
            <a
              href={buildTelLink()}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border-2 border-signboard px-3 py-2.5 text-sm font-bold text-signboard hover:bg-signboard/5"
            >
              <Phone className="h-4 w-4" />
              Call Now
            </a>
            <label className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-muted/60 px-3 py-2 text-xs font-bold text-foreground hover:bg-muted">
              <Camera className="h-4 w-4 text-signboard" />
              <span>{listFileName ? `List: ${listFileName.slice(0, 14)}` : "Send Ration List / Photo"}</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setListFileName(file.name);
                    setMessage((prev) =>
                      prev || `Please prepare items from my handwritten list (${file.name}).`
                    );
                  }
                }}
              />
            </label>
            <a
              href={buildWhatsAppLink(
                "Namaste, I am sending a voice note with my grocery list."
              )}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-border bg-muted/60 px-3 py-2 text-xs font-bold text-foreground hover:bg-muted"
            >
              <Mic className="h-4 w-4 text-pricetag" />
              Send Voice Note
            </a>
          </div>

          {/* Quick Shop Prompts */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-2">
              Quick Questions for the Shopkeeper
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => {
                    setSelectedPrompt(q);
                    setMessage(q);
                  }}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    selectedPrompt === q
                      ? "border-signboard bg-signboard text-white"
                      : "border-border bg-muted/50 text-foreground hover:bg-muted"
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Request Callback / Leave a Message Form */}
          {submitted ? (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950">
              <p className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                Note handed to {SHOP_CONFIG.ownerName} at the Counter!
              </p>
              <p className="mt-1 text-xs">
                {openNow
                  ? "Counter staff will call or WhatsApp you within ~5–15 minutes."
                  : "Shop staff will call you back as soon as the shop opens."}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmitCallback} className="space-y-3 border-t border-border pt-3">
              <p className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                <PhoneCall className="h-4 w-4 text-signboard" />
                Request Callback / Leave a Note
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="cb-name" className="block text-xs font-semibold mb-1">
                    Your Name *
                  </label>
                  <input
                    id="cb-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Sunita / Rajesh"
                    className="min-h-[44px] w-full rounded-lg border border-border bg-background px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="cb-phone" className="block text-xs font-semibold mb-1">
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="cb-phone"
                    type="tel"
                    inputMode="tel"
                    required
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="min-h-[44px] w-full rounded-lg border border-border bg-background px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="cb-msg" className="block text-xs font-semibold mb-1">
                  What do you need? *
                </label>
                <textarea
                  id="cb-msg"
                  rows={2}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask about availability, monthly ration, or your order..."
                  className="w-full rounded-lg border border-border bg-background p-2.5 text-sm"
                />
              </div>
              {!openNow && (
                <div>
                  <label htmlFor="cb-time" className="block text-xs font-semibold mb-1">
                    Preferred callback time
                  </label>
                  <select
                    id="cb-time"
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-border bg-background px-3 text-sm"
                  >
                    <option>Morning 7:30 AM – 9:30 AM</option>
                    <option>Morning 10:00 AM – 12:30 PM</option>
                    <option>Evening 5:00 PM – 7:00 PM</option>
                  </select>
                </div>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[48px] w-full rounded-xl bg-signboard px-4 py-2.5 text-sm font-bold text-white hover:bg-signboard-dark disabled:opacity-60"
              >
                {submitting ? "Sending to counter..." : "Request Callback from Shop"}
              </button>
            </form>
          )}

          <div className="text-center pt-1">
            <Link
              href="/counter"
              onClick={() => setPanelOpen(false)}
              className="text-xs font-bold text-signboard underline"
            >
              Meet our Counter Staff & Delivery Rider →
            </Link>
          </div>
        </div>
      </dialog>
    </>
  );
}
