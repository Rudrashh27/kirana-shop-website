# Shop Owner Handover & Setup Guide (`SETUP.md`)

Welcome! This guide is written for the **shop owner** — no coding knowledge needed.

## 1. Change Shop Name, Phone, WhatsApp & Address

1. Open your **Vercel Dashboard** → select this project → **Settings** → **Environment Variables** (or edit `.env.local` if running on your computer).
2. Update these values and click **Save**:
   - `NEXT_PUBLIC_SHOP_NAME` → e.g. `Sharma Kirana & General Store`
   - `NEXT_PUBLIC_OWNER_NAME` → e.g. `Ramesh Sharma`
   - `NEXT_PUBLIC_SHOP_AREA` → e.g. `Shanti Nagar`
   - `NEXT_PUBLIC_SHOP_PINCODE` → e.g. `110001`
   - `NEXT_PUBLIC_SHOP_PHONE` → e.g. `+9198XXXXXXXX`
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` → e.g. `9198XXXXXXXX` (numbers only, with `91`)
   - `NEXT_PUBLIC_FSSAI_NUMBER` → your 14-digit FSSAI registration number
   - `NEXT_PUBLIC_SINCE_YEAR` → e.g. `1998`
3. To update the street address line (`Shop No. 4, Main Market Lane...`), delivery areas, or delivery charges, open `src/lib/shop-config.ts` and edit `SHOP_CONFIG.address` and `DELIVERY_ZONES`.

## 2. Replace Placeholder Photos with Real Shop Photos

All photos live in `public/images/` and keep the **exact same filename**, so you can swap photos without touching any code:

- `public/images/shopfront.webp` → Photo of your shop entrance & signboard
- `public/images/owner.webp` → Photo of you standing at the counter
- `public/images/delivery-scooter.webp` → Photo of your delivery rider & scooter crate
- `public/images/shelf-aisle.webp` → Photo of your stocked grocery shelves
- `public/images/atta-5kg.webp`, `oil-1l.webp`, `toor-dal-1kg.webp`, etc. → Real product packets

**Tip:** Keep each `.webp` photo under **200 KB** so customers on slow mobile data load the shop fast.

## 3. Using Owner Shop Stock & Shelf Check

1. Scroll to the bottom footer of your website and click **Owner Login (Dukaan Stock)** (`/owner/login`).
2. Sign in with your Owner email & password.
3. Tap **Take shelf photo** → pick the shelf (`Atta & Rice rack`, `Oil & Ghee shelf`, etc.) → click a clear photo facing the packets.
4. Check the detected counts on screen, edit any low-confidence item, and tap **Update Shop Stock**.
5. Customer pages update immediately (`In stock`, `Only 2 left`, or `Out of stock`).
6. At night, switch to **Closing Check** to compare expected register counts against closing photos.
