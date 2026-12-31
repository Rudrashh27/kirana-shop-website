import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  getOwnerInventorySnapshot,
  setShowOnlyXLeft,
  updateStockBatch,
} from "@/lib/server-store";
import { ShelfLocation, StockConfidence, StockSource } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const snap = await getOwnerInventorySnapshot();
  return NextResponse.json(snap);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (typeof body.showOnlyXLeft === "boolean") {
      const res = await setShowOnlyXLeft(body.showOnlyXLeft);
      revalidatePath("/");
      revalidatePath("/aisles");
      revalidatePath("/search");
      return NextResponse.json(res);
    }

    const updates = body.updates as Array<{
      productId: string;
      quantity: number;
      location?: ShelfLocation;
      lowStockThreshold?: number;
      source?: StockSource;
      confidence?: StockConfidence;
      updatedBy?: string;
    }>;

    if (!Array.isArray(updates) || updates.length === 0) {
      return NextResponse.json(
        { error: "No stock updates provided" },
        { status: 400 }
      );
    }

    const result = await updateStockBatch(
      updates.map((u) => ({
        productId: u.productId,
        quantity: Number(u.quantity),
        location: u.location,
        lowStockThreshold:
          u.lowStockThreshold !== undefined ? Number(u.lowStockThreshold) : undefined,
        source: u.source || "manual",
        confidence: u.confidence || "confirmed",
        updatedBy: u.updatedBy || "Owner",
      }))
    );

    // Immediately reflect updated availability on customer pages
    revalidatePath("/");
    revalidatePath("/aisles");
    revalidatePath("/search");

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Failed to update Shop Stock" },
      { status: 500 }
    );
  }
}
