import React from "react";
import Link from "next/link";
import { MapPin, Phone, MessageCircle, ShieldCheck, Lock } from "lucide-react";
import { SHOP_CONFIG, buildTelLink, buildWhatsAppLink } from "@/lib/shop-config";

export function ShopFooter() {
  return (
    <footer className="mt-14 border-t-4 border-saffron bg-signboard-dark pb-20 text-emerald-50 md:pb-8">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        {/* Shop Identity */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5">
            <img src="/logo.svg" alt="" width={36} height={36} className="h-9 w-9 rounded-lg" />
            <div>
              <p className="font-extrabold text-white">{SHOP_CONFIG.shopName}</p>
              <p className="text-xs text-amber-200">
                Serving {SHOP_CONFIG.area} since {SHOP_CONFIG.sinceYear}
              </p>
            </div>
          </div>
          <p className="flex items-start gap-2 text-xs text-emerald-100/90">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-saffron" />
            <span>{SHOP_CONFIG.address}</span>
          </p>
          <p className="flex items-center gap-2 text-xs text-emerald-100">
            <ShieldCheck className="h-4 w-4 shrink-0 text-saffron" />
            <span>FSSAI Reg: {SHOP_CONFIG.fssaiNumber} · GST Bill Provided</span>
          </p>
        </div>

        {/* Customer Links */}
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-saffron mb-3">
            Shop & Ration
          </h2>
          <ul className="space-y-2 text-sm">
            <li><Link href="/aisles" className="hover:text-saffron">Browse All Aisles</Link></li>
            <li><Link href="/ration" className="hover:text-saffron">Monthly Ration Counter</Link></li>
            <li><Link href="/offers" className="hover:text-saffron">Aaj ka Offer</Link></li>
            <li><Link href="/track" className="hover:text-saffron">Track Your Order</Link></li>
          </ul>
        </div>

        {/* Trust & Policies */}
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-saffron mb-3">
            Delivery & Policies
          </h2>
          <ul className="space-y-2 text-sm">
            <li><Link href="/delivery" className="hover:text-saffron">Delivery Areas & Slots</Link></li>
            <li><Link href="/counter" className="hover:text-saffron">Talk to Shop Counter</Link></li>
            <li><Link href="/policies" className="hover:text-saffron">Returns, Delivery & Privacy</Link></li>
            <li><Link href="/about" className="hover:text-saffron">About Our Shop</Link></li>
          </ul>
        </div>

        {/* Direct Contact + Owner Login */}
        <div className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-saffron">
            Counter Contact
          </h2>
          <div className="flex flex-col gap-2 text-sm">
            <a href={buildTelLink()} className="inline-flex items-center gap-2 hover:text-saffron">
              <Phone className="h-4 w-4 text-saffron" />
              {SHOP_CONFIG.phone}
            </a>
            <a
              href={buildWhatsAppLink("Namaste, I have a question for the shop.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 hover:text-saffron"
            >
              <MessageCircle className="h-4 w-4 text-emerald-300" />
              WhatsApp: {SHOP_CONFIG.whatsappNumber}
            </a>
          </div>
          <div className="pt-2 border-t border-white/15">
            <Link
              href="/owner/login"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 px-3 py-2 text-xs font-bold text-amber-200 hover:bg-white/10"
            >
              <Lock className="h-3.5 w-3.5" />
              Owner Login (Dukaan Stock)
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
