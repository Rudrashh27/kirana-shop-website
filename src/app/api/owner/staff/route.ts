import { NextRequest, NextResponse } from "next/server";
import { addStaffMember, getOwnerInventorySnapshot } from "@/lib/server-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const snap = await getOwnerInventorySnapshot();
  return NextResponse.json({ staff: snap.staff });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, role, languages } = body;
    if (!name || !email) {
      return NextResponse.json(
        { error: "Staff name and email are required." },
        { status: 400 }
      );
    }
    const created = await addStaffMember({
      name: String(name).trim(),
      email: String(email).trim(),
      role: role === "owner" ? "owner" : "staff",
      languages: String(languages || "Hindi, English"),
    });
    return NextResponse.json({ member: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not add staff." }, { status: 500 });
  }
}
