"use client";

import React, { useEffect, useState } from "react";
import { PhoneCall, UserPlus } from "lucide-react";
import { OwnerShell, useOwnerSession } from "@/components/owner/owner-shell";
import { CallbackRequest, StaffMember } from "@/lib/types";

export default function OwnerStaffPage() {
  const session = useOwnerSession();
  const [callbacks, setCallbacks] = useState<CallbackRequest[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState<"staff" | "owner">("staff");
  const [newLang, setNewLang] = useState("Hindi, English");

  const load = async () => {
    const res = await fetch("/api/stock", { cache: "no-store" });
    const d = await res.json();
    if (d.callbacks) setCallbacks(d.callbacks);
    if (d.staff) setStaff(d.staff);
  };

  useEffect(() => {
    load();
  }, []);

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    await fetch("/api/owner/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        email: newEmail,
        role: newRole,
        languages: newLang,
      }),
    });
    setNewName("");
    setNewEmail("");
    await load();
  };

  return (
    <OwnerShell
      title="Shop Counter Messages & Staff"
      subtitle="Customer callback requests and staff permissions"
    >
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Customer Callbacks */}
        <section className="rounded-2xl border border-border bg-card p-5 shadow-card space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <PhoneCall className="h-5 w-5 text-signboard" />
            Customer Callback Notes ({callbacks.length})
          </h2>
          <div className="space-y-2.5">
            {callbacks.map((cb) => (
              <div
                key={cb.id}
                className="rounded-xl border border-border bg-background p-3 text-xs space-y-1"
              >
                <div className="flex justify-between font-bold">
                  <span>{cb.customerName} ({cb.phone})</span>
                  <span className="text-signboard">{cb.preferredTime}</span>
                </div>
                <p className="text-foreground">{cb.message}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Staff Accounts */}
        <section className="rounded-2xl border border-border bg-card p-5 shadow-card space-y-4">
          <h2 className="text-lg font-extrabold">Shop Staff & Permissions</h2>
          <div className="space-y-2">
            {staff.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between rounded-xl border border-border bg-background px-3 py-2.5 text-xs"
              >
                <div>
                  <p className="font-extrabold text-sm">{m.name}</p>
                  <p className="text-muted-foreground">{m.email} · {m.languages}</p>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold uppercase text-signboard">
                  {m.role}
                </span>
              </div>
            ))}
          </div>

          {session.role === "owner" ? (
            <form onSubmit={handleAddStaff} className="space-y-3 border-t border-border pt-3">
              <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase text-signboard">
                <UserPlus className="h-4 w-4" /> Add Staff Account
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Staff Name"
                  className="min-h-[42px] rounded-lg border border-border bg-background px-3 text-xs"
                />
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="staff@kiranashop.local"
                  className="min-h-[42px] rounded-lg border border-border bg-background px-3 text-xs"
                />
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as "staff" | "owner")}
                  className="min-h-[42px] rounded-lg border border-border bg-background px-3 text-xs font-bold"
                >
                  <option value="staff">Staff (Shelf Check & Stock only)</option>
                  <option value="owner">Owner (Full access incl. prices)</option>
                </select>
                <input
                  value={newLang}
                  onChange={(e) => setNewLang(e.target.value)}
                  placeholder="Languages"
                  className="min-h-[42px] rounded-lg border border-border bg-background px-3 text-xs"
                />
              </div>
              <button
                type="submit"
                className="min-h-[44px] w-full rounded-xl bg-signboard text-xs font-extrabold text-white"
              >
                Add Staff Member
              </button>
            </form>
          ) : (
            <p className="text-xs text-muted-foreground">
              Only the shop owner can add or remove staff accounts.
            </p>
          )}
        </section>
      </div>
    </OwnerShell>
  );
}
