"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Store } from "lucide-react";
import { createBrowserSupabase, isSupabaseConfigured } from "@/lib/supabase";
import { SHOP_CONFIG } from "@/lib/shop-config";

function OwnerLoginContent() {
  const router = useRouter();
  const params = useSearchParams();
  const nextPath = params.get("next") || "/owner";

  const [email, setEmail] = useState("owner@kiranashop.local");
  const [password, setPassword] = useState("kirana123");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loginWithAccount = async (targetEmail: string, targetPass: string) => {
    setError(null);
    setLoading(true);
    try {
      if (isSupabaseConfigured()) {
        const supabase = createBrowserSupabase();
        if (supabase) {
          const { error: authErr } = await supabase.auth.signInWithPassword({
            email: targetEmail,
            password: targetPass,
          });
          if (authErr) {
            setError(authErr.message);
            return;
          }
        }
      }

      const isStaff = targetEmail.toLowerCase().includes("sunita");
      const sessionPayload = {
        name: isStaff ? "Sunita" : SHOP_CONFIG.ownerName === "[Owner Name]" ? "Owner" : SHOP_CONFIG.ownerName,
        email: targetEmail,
        role: isStaff ? "staff" : "owner",
      };
      document.cookie = `kirana_owner_session=${encodeURIComponent(
        JSON.stringify(sessionPayload)
      )}; path=/; max-age=86400; SameSite=Lax`;

      router.push(nextPath);
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Please enter email and password.");
      return;
    }
    loginWithAccount(email.trim(), password);
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#F6F1E6] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border-2 border-signboard/30 bg-card p-6 shadow-xl space-y-5">
        <div className="flex items-center gap-3 border-b border-border pb-4">
          <img src="/logo.svg" alt="" className="h-12 w-12 rounded-xl border border-saffron" />
          <div>
            <h1 className="text-xl font-extrabold text-foreground">
              Owner & Staff Login
            </h1>
            <p className="text-xs text-muted-foreground">
              Dukaan ka Stock · {SHOP_CONFIG.shopName}
            </p>
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-xs font-bold text-red-900">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="owner-email" className="block text-xs font-bold mb-1">
              Staff / Owner Email
            </label>
            <input
              id="owner-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-[48px] w-full rounded-xl border border-border bg-background px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="owner-pass" className="block text-xs font-bold mb-1">
              Password
            </label>
            <input
              id="owner-pass"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="min-h-[48px] w-full rounded-xl border border-border bg-background px-3 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-signboard px-4 py-3 text-sm font-extrabold text-white hover:bg-signboard-dark"
          >
            <Lock className="h-4 w-4" />
            {loading ? "Opening Shop Register..." : "Open Shop Register"}
          </button>
        </form>

        {/* Quick demo account switcher when Supabase is not yet connected */}
        {!isSupabaseConfigured() && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs space-y-2">
            <p className="font-bold text-amber-950">
              Demo Register Access (connect Supabase Auth in .env.local for production):
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => loginWithAccount("owner@kiranashop.local", "kirana123")}
                className="flex-1 rounded-lg bg-signboard px-2.5 py-2 font-bold text-white"
              >
                Enter as Owner
              </button>
              <button
                type="button"
                onClick={() => loginWithAccount("sunita@kiranashop.local", "kirana123")}
                className="flex-1 rounded-lg border border-signboard bg-white px-2.5 py-2 font-bold text-signboard"
              >
                Enter as Staff (Sunita)
              </button>
            </div>
          </div>
        )}

        <div className="text-center pt-1">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-signboard underline"
          >
            <Store className="h-3.5 w-3.5" /> Back to Customer Shop
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OwnerLoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading owner login…</div>}>
      <OwnerLoginContent />
    </Suspense>
  );
}
