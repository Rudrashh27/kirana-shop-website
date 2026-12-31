import { NextResponse } from "next/server";
import { getPublicCatalog } from "@/lib/server-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const products = await getPublicCatalog();
  return NextResponse.json({ products });
}
