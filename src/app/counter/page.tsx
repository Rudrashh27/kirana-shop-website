"use client";

import React, { useState } from "react";
import {
  Camera,
  CheckCircle2,
  MessageCircle,
  Phone,
  PhoneCall,
} from "lucide-react";
import {
  SHOP_CONFIG,
  buildTelLink,
  buildWhatsAppLink,
  isShopCurrentlyOpen,
} from "@/lib/shop-config";

const PROMPTS = [
  "Do you deliver to my area?",
  "Is this item in stock?",
  "I need monthly ration",
  "I want to change my order",
  "Talk to the owner",
  "Delivery is late",
];

export default function ShopCounterPage() {
  const openNow = isShopCurrentlyOpen();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [time, setTime] = useState("Within 15 minutes");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/callbacks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: name,
        phone,
        message: msg,
        preferredTime: time,
      }),
    });
    if (res.ok) {
      setSent(true);
      setMsg("");
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-7 px-3 py-6 sm:px-4">
      {/* Counter Banner */}
      <div className="rounded-2xl border-2 border-signboard/30 bg-signboard p-6 text-white shadow-card">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
          <span
            aria-hidden="true"
            className={`h-2.5 w-2.5 rounded-full ${openNow ? "bg-emerald-400" : "bg-amber-400"}`}
          />
          {openNow
            ? "Shopkeeper is at the counter — replies in ~5 min"
            : "Shop is closed. Opens at 7 AM — leave a message for morning callback"}
        </span>
        <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold">
          Shop Counter — Talk Directly to Shop People
        </h1>
        <p className="mt-1 text-sm text-emerald-100">
          No call-center bots. Speak directly with {SHOP_CONFIG.ownerName}, Sunita at the counter, or Raju on delivery.
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href={buildWhatsAppLink("Namaste, I want to talk to the shop counter.")}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-extrabold text-white"
          >
            <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
          </a>
          <a
            href={buildTelLink()}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-saffron px-5 py-2.5 text-sm font-extrabold text-saffron-foreground"
          >
            <Phone className="h-4 w-4" /> Call Shop ({SHOP_CONFIG.phone})
          </a>
          <a
            href="/ration"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-5 py-2.5 text-sm font-bold text-white"
          >
            <Camera className="h-4 w-4" /> Send Ration List
          </a>
        </div>
      </div>

      {/* Real Staff Cards */}
      <section className="space-y-3">
        <h2 className="text-xl font-extrabold">People at Our Shop Counter</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {SHOP_CONFIG.staffRoster.map((person) => (
            <div
              key={person.name}
              className="rounded-2xl border border-border bg-card p-4 shadow-card space-y-3"
            >
              <img
                src={person.photo}
                alt={`${person.name} — ${person.role}`}
                className="aspect-video w-full rounded-xl object-cover border border-border"
              />
              <div>
                <h3 className="text-base font-extrabold">{person.name}</h3>
                <p className="text-xs font-bold text-signboard">{person.role}</p>
                <p className="mt-1 text-xs text-muted-foreground">{person.note}</p>
                <p className="mt-2 inline-block rounded bg-muted px-2 py-0.5 text-[11px] font-semibold">
                  Speaks: {person.languages}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Request Callback + Quick Prompts */}
      <div className="grid gap-6 md:grid-cols-12">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card md:col-span-5 space-y-3">
          <h2 className="text-lg font-extrabold">Tap a Quick Question</h2>
          <p className="text-xs text-muted-foreground">
            Tap any question to fill the callback note or open WhatsApp right away.
          </p>
          <div className="flex flex-col gap-2">
            {PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setMsg(p)}
                className="min-h-[44px] rounded-xl border border-border bg-background px-3.5 py-2 text-left text-xs font-bold hover:border-signboard hover:bg-emerald-50"
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-card md:col-span-7">
          {!openNow && (
            <p className="mb-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs font-bold text-amber-950">
              After-hours assistant — shop staff will reply when open (7 AM).
            </p>
          )}
          <h2 className="flex items-center gap-2 text-lg font-extrabold mb-3">
            <PhoneCall className="h-5 w-5 text-signboard" />
            Request Callback from Shopkeeper
          </h2>
          {sent ? (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-bold text-signboard">
              <CheckCircle2 className="inline h-5 w-5 mr-1" />
              Request noted at the counter! We will call you shortly.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="cnt-name" className="block text-xs font-bold mb-1">
                    Your Name *
                  </label>
                  <input
                    id="cnt-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="min-h-[46px] w-full rounded-xl border border-border bg-background px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="cnt-phone" className="block text-xs font-bold mb-1">
                    Phone Number *
                  </label>
                  <input
                    id="cnt-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="min-h-[46px] w-full rounded-xl border border-border bg-background px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="cnt-msg" className="block text-xs font-bold mb-1">
                  Message *
                </label>
                <textarea
                  id="cnt-msg"
                  rows={3}
                  required
                  value={msg}
                  onChange={(e) => setMsg(e.target.value)}
                  placeholder="Ask about stock, monthly ration, or delivery..."
                  className="w-full rounded-xl border border-border bg-background p-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="cnt-time" className="block text-xs font-bold mb-1">
                  Preferred Callback Time
                </label>
                <select
                  id="cnt-time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-border bg-background px-3 text-sm"
                >
                  <option>Within 15 minutes</option>
                  <option>Morning 7:30 AM – 10:00 AM</option>
                  <option>Evening 5:00 PM – 8:00 PM</option>
                </select>
              </div>
              <button
                type="submit"
                className="min-h-[48px] w-full rounded-xl bg-signboard px-4 py-3 text-sm font-extrabold text-white"
              >
                Send to Shop Counter
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
