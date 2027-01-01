# KING COLLECTION — Streetwear Ecommerce Demo

Dark streetwear theme + light mode toggle. Pure HTML/CSS/JS — koi build step nahi.
GSAP CDN se load hota hai (hero entrance animation ke liye).

## 🚀 Kaise chalaye

1. Folder VS Code me kholo
2. **Live Server** extension se `index.html` run karo (ya bas double-click karke browser me kholo)
3. Done ✅

## 🖼️ Images kaise add kare (IMPORTANT)

Saari images `images/` folder me jayengi. **3:4 ratio (1080x1440), .jpg format.**

### Site images
| File | Kaha dikhti hai |
|---|---|
| `images/hero.jpg` | Homepage hero (model shot, portrait) |
| `images/lookbook.jpg` | "Don't Blend In" banner (wide/landscape best) |
| `images/logo.png` | Navbar + footer logo, and the favicon |

### Product images — `images/products/` folder me
Har product ki 4 images, naming EXACT ye honi chahiye:

| Product | Files |
|---|---|
| 1. Urban Rebel Oversized Tee | `1-front.jpg`, `1-back.jpg`, `1-model-front.jpg`, `1-model-back.jpg` |
| 2. Stay Real Acid Wash Tee | `2-front.jpg`, `2-back.jpg`, `2-model-front.jpg`, `2-model-back.jpg` |
| 3. Tactical Olive Cargo Pants | `3-front.jpg` ... `3-model-back.jpg` |
| 4. Vintage Baggy Denim | `4-front.jpg` ... `4-model-back.jpg` |
| 5. Rust Wave Cuban Shirt | `5-front.jpg` ... `5-model-back.jpg` |
| 6. Summit Heavyweight Hoodie | `6-front.jpg` ... `6-model-back.jpg` |
| 7. Neon Retro Chunk Sneakers | `7-front.jpg` ... `7-model-back.jpg` |
| 8. Stealth Cargo Joggers | `8-front.jpg` ... `8-model-back.jpg` |

> Jab tak image nahi hai, site placeholder dikhayegi (broken nahi lagegi).

## ⚙️ Customize karna

- **WhatsApp number**: `js/main.js` me sabse upar `WHATSAPP_NUMBER` change karo (country code ke saath, bina `+` ke, e.g. `919876543210`)
- **Products/prices**: `js/products.js` me edit karo — naam, price, MRP, description, sizes. Galat edit (duplicate id/name/sizes/images, missing sizes/images/description, blank name/category/size/image, unknown category, non-integer id, padded tag/size, image name with `.jpg` extension, non-finite price/MRP, MRP < price, empty catalog) page load par console me `[catalog]` warning deta hai — browser console check kar lena
- **Brand name**: HTML files me `KING COLLECTION` find & replace karo
- **Accent color**: `css/style.css` me `--accent: #d4af37` change karo

## 🌓 Theme toggle

Navbar me right side ☀️/🌙 button — dark ↔ light. User ki choice localStorage me save hoti hai.

## 🧭 How it works

- **Theme**: dark/light choice is saved in `localStorage` (`theme`) and applied before first paint, so there is no flash — the browser address-bar colour (`theme-color`) is synced in the same boot step, so a saved light theme never opens with a dark bar. If storage is blocked (private mode), the site just stays on dark.
- **Cart**: cart items live in `localStorage` (`kingcollection_cart`) and survive reloads. Corrupted or hand-edited entries are dropped/validated on load, so a bad value can't break the cart or the total — including a fractional quantity below 1, which used to floor into a zero-quantity row that still rendered and checked out as x0. Entries for products removed from the catalog are dropped too, so a stale cart can never show a blank row or a dead checkout — and so are entries whose size the product doesn't come in (the size is printed into the cart row and the WhatsApp order), while duplicate rows for one product+size merge into one.
- **Checkout**: no payment gateway — the cart builds an order message and opens WhatsApp to the number in `WHATSAPP_NUMBER` (`js/main.js`, top of file).
- **Missing images**: a failed image hides itself and its frame becomes a labelled placeholder, so the layout never shows a broken-image icon. Stray spaces around a hand-edited image name are trimmed before the `src` is built (they used to encode into the URL and 404). A product with no usable image names at all gets the same placeholder on its card, cart row and gallery instead of requesting `undefined.jpg`, and a product with no sizes disables Add to Cart (WhatsApp ordering still works, without a size in the message).
- **Product cards**: hovering a card — or tabbing focus onto it — cycles through its 4 images (one per second); hover and focus are tracked separately, so leaving with one while the other is still on the card keeps the cycle going. The other images preload once per card, the cycle stops if the card is removed mid-hover, and it never starts under `prefers-reduced-motion` (the marquee stops there too; toggling the OS setting mid-session takes effect without a reload). Image filenames with spaces, `#` or commas are URL-encoded / carried as JSON, so they still load and cycle correctly.
- **Accessibility**: the cart drawer moves focus inside when it opens, traps Tab while open, and closes on Escape; the burger and theme buttons announce their current state. Quantity/remove taps keep keyboard focus on the matching control after the cart list re-renders (or on the close button if that row is gone). Gallery thumbnails are labelled by view (front / back / model-front / model-back), picking a category from a tagged shelf moves the nav's current-page marker back to Shop, the cart button announces its item count ("Open cart, 2 items"), Escape closing the mobile menu returns focus to the burger (but an Escape that only cancels an IME composition closes nothing), and closing the cart keeps the page scroll-locked while the mobile menu is still open behind it, and re-opening an already-open cart (Add to Cart) keeps the original opener as the focus-return target instead of the drawer's own close button.
- **Shop filters**: a `?cat=` or `?tag=` that matches nothing is dropped from the URL, so the address bar always describes the shelf on screen. A bogus product `?id=` is likewise rewritten to the product actually shown.
- **Cart limits**: quantity is capped at 99 per size — on add, on the + button, and when a stored cart is loaded — so a hand-edited cart can't put thousands of one size into the badge, total or WhatsApp order. A product with a blank/missing `tag` renders no badge instead of an empty gold pill.
- **Tabs & Back button**: theme and cart changes in one tab sync to other open tabs of the shop (via the `storage` event, with the same cart cleaning as page load), and a back/forward-cache restore starts with the cart and mobile menu closed and the page scrollable instead of resurrecting them open.
- **Footer year & printing**: the footer year updates itself (the year in the HTML is the no-JS fallback). Printing drops the nav, cart drawer, WhatsApp float and other chrome and prints in dark-on-white whichever theme is on screen — sections the scroll-reveal had not shown yet print visible instead of blank, and the featured/related rows wrap into print rows instead of running off the page edge; Windows forced-colors mode keeps button edges and active filter/size states visible, and scrollbars/form controls follow the theme via `color-scheme`.

## 📦 Features

- Fully mobile responsive (2-col grid, fullscreen menu, sticky add-to-cart bar)
- GSAP hero entrance animation
- Cart (localStorage) + WhatsApp checkout
- Shop page filters (category-wise, deep-linkable via `?cat=` and `?tag=`)
- Product page: 4-image gallery, size selector, WhatsApp order button, related products (same category first)
- Scroll-reveal animations (skipped under `prefers-reduced-motion`)
- Image missing ho toh graceful placeholder

## 🗂️ Project structure

```
king-collection/
├── index.html          # Home — hero, featured drops, categories
├── shop.html           # Full collection + category/tag filters
├── product.html        # Product page — gallery, sizes, WhatsApp order
├── css/
│   └── style.css       # Saari styling (dark/light theme variables ke saath)
├── js/
│   ├── boot.js         # <head> me chalta hai — theme restore + imgFail()
│   ├── products.js     # Product catalog (naam, price, sizes yahi edit karo)
│   └── main.js         # Theme toggle, cart, rendering, animations
└── images/
    ├── hero.jpg, lookbook.jpg, logo.png
    └── products/       # Har product ki 4 images (upar naming dekho)
```

## 📜 License

MIT — details `LICENSE` file me hai.

## 🌐 Deploy (FREE)

1. GitHub pe repo banao, code push karo
2. [Netlify](https://netlify.com) / [Vercel](https://vercel.com) pe "Import from GitHub" — done
3. Ya GitHub Pages: repo Settings → Pages → branch select karo
