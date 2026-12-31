# Architecture, Sitemap, Wireframes & Flows

## 1. Sitemap

### Customer Area (No Login Required)
- `/` — Shop Entrance Home (Signboard header, Hero, Aaj ka Offer chalkboard, Featured Shelf, 10 Aisle tiles, Popular Shelf, Monthly Ration Counter, Delivery Scooter Strip, Shopkeeper Trust, Footer)
- `/aisles` — All 10 Kirana Aisles overview
- `/aisles/[slug]` — Aisle shelf listing with brand/size/price/in-stock filters & in-aisle search
- `/search` — Text + Hinglish/Hindi voice search results grouped by Best Match, Other Packs, Frequently Bought Together, Shopkeeper Suggests, plus Behind-the-Counter request fallback
- `/product/[id]` — Product detail (front/back packet view, savings, stock badge, pincode delivery ETA, Ask Shopkeeper)
- `/basket` — Basket & Counter Bill (free-delivery progress bar, coupon `RATION50`/`KIRANA25`, slot preview)
- `/checkout` — 3-Step Guest Checkout (Address+Pincode → Slot+Unavailable Preference → UPI/Card/COD) with live stock check
- `/order/[id]` — Printable Kirana Receipt ("GST bill will be provided", WhatsApp counter button, Track link)
- `/track` — Live order tracking (`received` → `packing` → `out_for_delivery` → `delivered`)
- `/ration` — Monthly Ration Counter (custom builder, voice list, handwritten parchi upload, 1-person & family-of-4 kits)
- `/delivery` — Delivery Areas, Pincode chart, Scooter slots
- `/offers` — Aaj ka Offer chalkboard + below-MRP deals
- `/counter` — Shop Counter (Owner, Counter Staff, Delivery Rider cards, quick prompts, callback form, WhatsApp/Call)
- `/policies` — Delivery, Easy Return & Privacy policies
- `/about` — Shop story, FSSAI, GST & counter heritage

### Owner Area (Protected by Middleware + Supabase Auth)
- `/owner/login` — Owner & Staff email/password login
- `/owner` — Shop Register Dashboard (Today's orders, Low stock, Out of stock, Big "Take shelf photo" CTA, Last check timestamp)
- `/owner/orders` — Order packing & scooter dispatch status manager
- `/owner/stock` — Shop Stock register (locations, thresholds, loose weights, Speak Stock, Barcode scan, "Show Only X left" toggle)
- `/owner/shelf-check` — Photo Shelf Check & Closing Check (`/api/shelf-check/detect` → review/confirm/edit → `/api/stock`)
- `/owner/low-stock` — Running low, Finished today, WhatsApp distributor reorder list
- `/owner/staff` — Customer callback notes & Staff permissions roster

## 2. Page-by-Page Mobile-First Wireframes

- **Header (All Customer Pages):** `[Deep Green Signboard: Status + Lang Toggle] -> [Logo + Pincode Checker] -> [Search + Speak/Boliye Mic + Sticky Basket Chip]`
- **Home Flow:** `[Shopfront Hero + Photo] -> [Chalkboard Offers] -> [Wooden Featured Shelf (5-7 turning packets)] -> [10 Colorful Aisle Tiles] -> [Popular Shelf Grid] -> [Monthly Ration Counter] -> [Delivery Scooter & Slot Grid] -> [Shopkeeper Trust] -> [Footer + Owner Login]`
- **Customer Mobile Bottom Bar:** `Home | Aisles | Search | Basket | Talk`
- **Owner Mobile Bottom Bar:** `Register/Orders | Stock | Shelf Check | Low Stock | Staff`

## 3. Core Flows

1. **Customer Flow:** Check Pincode in header/hero → Search or tap **Speak / Boliyе** (`hi-IN`/`en-IN` Web Speech API → editable transcript → confirmed item chips) → Add items with instant non-blocking toast → Open Basket → 3-Step Guest Checkout (with live stock validation) → Printable Receipt (`/order/[id]`) → Track Order (`/track`).
2. **Shop Counter Flow:** Floating desktop **Talk to Shop** / mobile **Talk** tab → Live Open/Closed status → Tap quick prompt or choose WhatsApp / Call / Send Ration Photo / Voice Note / Request Callback → `POST /api/callbacks` → Visible immediately on `/owner/staff`.
3. **Owner Shelf Check Flow:** Login at `/owner/login` → Tap **Take shelf photo** → Pick rack location (`Atta & Rice rack`, etc.) → Capture/upload photo → `POST /api/shelf-check/detect` (server-side Gemini Vision / OpenAI Vision) → Review & confirm/edit counts (or **Confirm all high-confidence items**) → **Update Shop Stock** (`POST /api/stock`) → Revalidates customer pages immediately (`in_stock` / `low_stock` / `out_of_stock`).
