import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  createOrderRecord,
  findOrderByNumber,
  updateOrderStatus,
} from "@/lib/server-store";
import { OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const orderNumber = req.nextUrl.searchParams.get("orderNumber");
  if (!orderNumber) {
    return NextResponse.json(
      { error: "Please provide an order number" },
      { status: 400 }
    );
  }
  const order = await findOrderByNumber(orderNumber);
  if (!order) {
    return NextResponse.json(
      { error: "Order not found. Check your receipt number (e.g. KRN-1042)." },
      { status: 404 }
    );
  }
  return NextResponse.json({ order });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      customerName,
      phone,
      address,
      pincode,
      items,
      subtotal,
      deliveryFee,
      discount,
      total,
      paymentMethod,
      deliverySlot,
      unavailablePref,
    } = body;

    if (!customerName || !phone || !address || !pincode || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Missing required address, contact, or basket items." },
        { status: 400 }
      );
    }

    const result = await createOrderRecord({
      customerName: String(customerName).trim(),
      phone: String(phone).trim(),
      address: String(address).trim(),
      pincode: String(pincode).trim(),
      items,
      subtotal: Number(subtotal) || 0,
      deliveryFee: Number(deliveryFee) || 0,
      discount: Number(discount) || 0,
      total: Number(total) || 0,
      paymentMethod: paymentMethod || "COD",
      deliverySlot: deliverySlot || "Evening (5:00 PM – 7:00 PM)",
      unavailablePref: unavailablePref || "call_me",
    });

    if (!result.ok) {
      return NextResponse.json(
        {
          error: "Some items in your basket just ran out of stock.",
          outOfStockIds: result.outOfStockIds,
        },
        { status: 409 }
      );
    }

    revalidatePath("/");
    revalidatePath("/aisles");
    revalidatePath("/search");

    return NextResponse.json({ order: result.order }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Could not place order. Please try again or order on WhatsApp." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderNumber, status } = body as {
      orderNumber?: string;
      status?: OrderStatus;
    };
    if (!orderNumber || !status) {
      return NextResponse.json({ error: "Missing orderNumber or status" }, { status: 400 });
    }
    const updated = await updateOrderStatus(orderNumber, status);
    if (!updated) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    return NextResponse.json({ order: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}
