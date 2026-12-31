import { NextRequest, NextResponse } from "next/server";
import { addCallbackRequest, getOwnerInventorySnapshot } from "@/lib/server-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const snap = await getOwnerInventorySnapshot();
  return NextResponse.json({ callbacks: snap.callbacks });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { customerName, phone, message, preferredTime, topic } = body;
    if (!customerName || !phone || !message) {
      return NextResponse.json(
        { error: "Please enter your name, phone number, and message." },
        { status: 400 }
      );
    }
    const callback = await addCallbackRequest({
      customerName: String(customerName).trim(),
      phone: String(phone).trim(),
      message: String(message).trim(),
      preferredTime: String(preferredTime || "As soon as possible"),
      topic: topic ? String(topic) : undefined,
    });
    return NextResponse.json({ callback }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Could not save callback request." },
      { status: 500 }
    );
  }
}
