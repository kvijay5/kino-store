# KINO · 35mm Cold-Stored Film Lab & Store

A 5-screen analog film storefront and checkout flow (`/` → `/bag` → `/coupons` → `/checkout` → `/success`) designed around the tactile transition from a darkroom vault to an archival paper invoice.

**Live Demo:** `[Add Vercel deployment URL here]`

## Screenshots Checklist

- [ ] **01 Shop (`/`)** — Darkroom theme, filter/search toolbar, 14-item catalog, native `<dialog>` variant picker, header shutter flash
- [ ] **02 Bag (`/bag`)** — 35mm sprocket-hole free-delivery strip, frame-numbered lines (`No. 01 / 36`), variant merge, Undo toast, `PriceBreakdown`
- [ ] **03 Coupons (`/coupons`)** — Manual code entry with inline validation, `BEST OFFER` yellow `#FFD60A` tag, unlock thresholds, terms toggle
- [ ] **04 Checkout (`/checkout`)** — Paper theme (`#F3EDE3` / `#FFFFFF`), address book, UPI (`fail@upi` decline + retry) / Card / NetBanking / COD (`< ₹5,000`), `#FF4A1C` reserved for `Pay`
- [ ] **05 Success (`/success`)** — Developing darkroom contact print reveal, full itemized receipt, `"Continue shopping"` reset

## Setup & Commands

```bash
npm install
npm run dev                  # Start Next.js dev server at http://localhost:3000
npm test                     # Run Vitest unit & component tests (62 tests)
node scripts/check-images.mjs # Verify all 14 Unsplash catalog URLs return HTTP 200
npm run lint                 # Run ESLint
npx tsc --noEmit             # Run strict TypeScript check
npm run build                # Build production App Router bundle
```

## Stack Choice

- **Next.js 16 (App Router) + TypeScript:** Clean route-based separation across the 5-step flow with static prerendering, `next/font/google` (`Archivo`, `JetBrains Mono`, `Instrument Serif`), and `next/image` optimization.
- **Tailwind CSS v4:** CSS custom properties (`[data-theme="darkroom"]` and `[data-theme="paper"]`) wired via `@theme inline` so components share layout structure while switching surfaces cleanly by route.
- **Native HTML `<dialog>` (`Sheet.tsx`):** Top-layer modal/bottom-sheet semantics, Escape handling, and focus restoration without third-party dialog dependencies.
- **Vitest + React Testing Library + JSDOM:** Fast deterministic coverage of integer rupee pricing boundaries, coupon ranking, card/UPI/address validators, `StoreContext` reducer state, and interactive page flows.

## Thought Process & Trade-offs

### Darkroom-to-Daylight Paper Shift
Browsing film stocks, comparing emulsions, and applying darkroom promo codes lives in the low-glare **Darkroom theme** (`#0E0B09` background, `#171310` cards, `#FF4A1C` safelight accents with `#0E0B09` ink-black text for AA contrast). Once a shopper enters `/checkout` and `/success`, the interface flips to the **Paper theme** (`#F3EDE3` warm archival paper, `#FFFFFF` invoice slips, `#0E0B09` ink). On Paper screens, safelight orange `#FF4A1C` is stripped from every decorative tag, tab, and link and reserved exclusively for the `Pay` button—creating calmer visual trust around addresses, card numbers, and final settlement.

### Integer Rupee Math & Single Source of Truth
All prices, MRPs, discounts, and totals in `lib/pricing.ts` are computed in integer rupees inside one pure function, `computeTotals(bag, coupon)`. Keeping money in whole rupees avoids IEEE-754 floating-point drift (`.0000000001` surprises), guarantees Screen 02 (`Bag`), Screen 04 (`Checkout`), and Screen 05 (`Success` receipt) never disagree by a single rupee, and keeps `isCodAllowed` (`amountPayable < 5000`) completely deterministic.

### Pre-Coupon Subtotals for Free Delivery & Coupon Minimums
Both the free-delivery threshold (`subtotal > 999`) and coupon eligibility (`subtotal >= coupon.minOrder`) are evaluated on the **pre-coupon subtotal** rather than post-discount payable. That way, applying a valid promo code never penalizes the customer by accidentally flipping free shipping back into a ₹49 delivery fee, and `evaluateCoupons()` always ranks offers consistently against the items in the bag.

### Local-Only Card State
`StoreContext` persists `bag`, `appliedCouponCode`, `addresses`, `selectedAddressId`, `lastOrder`, and `lastPaymentMethod` under `kino:v1:state` with cross-tab `storage` synchronization. Card inputs (`number`, `expiry`, `cvv`, `name`) intentionally live **only** in local component state inside `/checkout` and never enter `StoreContext`, `OrderRecord`, or `localStorage`—only a masked display string such as `"Visa ending in 1111"` is recorded on confirmation.

### Intentional Scope Cuts & What Comes Next
To keep the 5-screen purchase loop airtight, keyboard-navigable, and tested across `360px`, `768px`, and `1440px` viewports, I intentionally skipped wishlist saving, stored/tokenized cards, and scheduled delivery time slots. Next, I would add a server-backed inventory & order endpoint, real payment gateway webhooks replacing the `fail@upi` / `1.6s` simulator, and an interactive film-developing lab add-on option per roll in `/bag`.

AI assistance was used for initial boilerplate and scaffolding, and every file, calculation, and UI detail was reviewed line by line.
