# [Shop Name] — Neighborhood Kirana, Ration & Home Delivery

A production-ready, mobile-first Next.js 14 website built for a real neighborhood **Kirana & Monthly Ration Shop** — featuring bilingual **English / हिंदी** support, a wooden-plank **Featured Shelf**, **Web Speech (`hi-IN` / `en-IN`) voice search**, permanent **Shop Counter / Talk to Shop** access, guest checkout with receipt generation, and an **Owner Shop Stock** register with server-side **Gemini Vision Shelf Check**.

- **Live URL:** `https://kirana-shop-website.vercel.app` *(update after Vercel deploy)*
- **GitHub Repository:** `https://github.com/Rudrashh27/kirana-shop-website`
- **License:** MIT

## Screenshots Overview

| View | Route | Purpose |
|---|---|---|
| Homepage Entrance | `/` | Signboard header, hero, Aaj ka Offer chalkboard, Featured Shelf, Aisles, Popular Shelf, Monthly Ration, Scooter slots, Trust |
| Featured Shelf | `/` | Wooden shelf plank with turning packets, lip-clipped paper price tags, and `<dialog>` detail card |
| Aisle Page | `/aisles/[slug]` | Category shelf strips with brand/size/price/in-stock filters and aisle search |
| Product Detail | `/product/[id]` | Packet front/back views, savings vs MRP, delivery ETA, frequently bought together |
| Basket & Checkout | `/basket`, `/checkout` | Free-delivery progress bar, coupon (`RATION50`, `KIRANA25`), 3-step guest checkout with live stock check |
| Shop Counter | `/counter` | Owner/staff/rider cards, quick prompts, WhatsApp, Call, Callback & Ration List |
| Owner Shelf Check | `/owner/shelf-check` | Capture/upload shelf photo → `/api/shelf-check/detect` → review & confirm counts → update stock |

## Tech Stack

- **Framework:** Next.js 14 (App Router, TypeScript)
- **Styling:** Tailwind CSS v3 + `tailwindcss-animate` + role-assigned kirana CSS variables
- **Database & Auth:** Supabase Postgres + Supabase Auth + Row Level Security (`supabase/schema.sql`)
- **Vision AI (Owner Shelf Check):** Server-side `/api/shelf-check/detect` calling Gemini Vision (`GEMINI_API_KEY`) with OpenAI Vision (`OPENAI_API_KEY`) fallback
- **Voice Search:** Browser Web Speech API (`SpeechRecognition`, `hi-IN` & `en-IN`)
- **Deploy Target:** Vercel (auto-deploy on push to `main`)

## Local Setup

1. Clone and install dependencies:
   ```bash
   git clone https://github.com/Rudrashh27/kirana-shop-website.git
   cd kirana-shop-website
   npm install
   ```
2. Copy environment variables:
   ```bash
   cp .env.example .env.local
   ```
   Fill in your Supabase, Gemini Vision, and shop details (`[Shop Name]`, `[Owner Name]`, `[Area]`, `[Pincode]`, `[Phone]`, `[WhatsApp Number]`, `[FSSAI/License Number]`, `[Since Year]`).
3. Run the SQL in `supabase/schema.sql` inside your Supabase SQL Editor.
4. Start the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

## Environment Variables

> Never commit `.env` or `.env.local`. Add all production variables in the **Vercel Dashboard → Settings → Environment Variables**.

| Variable | Side | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Client + Server | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client + Server | Supabase public anon key (RLS enforced) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Admin key for server-side stock updates & revalidation |
| `GEMINI_API_KEY` | Server only | Gemini Vision API key for `/api/shelf-check/detect` |
| `OPENAI_API_KEY` | Server only (optional) | OpenAI Vision fallback if Gemini key is unavailable |
| `NEXT_PUBLIC_SHOP_NAME` | Client + Server | Shop signboard name |
| `NEXT_PUBLIC_OWNER_NAME` | Client + Server | Shopkeeper name |
| `NEXT_PUBLIC_SHOP_AREA` | Client + Server | Neighborhood / Market name |
| `NEXT_PUBLIC_SHOP_PINCODE` | Client + Server | Primary shop pincode |
| `NEXT_PUBLIC_SHOP_PHONE` | Client + Server | Shop phone number |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Client + Server | WhatsApp ordering number (with country code) |
| `NEXT_PUBLIC_FSSAI_NUMBER` | Client + Server | FSSAI License / Registration number |
| `NEXT_PUBLIC_SINCE_YEAR` | Client + Server | Year shop started serving the area |

## Deploy on Vercel

1. Push `main` to `github.com/Rudrashh27/kirana-shop-website`.
2. Import the repository in [Vercel](https://vercel.com).
3. Add the environment variables above in Vercel Project Settings.
4. Deploy — future pushes to `main` auto-deploy automatically.

## License

MIT — see [LICENSE](./LICENSE).
