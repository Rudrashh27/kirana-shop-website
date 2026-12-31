# Design System — Neighborhood Kirana Store

## 1. Color Roles (Colour with Jobs, Not Decoration)

| Token | Hex | Assigned Job |
|---|---|---|
| `--color-background` | `#FBF7EE` | Warm cream paper / shop wall background |
| `--color-card` | `#FFFFFF` | Clean product packet cards & receipt paper |
| `--color-foreground` | `#1E241E` | High-contrast ink text |
| `--color-signboard` | `#184D33` | Deep painted kirana green signboard, freshness & primary actions |
| `--color-signboard-dark` | `#103623` | Header utility bar, footer & owner register bar |
| `--color-saffron` | `#E59A23` | Offers, active highlights, basket chip & focus rings |
| `--color-pricetag` | `#C9332B` | Red paper price tags, MRP savings & urgent out-of-stock |
| `--color-trust` | `#1B5E7A` | Delivery slot trust & pincode ETA |
| `--color-border` | `#DFD6C2` | Warm kraft/cardboard borders |

## 2. Typography & Tap Targets

- **Font:** `Plus Jakarta Sans` (clean, legible sans-serif — no decorative scripts for product info); `ui-monospace` for printable receipts.
- **Tap Targets:** Minimum `44px–48px` height on all primary buttons, form inputs, and bottom bar items.
- **Accessibility:** Status badges always combine **icon + text + color** (`✓ In stock`, `! Only 2 left`, `✕ Out of stock`), never color alone.

## 3. Kirana Components

- **Wooden Featured Shelf (`product-shelf.tsx`):** Warm wood plank (`#C79258` → `#855628`) with wood-grain gradient, bottom shelf lip, paper price tags with hole-punch & 6px wire, bottom-pivot gentle wobble (`[-3deg, 3deg]`), contact + ambient shadows, and native `<dialog>` detail card.
- **Aaj ka Offer Chalkboard:** `.kirana-chalkboard` (`#1F2D24` radial charcoal slate with `#7C5836` wooden frame).
- **Shelf Strip Header:** `.kirana-shelf-strip` with wooden lip accent above product grids.
