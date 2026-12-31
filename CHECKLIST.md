# Go-Live Checklist (`CHECKLIST.md`)

Complete every item below before sharing the website link with neighborhood customers:

- [ ] **Real Shop Photos Uploaded:** Replace `shopfront.webp`, `owner.webp`, `delivery-scooter.webp`, `shelf-aisle.webp`, and product photos in `/public/images/` (all WebP, under 200 KB).
- [ ] **Shop Identity & FSSAI Added:** Verify `[Shop Name]`, `[Owner Name]`, `[Area]`, `[Since Year]`, address, and `[FSSAI/License Number]` appear correctly in header, trust section, receipt, and footer.
- [ ] **WhatsApp & Phone Verified:** Tap **Order on WhatsApp** and **Call Now** on mobile to confirm they open your real shop WhatsApp chat and phone dialer.
- [ ] **Delivery Pincodes & Fees Tested:** Test valid and invalid pincodes in the header checker, hero checker, and `/delivery` page.
- [ ] **Payment Badges & Checkout Tested:** Place a test guest order end-to-end (Basket → 3-step Checkout → Receipt `/order/[id]` → Track `/track`).
- [ ] **Supabase Database & RLS Tested:** Run `supabase/schema.sql`, confirm anonymous users can read `products`/`public_stock_status` and place orders, and confirm non-staff users cannot access `/owner/*` or update `stock`.
- [ ] **Owner Login & Staff Permissions Tested:** Log in as Owner (full access) and as Staff (can run Shelf Check & update stock, cannot edit prices or delete items).
- [ ] **Shelf Check Tested on a Real Shelf:** Take a real photo of one shelf in `/owner/shelf-check`, confirm detected counts, update stock, and verify customer availability changes immediately.
- [ ] **Vercel Environment Variables Verified:** Confirm `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, and `NEXT_PUBLIC_SHOP_PHONE` are saved in Vercel (and never committed to Git).
