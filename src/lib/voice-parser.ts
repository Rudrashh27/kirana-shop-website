import { ProductWithAvailability } from "./types";

export interface ParsedVoiceItem {
  rawPhrase: string;
  itemQuery: string;
  quantityText: string;
  countMultiplier: number;
  matchedProduct?: ProductWithAvailability;
}

const HINDI_NUMBERS: Record<string, number> = {
  ek: 1,
  one: 1,
  "1": 1,
  do: 2,
  two: 2,
  "2": 2,
  teen: 3,
  three: 3,
  "3": 3,
  char: 4,
  four: 4,
  "4": 4,
  paanch: 5,
  panch: 5,
  five: 5,
  "5": 5,
  chhe: 6,
  six: 6,
  "6": 6,
  aadha: 0.5,
  half: 0.5,
};

// Hinglish / Hindi phonetic aliases -> English product search keywords
const SYNONYM_MAP: Array<[RegExp, string]> = [
  [/\b(aata|atta|gehun|flour|आटा)\b/gi, "atta"],
  [/\b(chawal|rice|basmati|चावल)\b/gi, "rice"],
  [/\b(dal|daal|arhar|toor|दाल|तूर)\b/gi, "toor dal"],
  [/\b(tel|oil|sarson|sarso|mustard|तेल|सरसों)\b/gi, "mustard oil"],
  [/\b(ghee|घी)\b/gi, "ghee"],
  [/\b(cheeni|chini|sugar|shakkar|चीनी)\b/gi, "sugar"],
  [/\b(chai|tea|patti|चाय)\b/gi, "tea"],
  [/\b(doodh|dudh|milk|दूध)\b/gi, "milk"],
  [/\b(masala|garam|sabji|मसाला)\b/gi, "masala"],
  [/\b(haldi|turmeric|हल्दी)\b/gi, "haldi"],
  [/\b(biscuit|biscuits|parle|बिस्किट)\b/gi, "biscuits"],
  [/\b(surf|detergent|kapde|सर्फ)\b/gi, "detergent"],
  [/\b(sabun|soap|dettol|साबुन)\b/gi, "soap"],
  [/\b(diaper|diapers|pampers|डायपर)\b/gi, "diapers"],
  [/\b(monthly ration|mahine ka saman|ration pack|राशन)\b/gi, "ration"],
];

export function normalizeHinglishQuery(text: string): string {
  let out = text.trim();
  for (const [pattern, replacement] of SYNONYM_MAP) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

export function parseVoiceTranscript(
  transcript: string,
  catalog: ProductWithAvailability[]
): ParsedVoiceItem[] {
  const cleaned = transcript
    .replace(/paanch\s+sau\s+gram/gi, "500 g")
    .replace(/aadha\s+kilo/gi, "500 g")
    .replace(/kilo/gi, "kg")
    .replace(/litre|liter/gi, "L")
    .trim();

  if (!cleaned) return [];

  // Split by Hindi/English conjunctions ("aur", "and", ",", "+")
  const chunks = cleaned
    .split(/\s*(?:,|&|\+|\baur\b|\band\b|\btatha\b|और)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean);

  return chunks.map((phrase) => {
    const tokens = phrase.toLowerCase().split(/\s+/);
    let qtyText = "1 pack";
    let multiplier = 1;

    // Detect quantity patterns like "do kg", "5 kg", "500 g", "1 L", "2 packet"
    const qtyMatch = phrase.match(
      /\b(ek|do|teen|char|paanch|panch|chhe|aadha|half|\d+(?:\.\d+)?)\s*(kg|g|gm|gram|l|ml|packet|packets|bottle|bottles|dozen|pack)?\b/i
    );
    if (qtyMatch) {
      const rawNum = qtyMatch[1].toLowerCase();
      const numVal = HINDI_NUMBERS[rawNum] ?? (parseFloat(rawNum) || 1);
      const unitStr = qtyMatch[2] ? qtyMatch[2].toLowerCase() : "";
      if (unitStr) {
        qtyText = `${numVal} ${unitStr === "l" ? "L" : unitStr}`;
        // If product is already 1kg/1L and user asks for 2kg, multiplier = 2
        if (numVal >= 1 && numVal <= 10 && (unitStr.startsWith("packet") || unitStr === "pack" || unitStr === "bottle" || unitStr === "kg" || unitStr === "l")) {
          multiplier = Math.round(numVal);
        }
      } else {
        qtyText = `${numVal} pack`;
        multiplier = Math.max(1, Math.round(numVal));
      }
    }

    const normalized = normalizeHinglishQuery(phrase);
    const searchWords = normalized
      .toLowerCase()
      .replace(/\b(ek|do|teen|char|paanch|panch|chhe|kg|g|gm|l|ml|packet|packets|bottle|chahiye|de do|dena)\b/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 2);

    let bestProduct: ProductWithAvailability | undefined;
    let bestScore = 0;

    for (const product of catalog) {
      const haystack = `${product.name} ${product.nameHi} ${product.brand} ${product.unit} ${product.category}`.toLowerCase();
      let score = 0;
      for (const word of searchWords) {
        if (haystack.includes(word)) score += 2;
      }
      if (qtyMatch && product.unit.toLowerCase().includes(qtyText.toLowerCase())) {
        score += 3;
      }
      if (score > bestScore) {
        bestScore = score;
        bestProduct = product;
      }
    }

    // Adjust multiplier if user said "5 kg atta" and matched product is already "5 kg"
    if (bestProduct && qtyMatch) {
      const prodUnit = bestProduct.unit.toLowerCase();
      if (prodUnit === qtyText.toLowerCase() || (prodUnit.includes("5 kg") && qtyText.toLowerCase().includes("5 kg"))) {
        multiplier = 1;
      }
    }

    return {
      rawPhrase: phrase,
      itemQuery: searchWords.join(" ") || phrase,
      quantityText: qtyText,
      countMultiplier: multiplier,
      matchedProduct: bestScore > 0 ? bestProduct : undefined,
    };
  });
}

export function searchCatalog(
  query: string,
  catalog: ProductWithAvailability[]
): {
  exact: ProductWithAvailability[];
  similar: ProductWithAvailability[];
} {
  const q = normalizeHinglishQuery(query).toLowerCase().trim();
  if (!q) return { exact: [], similar: [] };

  const terms = q.split(/\s+/).filter(Boolean);
  const exact: ProductWithAvailability[] = [];
  const similar: ProductWithAvailability[] = [];

  for (const p of catalog) {
    const hay = `${p.name} ${p.nameHi} ${p.brand} ${p.unit} ${p.description} ${p.category}`.toLowerCase();
    const allMatch = terms.every((t) => hay.includes(t));
    const anyMatch = terms.some((t) => hay.includes(t));
    if (allMatch) {
      exact.push(p);
    } else if (anyMatch) {
      similar.push(p);
    }
  }

  return { exact, similar };
}
