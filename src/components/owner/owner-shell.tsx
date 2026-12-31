"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertTriangle,
  Camera,
  ClipboardList,
  LogOut,
  Package,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";
import { SHOP_CONFIG } from "@/lib/shop-config";

export interface OwnerSessionInfo {
  name: string;
  email: string;
  role: "owner" | "staff";
}

export function useOwnerSession(): OwnerSessionInfo {
  const [session, setSession] = useState<OwnerSessionInfo>({
    name: "Owner",
    email: "owner@kiranashop.local",
    role: "owner",
  });

  useEffect(() => {
    try {
      const match = document.cookie
        .split("; ")
        .find((c) => c.startsWith("kirana_owner_session="));
      if (match) {
        const raw = decodeURIComponent(match.split("=")[1]);
        const parsed = JSON.parse(raw);
        if (parsed?.name && parsed?.role) {
          setSession(parsed);
        }
      }
    } catch {}
  }, []);

  return session;
}

export function OwnerShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const session = useOwnerSession();

  const navItems = [
    { href: "/owner", label: "Register", icon: ClipboardList },
    { href: "/owner/orders", label: "Orders", icon: ShoppingBag },
    { href: "/owner/stock", label: "Shop Stock", icon: Package },
    { href: "/owner/shelf-check", label: "Shelf Check", icon: Camera },
    { href: "/owner/low-stock", label: "Low Stock", icon: AlertTriangle },
    { href: "/owner/staff", label: "Counter & Staff", icon: Users },
  ];

  const mobileBottomItems = [
    { href: "/owner/orders", label: "Orders", icon: ShoppingBag },
    { href: "/owner/stock", label: "Stock", icon: Package },
    { href: "/owner/shelf-check", label: "Shelf Check", icon: Camera },
    { href: "/owner/low-stock", label: "Low Stock", icon: AlertTriangle },
    { href: "/owner/staff", label: "Staff", icon: Users },
  ];

  const handleLogout = () => {
    document.cookie =
      "kirana_owner_session=; path=/; max-age=0; SameSite=Lax";
    router.push("/owner/login");
  };

  return (
    <div className="min-h-dvh bg-[#F6F1E6] pb-20 md:pb-8">
      {/* Shop Register Top Bar */}
      <header className="sticky top-0 z-40 border-b-4 border-saffron bg-signboard-dark text-white shadow">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Link href="/owner" className="flex items-center gap-2">
              <img src="/logo.svg" alt="" className="h-9 w-9 rounded-lg border border-saffron" />
              <div>
                <p className="text-sm sm:text-base font-extrabold leading-none">
                  Dukaan ka Stock · {SHOP_CONFIG.shopName}
                </p>
                <p className="text-[11px] text-amber-200 mt-0.5">
                  Signed in as <strong>{session.name}</strong> ({session.role})
                </p>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-lg border border-white/25 px-2.5 py-1.5 font-bold hover:bg-white/10"
            >
              <Store className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Customer Shop</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 font-bold hover:bg-white/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Desktop Register Nav */}
        <nav aria-label="Owner register navigation" className="hidden border-t border-white/10 bg-signboard px-4 md:block">
          <div className="mx-auto flex max-w-6xl items-center gap-2 py-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/owner"
                  ? pathname === "/owner"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? "bg-saffron text-saffron-foreground"
                      : "text-emerald-100 hover:bg-white/10"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      <main id="main-content" className="mx-auto max-w-6xl space-y-6 px-3 py-5 sm:px-4">
        <div className="border-b border-border pb-3">
          <h1 className="text-xl sm:text-2xl font-extrabold text-foreground">{title}</h1>
          {subtitle && (
            <p className="mt-0.5 text-xs sm:text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>
        {children}
      </main>

      {/* Owner Mobile Bottom Bar */}
      <nav
        aria-label="Owner mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-border bg-card md:hidden"
      >
        <ul className="grid grid-cols-5">
          {mobileBottomItems.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[10px] font-bold ${
                    active ? "bg-muted text-signboard" : "text-muted-foreground"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
