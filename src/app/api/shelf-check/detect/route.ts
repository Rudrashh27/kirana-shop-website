import { NextRequest, NextResponse } from "next/server";
import { INITIAL_PRODUCTS } from "@/lib/catalog";
import { DetectedShelfItem } from "@/lib/types";

export const dynamic = "force-dynamic";

const SYSTEM_PROMPT = `You are a kirana shop stock counter assistant. Inspect the shelf photo carefully and count every visible grocery packet, bottle, jar, or sack.
Return ONLY valid JSON array of objects with exact keys:
[{"item_name": string, "brand": string, "size": string, "detected_count": number, "confidence": "high" | "medium" | "low"}]
Do not include markdown fences. If packets are partially hidden or blurry, mark confidence as "low".`;

function matchCatalogId(itemName: string, brand: string, size: string): string | undefined {
  const hay = `${itemName} ${brand} ${size}`.toLowerCase();
  const match = INITIAL_PRODUCTS.find((p) => {
    const words = `${p.name} ${p.brand}`.toLowerCase().split(/\s+/);
    return words.some((w) => w.length > 3 && hay.includes(w));
  });
  return match?.id;
}

function parseJsonItems(raw: string): DetectedShelfItem[] {
  const cleaned = raw.replace(/```json|```/gi, "").trim();
  const parsed = JSON.parse(cleaned);
  if (!Array.isArray(parsed)) return [];
  return parsed.map((row, idx) => ({
    id: `det-${Date.now()}-${idx}`,
    productId: matchCatalogId(
      String(row.item_name || ""),
      String(row.brand || ""),
      String(row.size || "")
    ),
    item_name: String(row.item_name || "Unknown item"),
    brand: String(row.brand || "Local / Unbranded"),
    size: String(row.size || "1 pack"),
    detected_count: Math.max(0, Math.round(Number(row.detected_count) || 1)),
    confidence:
      row.confidence === "high" || row.confidence === "medium" || row.confidence === "low"
        ? row.confidence
        : "medium",
    confirmed: false,
  }));
}

function buildLocationFallback(location: string): DetectedShelfItem[] {
  const matching = INITIAL_PRODUCTS.filter((p) => p.defaultLocation === location);
  const subset = matching.length > 0 ? matching : INITIAL_PRODUCTS.slice(0, 4);
  return subset.map((p, idx) => ({
    id: `demo-${Date.now()}-${idx}`,
    productId: p.id,
    item_name: p.name,
    brand: p.brand,
    size: p.size,
    detected_count: idx === 1 ? 2 : 5 + idx * 2,
    confidence: idx === 0 ? "high" : idx === 1 ? "medium" : "low",
    confirmed: false,
  }));
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("image") as File | null;
    const location = String(formData.get("location") || "Atta & Rice rack");

    if (!file) {
      return NextResponse.json(
        { error: "Please upload or capture a shelf photo first." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");
    const mimeType = file.type || "image/jpeg";

    const geminiKey = process.env.GEMINI_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    // 1. Primary: Gemini Vision (server-side only)
    if (geminiKey && !geminiKey.includes("your-gemini")) {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `${SYSTEM_PROMPT}\nShelf location: ${location}`,
                  },
                  {
                    inlineData: {
                      mimeType,
                      data: base64,
                    },
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.1,
              responseMimeType: "application/json",
            },
          }),
        }
      );

      if (geminiRes.ok) {
        const data = await geminiRes.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const items = parseJsonItems(text);
          return NextResponse.json({ provider: "gemini-vision", items });
        }
      }
    }

    // 2. Fallback: OpenAI Vision (server-side only)
    if (openaiKey && !openaiKey.includes("your-openai")) {
      const oaRes = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            {
              role: "user",
              content: [
                { type: "text", text: `Shelf location: ${location}` },
                {
                  type: "image_url",
                  image_url: { url: `data:${mimeType};base64,${base64}` },
                },
              ],
            },
          ],
          temperature: 0.1,
        }),
      });

      if (oaRes.ok) {
        const data = await oaRes.json();
        const text = data?.choices?.[0]?.message?.content;
        if (text) {
          const items = parseJsonItems(text);
          return NextResponse.json({ provider: "openai-vision", items });
        }
      }
    }

    // 3. Safe local fallback when API keys are not yet configured in .env.local
    const fallbackItems = buildLocationFallback(location);
    return NextResponse.json({
      provider: "demo-fallback",
      demoMode: true,
      note: "Vision API key not set in env vars — showing sample shelf detection for review. Confirm or edit counts below.",
      items: fallbackItems,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not inspect photo. You can add items manually or speak stock." },
      { status: 500 }
    );
  }
}
