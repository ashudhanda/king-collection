// ============================================
// KING COLLECTION — Product Data
// Yaha apne products add/edit karo.
// images array = images/products/ folder ke filenames (bina .jpg ke)
// Har product ki 4 images: front, back, model-front, model-back
// fit = "Fabric & Fit" accordion me dikhne wala text (product page)
// category = shop filter key — must match a data-filter value in
//   shop.html (tshirts/shirts/bottoms/hoodies/footwear); a value with no
//   matching button only ever shows under "All".
// tag = shelf label — matched exactly by ?tag= links (e.g. the "New Drop"
//   nav link), so keep the spelling identical in both places.
// ============================================

const PRODUCTS = [
  {
    id: 1,
    name: "Urban Rebel Oversized Tee",
    category: "tshirts",
    price: 799,
    mrp: 1299,
    tag: "Bestseller",
    desc: "240 GSM heavyweight cotton. Drop shoulders, boxy fit. Bold 'URBAN DISRUPTION' chest print. Made to stand out.",
    fit: "Oversized fit. Model is wearing size M.",
    images: ["1-front", "1-back", "1-model-front", "1-model-back"],
    sizes: ["S", "M", "L", "XL", "XXL"]
  },
  {
    id: 2,
    name: "Stay Real Acid Wash Tee",
    category: "tshirts",
    price: 899,
    mrp: 1499,
    tag: "New Drop",
    desc: "Vintage acid-wash charcoal tee with skeleton rose back print. Every wash pattern is unique — just like you.",
    fit: "Oversized fit. Model is wearing size M.",
    images: ["2-front", "2-back", "2-model-front", "2-model-back"],
    sizes: ["S", "M", "L", "XL", "XXL"]
  },
  {
    id: 3,
    name: "Tactical Olive Cargo Pants",
    category: "bottoms",
    price: 1299,
    mrp: 2199,
    tag: "Trending",
    desc: "Slim-thigh, tapered-ankle cargos in cotton twill. 6 pockets, snap-flap thighs, drawstring cuffs. Utility done right.",
    fit: "Slim thigh, tapered ankle. Model is wearing size 32.",
    images: ["3-front", "3-back", "3-model-front", "3-model-back"],
    sizes: ["28", "30", "32", "34", "36"]
  },
  {
    id: 4,
    name: "Vintage Baggy Denim",
    category: "bottoms",
    price: 1499,
    mrp: 2499,
    tag: "Bestseller",
    desc: "Light blue baggy straight-leg jeans with vintage thigh fading. Stacks perfectly over sneakers.",
    fit: "Baggy straight-leg fit. Model is wearing size 32.",
    images: ["4-front", "4-back", "4-model-front", "4-model-back"],
    sizes: ["28", "30", "32", "34", "36"]
  },
  {
    id: 5,
    name: "Rust Wave Cuban Shirt",
    category: "shirts",
    price: 999,
    mrp: 1699,
    tag: "New Drop",
    desc: "Oversized cuban collar shirt in rust orange viscose with abstract line print. Breathable, boxy, effortless.",
    fit: "Oversized boxy fit. Model is wearing size M.",
    images: ["5-front", "5-back", "5-model-front", "5-model-back"],
    sizes: ["S", "M", "L", "XL", "XXL"]
  },
  {
    id: 6,
    name: "Summit Heavyweight Hoodie",
    category: "hoodies",
    price: 1599,
    mrp: 2799,
    tag: "Premium",
    desc: "450 GSM fleece. Double-layer hood, embroidered mountain logo. The heaviest hoodie you'll ever own.",
    fit: "Oversized heavyweight fit. Model is wearing size L.",
    images: ["6-front", "6-back", "6-model-front", "6-model-back"],
    sizes: ["S", "M", "L", "XL", "XXL"]
  },
  {
    id: 7,
    name: "Neon Retro Chunk Sneakers",
    category: "footwear",
    price: 2499,
    mrp: 4299,
    tag: "Hot",
    desc: "Chunky retro low-tops. White leather, grey suede panels, neon green heel hits. Built for the streets.",
    fit: "True to size — order your usual UK size.",
    images: ["7-front", "7-back", "7-model-front", "7-model-back"],
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"]
  },
  {
    id: 8,
    name: "Stealth Cargo Joggers",
    category: "bottoms",
    price: 1199,
    mrp: 1999,
    tag: "Trending",
    desc: "Black stretch-cotton joggers with zippered thigh pockets and ribbed cuffs. All-black everything.",
    fit: "Relaxed tapered fit. Model is wearing size M.",
    images: ["8-front", "8-back", "8-model-front", "8-model-back"],
    sizes: ["S", "M", "L", "XL", "XXL"]
  }
];

// Catalog sanity check — the catalog above is hand-edited, and the failure
// modes are silent: a duplicate id makes two products share one product
// page and cart identity, an empty sizes list leaves the product page
// with no size to pick (and addToCart rejects every size), an empty
// images list breaks the card/gallery src, and a non-positive price
// renders as ₹0. Warn in the console so a bad edit is obvious the first
// time the page loads, instead of surfacing as a broken shop later.
(function validateCatalog() {
  // An empty catalog renders blank shelves and crashes the product page
  // (PRODUCTS[0] is undefined) — say so plainly instead.
  if (!PRODUCTS.length) console.warn("[catalog] PRODUCTS is empty — every shelf will be blank and the product page will break.");
  const seen = new Set();
  const seenNames = new Set();
  const hasDupes = (arr) => Array.isArray(arr) && new Set(arr).size !== arr.length;
  // Must stay in step with the data-filter buttons in shop.html.
  const knownCats = ["tshirts", "shirts", "bottoms", "hoodies", "footwear"];
  const hasBlank = (arr) => Array.isArray(arr) && arr.some((v) => typeof v !== "string" || !v.trim());
  PRODUCTS.forEach((p) => {
    if (seen.has(p.id)) console.warn(`[catalog] Duplicate product id ${p.id} ("${p.name}") — ids must be unique.`);
    seen.add(p.id);
    if (!Array.isArray(p.sizes) || !p.sizes.length) console.warn(`[catalog] Product ${p.id} ("${p.name}") has no sizes — it can never be added to the cart.`);
    if (!Array.isArray(p.images) || !p.images.length) console.warn(`[catalog] Product ${p.id} ("${p.name}") has no images — cards and gallery will be blank.`);
    if (!(Number(p.price) > 0)) console.warn(`[catalog] Product ${p.id} ("${p.name}") has a non-positive price (${p.price}).`);
    if (p.mrp && p.mrp < p.price) console.warn(`[catalog] Product ${p.id} ("${p.name}") has MRP below price — the discount badge will be hidden.`);
    // Duplicate sizes render two identical size buttons (both marked
    // active at once); duplicate images make the card cycler and gallery
    // show the same photo twice in a row. A blank name/category leaves an
    // unnamed card that only ever appears under "All".
    if (hasDupes(p.sizes)) console.warn(`[catalog] Product ${p.id} ("${p.name}") has duplicate sizes — the size picker will show repeats.`);
    if (hasDupes(p.images)) console.warn(`[catalog] Product ${p.id} ("${p.name}") has duplicate images — the gallery will repeat a photo.`);
    if (!p.name || !String(p.name).trim()) console.warn(`[catalog] Product ${p.id} has no name — its card and page will be blank.`);
    if (!p.category || !String(p.category).trim()) console.warn(`[catalog] Product ${p.id} ("${p.name}") has no category — it will only show under "All".`);
    // A typo'd category ("tshirt") is not blank, so it slipped past the
    // check above and the product quietly vanished from its shelf.
    else if (!knownCats.includes(p.category)) console.warn(`[catalog] Product ${p.id} ("${p.name}") has unknown category "${p.category}" — it will only show under "All".`);
    // Blank entries render as an empty size button / a request for
    // ".jpg"; a fractional or missing id breaks the ?id= product link.
    if (hasBlank(p.sizes)) console.warn(`[catalog] Product ${p.id} ("${p.name}") has a blank size — the size picker will show an empty button.`);
    if (hasBlank(p.images)) console.warn(`[catalog] Product ${p.id} ("${p.name}") has a blank image name — that gallery view will be a placeholder.`);
    if (!Number.isInteger(p.id) || p.id <= 0) console.warn(`[catalog] Product "${p.name}" has a non-integer id (${p.id}) — its product link and cart identity will break.`);
    // Two products with one name are indistinguishable in the cart and in
    // the WhatsApp order (same line, different size/price); a blank desc
    // leaves an empty paragraph under the price on the product page.
    const nameKey = String(p.name || "").trim().toLowerCase();
    if (nameKey && seenNames.has(nameKey)) console.warn(`[catalog] Duplicate product name "${p.name}" — cart and WhatsApp order lines will be indistinguishable.`);
    if (nameKey) seenNames.add(nameKey);
    if (!p.desc || !String(p.desc).trim()) console.warn(`[catalog] Product ${p.id} ("${p.name}") has no description — its product page will show a blank paragraph.`);
    // The card badge trims the tag for display, but the ?tag= shelf match
    // is exact — a padded tag (" New Drop ") shows on the card yet its
    // shelf link matches nothing and the param gets dropped.
    if (typeof p.tag === "string" && p.tag !== p.tag.trim()) console.warn(`[catalog] Product ${p.id} ("${p.name}") has a padded tag "${p.tag}" — the ?tag= shelf link will not match it.`);
    // A padded size renders a padded button and goes into the WhatsApp
    // order as-is ("Size  M "); image names are trimmed by main.js, sizes
    // are matched exactly against the cart, so they are not.
    if (Array.isArray(p.sizes) && p.sizes.some((v) => typeof v === "string" && v !== v.trim())) console.warn(`[catalog] Product ${p.id} ("${p.name}") has a padded size — remove the stray spaces.`);
    // Image entries are bare names: main.js appends .jpg itself, so an
    // entry already ending in .jpg requests "1-front.jpg.jpg".
    if (Array.isArray(p.images) && p.images.some((v) => typeof v === "string" && /\.(jpe?g|png|webp)$/i.test(v.trim()))) console.warn(`[catalog] Product ${p.id} ("${p.name}") has an image name with a file extension — entries are bare names, .jpg is appended for you.`);
    // Infinity passes a plain "> 0" price check (a hand-typed 1e999), then
    // the discount maths prints 100% off; same for an infinite MRP.
    if (!Number.isFinite(Number(p.price))) console.warn(`[catalog] Product ${p.id} ("${p.name}") has a non-finite price (${p.price}).`);
    if (p.mrp && !Number.isFinite(Number(p.mrp))) console.warn(`[catalog] Product ${p.id} ("${p.name}") has a non-finite MRP (${p.mrp}).`);
  });
})();
