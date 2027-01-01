// ============================================
// KING COLLECTION — main.js
// Theme toggle + Cart + Rendering + Animations
// ============================================

// ⚠️ APNA WHATSAPP NUMBER YAHA DAALO (country code ke saath, bina + ke)
const WHATSAPP_NUMBER = "919814137851";

// localStorage.setItem throws when storage is blocked (private mode), which
// used to kill the click handler mid-flight: add-to-cart updated the in-
// memory cart but never re-rendered, so the tap looked dead. Swallow the
// failure instead — the page keeps working for the session, it just won't
// persist across reloads.
function safeSetItem(key, value) {
  try { localStorage.setItem(key, value); } catch (e) { /* storage blocked; session-only */ }
}

// history.replaceState throws on file:// in some browsers (opaque origin),
// and the README's no-server path is literally double-clicking the HTML
// file — an unguarded call in the shop filter handler killed the handler
// before renderGrid ran, so the filters looked dead. The URL tidy-up is
// cosmetic; never let it break the page.
function safeReplaceState(url) {
  try { history.replaceState(null, "", url); } catch (e) { /* file:// — URL stays as-is */ }
}

// Declared up here (not in the animations block below) because setMain in
// the product-page section runs before that block and needs it too.
// matchMedia is guarded (very old engines / embedded webviews may lack
// it, and an unguarded call here would kill the whole script), the
// addListener fallback covers Safari < 14, and the value stays live:
// turning reduced motion on mid-session stops the card cycler and the
// gallery zoom on their next use instead of needing a reload.
const motionMQ = typeof window.matchMedia === "function"
  ? window.matchMedia("(prefers-reduced-motion: reduce)")
  : null;
let reduceMotion = !!(motionMQ && motionMQ.matches);
if (motionMQ) {
  const onMotionChange = () => { reduceMotion = motionMQ.matches; };
  if (motionMQ.addEventListener) motionMQ.addEventListener("change", onMotionChange);
  else if (motionMQ.addListener) motionMQ.addListener(onMotionChange);
}

const fmt = (n) => {
  const v = Number(n);
  return "\u20b9" + (Number.isFinite(v) ? v : 0).toLocaleString("en-IN");
};
// Image names come from the hand-edited catalog: a space or # in a filename
// ("my tee #1") would truncate the URL at the fragment and 404. Encode each
// path segment (keeping any subdir slash) instead of interpolating raw.
const imgSrc = (name) =>
  "images/products/" + String(name).split("/").map(encodeURIComponent).join("/") + ".jpg";
// The usable image names for a product, trimmed: a hand-edited entry like
// " 1-front " passed the blank check, then encoded its spaces into the
// src (%201-front%20.jpg) and 404'd. Card, cart row and gallery all read
// the catalog through here so they can't drift apart on this.
const cleanImages = (p) =>
  Array.isArray(p.images)
    ? p.images.filter((n) => typeof n === "string" && n.trim()).map((n) => n.trim())
    : [];
// Product names/tags/sizes are owner-edited in products.js and interpolated
// into innerHTML + attributes below: a quote or < in a name (e.g. a tee
// called 'Men\'s "Vintage" Tee') would break the alt attribute or inject
// markup. Escape every catalog string that lands in HTML.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// A zero/missing MRP (or price >= MRP) used to print NaN% / negative discounts.
const offPct = (p) => {
  if (!p.mrp || p.mrp <= 0 || p.price >= p.mrp) return 0;
  return Math.round((1 - p.price / p.mrp) * 100);
};

/* ==================== THEME TOGGLE ==================== */
const rootEl = document.documentElement;

function updateThemeIcons() {
  const dark = rootEl.getAttribute("data-theme") === "dark";
  // Keep the mobile browser chrome in step with the page theme: the
  // theme-color meta is static HTML (dark), so without this the address
  // bar stays dark after switching to the light theme. Values match the
  // --bg variables in css/style.css.
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0a0a0a" : "#f6f6f4");
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    // The label names the theme the button will switch TO, so a screen
    // reader user knows what the tap does (the old static "Toggle
    // light/dark theme" said nothing about the current state).
    btn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    const icon = btn.querySelector(".t-icon");
    if (icon) icon.textContent = dark ? "\u2600\ufe0f" : "\ud83c\udf19";
  });
}

document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const next = rootEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
    rootEl.setAttribute("data-theme", next);
    safeSetItem("theme", next);
    updateThemeIcons();
  });
});
updateThemeIcons();

// The footer year is hardcoded in all three pages, so it would sit at the
// launch year forever. Rewrite it to the current year (the hardcoded
// value stays as the no-JS fallback, and Math.max keeps a wrong device
// clock from ever moving it backwards).
const footNote = document.querySelector(".foot-note span");
if (footNote) {
  footNote.textContent = footNote.textContent.replace(
    /©\s*\d{4}/,
    "© " + Math.max(2026, new Date().getFullYear())
  );
}

/* ==================== MOBILE MENU ==================== */
const burger = document.getElementById("burger");
const mobileMenu = document.getElementById("mobileMenu");
// Keep the burger's label in step with the menu: a screen reader would
// otherwise keep hearing "Open menu" while the menu is already open.
function setBurgerState(open) {
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
if (burger && mobileMenu) {
  burger.setAttribute("aria-controls", "mobileMenu");
  setBurgerState(false);
  burger.addEventListener("click", () => {
    const open = mobileMenu.classList.toggle("open");
    burger.classList.toggle("open", open);
    setBurgerState(open);
    document.body.style.overflow = open ? "hidden" : "";
  });
  mobileMenu.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      mobileMenu.classList.remove("open");
      burger.classList.remove("open");
      setBurgerState(false);
      document.body.style.overflow = "";
    })
  );
  // Resizing from mobile to desktop hides the menu via CSS, but the close
  // path above never runs — body overflow stays "hidden" and the page
  // can't scroll. Close it for real when the desktop breakpoint is crossed
  // (unless the cart drawer is open, which owns the scroll lock then).
  const desktopMQ = typeof window.matchMedia === "function"
    ? window.matchMedia("(min-width: 961px)")
    : null;
  const onDesktop = () => {
    if (!desktopMQ.matches) return;
    mobileMenu.classList.remove("open");
    burger.classList.remove("open");
    setBurgerState(false);
    if (!document.getElementById("cartDrawer")?.classList.contains("open")) {
      document.body.style.overflow = "";
    }
  };
  // Safari < 14 has addListener but no addEventListener on MediaQueryList;
  // calling the missing method would throw and kill the rest of main.js.
  if (desktopMQ?.addEventListener) desktopMQ.addEventListener("change", onDesktop);
  else if (desktopMQ?.addListener) desktopMQ.addListener(onDesktop);
}

/* ==================== CART DRAWER (injected) ==================== */
document.body.insertAdjacentHTML(
  "beforeend",
  `
  <div class="cart-overlay" id="cartOverlay"></div>
  <aside class="cart-drawer" id="cartDrawer" role="dialog" aria-modal="true" aria-labelledby="cartTitle">
    <div class="cart-head">
      <h3 id="cartTitle">Your Cart</h3>
      <button class="icon-btn" id="cartClose" aria-label="Close cart">✕</button>
    </div>
    <div class="cart-items" id="cartItems"></div>
    <div class="cart-foot">
      <div class="cart-total"><span>Total</span><span id="cartTotal">\u20b90</span></div>
      <button class="btn btn-wa" id="checkoutBtn">Checkout on WhatsApp</button>
    </div>
  </aside>
  <a class="wa-float" id="waFloat" href="#" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">💬</a>
  `
);

document.getElementById("waFloat").href =
  `https://wa.me/${WHATSAPP_NUMBER}?text=` + encodeURIComponent("Hi King Collection! I have a question 👋");

// The footer "Contact" link used to hardcode the same number, so a number
// change in WHATSAPP_NUMBER left it stale — derive it from the constant
// instead (the hardcoded href in the HTML stays as the no-JS fallback).
document.querySelectorAll("[data-wa-link]").forEach((a) => {
  a.href = `https://wa.me/${WHATSAPP_NUMBER}`;
});

const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");

// Announce cart-count changes to screen readers — set once here, not in
// renderCart, which re-runs on every cart change.
document.getElementById("cartCount")?.setAttribute("aria-live", "polite");

// Focus returns to whatever opened the cart (an Add to Cart button, the
// cart icon) — always sending it to the cart button made a keyboard user
// who added from a product page lose their place on close.
let cartOpener = null;
function openCart(open) {
  const wasOpen = cartDrawer.classList.contains("open");
  // Closing an already-closed cart (stale handler, double Escape) must not
  // steal focus back to the opener for a drawer that never opened.
  if (!open && !wasOpen) return;
  cartDrawer.classList.toggle("open", open);
  cartOverlay.classList.toggle("open", open);
  // The cart button sits in the nav above the fullscreen mobile menu, so
  // the cart can open (and close) while that menu is still open behind it
  // — closing the cart must not release the menu's scroll lock.
  document.body.style.overflow = open || mobileMenu?.classList.contains("open") ? "hidden" : "";
  // Keyboard users: move focus into the drawer when it opens (so Tab stays
  // in the cart) and back to the opener when it closes.
  if (open) {
    // Only the first open records the opener: Add to Cart re-opens an
    // already-open drawer with focus on the close button inside it, and
    // recording that would send focus into the hidden drawer on close.
    if (!wasOpen) cartOpener = document.activeElement;
    document.getElementById("cartClose").focus();
  } else if (cartOpener && cartOpener !== document.body && cartOpener.isConnected) {
    cartOpener.focus();
  } else {
    document.getElementById("cartBtn")?.focus();
  }
}
document.getElementById("cartBtn")?.addEventListener("click", () => openCart(true));
document.getElementById("cartClose").addEventListener("click", () => openCart(false));
cartOverlay.addEventListener("click", () => openCart(false));
document.addEventListener("keydown", (e) => {
  // Escape cancelling an IME composition (e.g. Hindi input in the
  // newsletter field) is not a "close" gesture — don't close the cart or
  // menu out from under the composition.
  if (e.key !== "Escape" || e.isComposing) return;
  if (cartDrawer.classList.contains("open")) openCart(false);
  else if (burger && mobileMenu && mobileMenu.classList.contains("open")) {
    mobileMenu.classList.remove("open");
    burger.classList.remove("open");
    setBurgerState(false);
    document.body.style.overflow = "";
    // Focus was on a menu link that just became visibility:hidden, so it
    // would drop to <body> — put it back on the burger that opened it.
    burger.focus();
  }
});

// Back/forward cache restore: the page comes back exactly as it was left,
// so navigating away with the cart (or the fullscreen menu) open and then
// hitting Back resurrects it open with the body scroll still locked —
// looking like the site froze. Start a restored page closed instead.
// Classes are removed directly rather than via openCart(false), which
// would also move focus to the cart button on a page the user just
// navigated back to.
window.addEventListener("pageshow", (e) => {
  if (!e.persisted) return;
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("open");
  if (burger && mobileMenu) {
    mobileMenu.classList.remove("open");
    burger.classList.remove("open");
    setBurgerState(false);
  }
  document.body.style.overflow = "";
});

// The drawer is modal (aria-modal="true"), so Tab must cycle inside it
// instead of wandering to the page behind — openCart's focus move alone
// only lands focus once, it doesn't keep it there.
cartDrawer.addEventListener("keydown", (e) => {
  if (e.key !== "Tab") return;
  // Visibility via getClientRects, not offsetParent: offsetParent is null
  // for fixed-position elements (and, in some browsers, their children),
  // and the drawer is position:fixed — that would empty this list and let
  // Tab escape the modal entirely.
  const items = [...cartDrawer.querySelectorAll('button, a[href], input, [tabindex]:not([tabindex="-1"])')]
    .filter((el) => !el.disabled && el.getClientRects().length > 0);
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
});

/* ==================== CART LOGIC ==================== */
// Nothing capped quantity: a hand-edited stored qty (or a stuck finger on
// +) could put thousands of one size in the cart, and that number went
// straight into the badge, the total and the WhatsApp order. 99 of one
// size is already far past any real order for this shop.
const MAX_QTY = 99;
let cart = [];
try {
  const stored = JSON.parse(localStorage.getItem("kingcollection_cart") || "[]");
  // A corrupted or foreign value (object, string, number) would break
  // cart.find/reduce below, so only accept an array and drop the rest.
  // Entries are also sanitised: a hand-edited qty like "2" used to string-
  // concat on +1 ("21") and poison the total, so coerce + validate each.
  // The floor check matters too: qty 0.5 passes a plain "> 0" test, then
  // floors to a zero-quantity row that still renders and checks out as x0.
  cart = Array.isArray(stored)
    ? stored
        .filter((c) => c && typeof c === "object" && Number.isFinite(+c.id) && typeof c.size === "string" && Number.isFinite(+c.qty) && Math.floor(+c.qty) >= 1)
        .map((c) => ({ id: +c.id, size: c.size, qty: Math.floor(+c.qty) }))
    : [];
  // A product removed from the catalog since the cart was saved would
  // otherwise render a blank row (renderCart maps it to ""), inflate the
  // badge count, and — if every entry is stale — make checkout silently do
  // nothing (no order lines). The size needs the same check: it is printed
  // into the cart row's HTML and sent in the WhatsApp order, so a stored
  // size the product doesn't come in (hand-edited, or sizes changed since)
  // would inject markup into the drawer and order a size that can't be
  // fulfilled. Duplicate rows for one id+size (also only possible from a
  // hand-edited cart) merge into one row, matching what addToCart builds.
  // Persist the cleaned cart so dropped entries don't come back next load.
  const cleaned = [];
  for (const c of cart) {
    const p = PRODUCTS.find((x) => x.id === c.id);
    if (!p || !p.sizes.includes(c.size)) continue;
    const existing = cleaned.find((x) => x.id === c.id && x.size === c.size);
    if (existing) existing.qty = Math.min(MAX_QTY, existing.qty + c.qty);
    else cleaned.push({ ...c, qty: Math.min(MAX_QTY, c.qty) });
  }
  if (JSON.stringify(cleaned) !== JSON.stringify(cart)) {
    cart = cleaned;
    safeSetItem("kingcollection_cart", JSON.stringify(cart));
  }
} catch (e) { cart = []; }

function saveCart() {
  safeSetItem("kingcollection_cart", JSON.stringify(cart));
  renderCart();
}

function addToCart(id, size) {
  // Validate against the catalog before touching the cart: an unknown id
  // or a size the product doesn't come in would render as a blank row now
  // and only get cleaned up on the next page load.
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p || !p.sizes.includes(size)) return;
  const found = cart.find((c) => c.id === id && c.size === size);
  if (found) found.qty = Math.min(MAX_QTY, found.qty + 1);
  else cart.push({ id, size, qty: 1 });
  saveCart();
  openCart(true);
}

function renderCart() {
  const wrap = document.getElementById("cartItems");
  const countEl = document.getElementById("cartCount");
  const totalEl = document.getElementById("cartTotal");
  const checkoutBtn = document.getElementById("checkoutBtn");
  // Rebuilding the list below destroys the focused control on every
  // quantity tap / remove, dropping keyboard focus to <body> — remember
  // which control had focus so it can be put back on its replacement.
  const focusedControl = wrap.contains(document.activeElement) ? document.activeElement : null;
  const focusKey = !focusedControl
    ? null
    : focusedControl.dataset.qty !== undefined
      ? `qty:${focusedControl.dataset.i}:${focusedControl.dataset.qty}`
      : focusedControl.dataset.remove !== undefined
        ? `remove:${focusedControl.dataset.remove}`
        : null;
  // The row is gone (last item removed, or quantity tapped to zero) — land
  // on the close button instead of dropping focus to <body>.
  const restoreCartFocus = () => {
    if (!focusKey) return;
    const [kind, idx, dir] = focusKey.split(":");
    const el =
      kind === "qty"
        ? wrap.querySelector(`[data-qty="${dir}"][data-i="${idx}"]`)
        : wrap.querySelector(`[data-remove="${idx}"]`);
    (el || document.getElementById("cartClose"))?.focus();
  };
  // An enabled checkout button on an empty cart is a dead end: the click
  // handler just returns, so a keyboard/screen-reader user gets no signal
  // that nothing will happen. Disable it until something is in the cart.
  if (checkoutBtn) checkoutBtn.disabled = !cart.length;
  const count = cart.reduce((s, c) => s + c.qty, 0);
  // The button's aria-label overrides its contents, so the badge count
  // inside it is never announced — put the count in the label itself.
  const cartBtn = document.getElementById("cartBtn");
  if (cartBtn) {
    cartBtn.setAttribute("aria-label", count ? `Open cart, ${count} item${count === 1 ? "" : "s"}` : "Open cart");
  }
  if (countEl) {
    countEl.textContent = count;
    // A "0" badge is noise — hide it until something is actually in the cart.
    countEl.style.display = count ? "" : "none";
  }

  if (!cart.length) {
    wrap.innerHTML = `<p class="cart-empty">Cart khali hai 👀<br>Kuch heat add karo!</p>`;
    totalEl.textContent = fmt(0);
    restoreCartFocus();
    return;
  }

  let total = 0;
  wrap.innerHTML = cart
    .map((c, i) => {
      const p = PRODUCTS.find((x) => x.id === c.id);
      if (!p) return "";
      total += p.price * c.qty;
      // A catalog entry with no usable image used to request
      // "undefined.jpg" here; show the labelled placeholder instead.
      const firstImage = cleanImages(p)[0] || null;
      return `
      <div class="cart-item">
        <div class="ci-img ph-wrap${firstImage ? "" : " ph"}" data-label="${esc(p.name)}">
          ${firstImage ? `<img src="${imgSrc(firstImage)}" alt="${esc(p.name)}" onerror="imgFail(this)">` : ""}
        </div>
        <div>
          <h4>${esc(p.name)}</h4>
          <p class="ci-meta">Size: ${esc(c.size)} · ${fmt(p.price)}</p>
          <div class="qty-row">
            <button class="qty-btn" data-qty="-1" data-i="${i}" aria-label="Decrease quantity of ${esc(p.name)}">−</button>
            <span>${c.qty}</span>
            <button class="qty-btn" data-qty="1" data-i="${i}" aria-label="Increase quantity of ${esc(p.name)}">+</button>
          </div>
        </div>
        <button class="ci-remove" data-remove="${i}">Remove</button>
      </div>`;
    })
    .join("");
  totalEl.textContent = fmt(total);

  wrap.querySelectorAll("[data-qty]").forEach((b) =>
    b.addEventListener("click", () => {
      const i = +b.dataset.i;
      const item = cart[i];
      if (!item) return; // Stale button after the row was already removed.
      item.qty = Math.min(MAX_QTY, item.qty + +b.dataset.qty);
      if (item.qty <= 0) cart.splice(i, 1);
      saveCart();
    })
  );
  wrap.querySelectorAll("[data-remove]").forEach((b) =>
    b.addEventListener("click", () => {
      cart.splice(+b.dataset.remove, 1);
      saveCart();
    })
  );
  restoreCartFocus();
}

document.getElementById("checkoutBtn").addEventListener("click", () => {
  if (!cart.length) return;
  let total = 0;
  const lines = cart
    .map((c) => {
      const p = PRODUCTS.find((x) => x.id === c.id);
      if (!p) return null; // Product removed since it was added; skip it, don't crash checkout.
      total += p.price * c.qty;
      return `• ${p.name} (${c.size}) x${c.qty} — ${fmt(p.price * c.qty)}`;
    })
    .filter(Boolean);
  if (!lines.length) return;
  const msg = `Hi King Collection! Mera order:\n\n${lines.join("\n")}\n\nTotal: ${fmt(total)}`;
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  // A popup blocker can make window.open return null (new tab blocked) —
  // fall back to a same-tab navigation so the order still goes through.
  // Sever window.opener on the new tab (reverse-tabnabbing hardening, the
  // same protection rel="noopener" gives the static WhatsApp links).
  // Done via the returned handle rather than the "noopener" feature
  // string, which makes window.open return null even on success and
  // would break the popup-blocked detection above.
  const win = window.open(url, "_blank");
  if (win) win.opener = null;
  else window.location.href = url;
});

renderCart();

// Another tab of the shop shares the same localStorage: toggling the
// theme or editing the cart there left this tab showing the old theme
// and a stale cart (whose next save would silently overwrite the other
// tab's changes). The storage event only fires in the *other* tabs, so
// this never echoes our own writes back at us.
window.addEventListener("storage", (e) => {
  if (e.key === "theme" || e.key === null) {
    // A cleared key (or a full clear()) means no saved choice — boot.js
    // defaults that to dark, so match it. Anything else hand-edited is
    // ignored rather than set as a theme with no CSS rules.
    if (e.key === null || e.newValue === null) {
      rootEl.setAttribute("data-theme", "dark");
      updateThemeIcons();
    } else if (e.newValue === "light" || e.newValue === "dark") {
      rootEl.setAttribute("data-theme", e.newValue);
      updateThemeIcons();
    }
  }
  if (e.key === "kingcollection_cart" || e.key === null) {
    // Same cleaning as the initial load: only real products in sizes they
    // come in, duplicates merged, quantity capped. A corrupt value from
    // the other tab empties the cart instead of crashing this one.
    let next = [];
    try {
      const stored = JSON.parse(e.newValue || "[]");
      if (Array.isArray(stored)) {
        for (const c of stored) {
          if (!c || typeof c !== "object") continue;
          const p = PRODUCTS.find((x) => x.id === +c.id);
          if (!p || !p.sizes.includes(c.size) || !Number.isFinite(+c.qty) || Math.floor(+c.qty) < 1) continue;
          const existing = next.find((x) => x.id === p.id && x.size === c.size);
          if (existing) existing.qty = Math.min(MAX_QTY, existing.qty + Math.floor(+c.qty));
          else next.push({ id: p.id, size: c.size, qty: Math.min(MAX_QTY, Math.floor(+c.qty)) });
        }
      }
    } catch (err) { next = []; }
    cart = next;
    renderCart();
  }
});

/* ==================== PRODUCT CARD ==================== */
function productCard(p) {
  // No MRP (or price >= MRP) means no discount: a struck-through ₹0 / "0% off"
  // badge would be wrong, so render the MRP and badge only when a real
  // discount exists.
  const hasDiscount = p.mrp > p.price;
  // A product with no tag (or a blank one) still got the gold badge pill,
  // just empty — render it only when there is text to put in it.
  const tag = typeof p.tag === "string" ? p.tag.trim() : "";
  // Same empty-images guard as the cart row: no usable filename means a
  // labelled placeholder, not a request for "undefined.jpg".
  const images = cleanImages(p);
  const firstImage = images[0] || null;
  return `
  <a class="card" href="product.html?id=${p.id}" data-images="${esc(JSON.stringify(images))}">
    <div class="card-img ph-wrap${firstImage ? "" : " ph"}" data-label="${firstImage ? esc(firstImage) + ".jpg" : esc(p.name)}">
      ${firstImage ? `<img src="${imgSrc(firstImage)}" alt="${esc(p.name)}" loading="lazy" onerror="imgFail(this)">` : ""}
      ${tag ? `<span class="tag">${esc(tag)}</span>` : ""}
    </div>
    <div class="card-info">
      <h4>${esc(p.name)}</h4>
      <div class="price-row">
        <span class="price">${fmt(p.price)}</span>
        ${hasDiscount ? `<s class="mrp">${fmt(p.mrp)}</s>` : ""}
        ${hasDiscount ? `<span class="off">${offPct(p)}% off</span>` : ""}
      </div>
    </div>
  </a>`;
}

/* Hover par product ki 4 images auto-cycle hoti hai (1 image / second) */
function attachCardCycler(scope) {
  scope.querySelectorAll(".card[data-images]").forEach((card) => {
    const img = card.querySelector(".card-img img");
    const wrap = card.querySelector(".card-img");
    if (!img || !wrap) return;
    // JSON, not comma-joined: a comma in an image filename would split
    // into two bogus names and the cycler would request files that don't
    // exist. (Fallback split keeps any hand-written card working.)
    let names;
    try { names = JSON.parse(card.dataset.images); } catch (e) { names = card.dataset.images.split(","); }
    if (!Array.isArray(names)) return;
    names = names.filter((n) => typeof n === "string" && n);
    if (names.length < 2) return;
    let i = 0;
    let timer = null;
    const show = (n) => {
      i = n;
      // The card can be removed mid-hover (e.g. a shop re-render replaces
      // the grid while the mouse is still over it): mouseleave never fires
      // then, so stop the interval here instead of updating a detached img
      // forever.
      if (!img.isConnected) { clearInterval(timer); timer = null; return; }
      img.style.display = "";
      wrap.classList.remove("ph");
      wrap.dataset.label = names[i] + ".jpg";
      img.src = imgSrc(names[i]);
    };
    // Hover and keyboard focus are tracked separately: a card focused
    // with Tab should cycle just like a hovered one (keyboard users never
    // saw the other angles), and leaving with the mouse while the card
    // still has focus (or vice versa) must not stop the cycle early.
    let hovering = false;
    let focused = false;
    const start = () => {
      // The hero/gallery/scroll-reveal animations all honour reduced
      // motion; the cycler swapping the photo every second is the same
      // kind of motion, so it stays off (and skips the preloads).
      if (reduceMotion || timer) return;
      // Baaki images preload, taki swap smooth ho — once per card, not on
      // every hover.
      if (!card.dataset.preloaded) {
        names.forEach((nm) => { const pre = new Image(); pre.src = imgSrc(nm); });
        card.dataset.preloaded = "1";
      }
      timer = setInterval(() => {
        // Reduced motion can be switched on mid-hover: start() only checks
        // it when the cycle begins, so without this the photos kept
        // swapping every second for a user who just asked for stillness.
        // Stop and settle back on the first image.
        if (reduceMotion) { clearInterval(timer); timer = null; show(0); return; }
        show((i + 1) % names.length);
      }, 1000);
    };
    const stopIfIdle = () => {
      if (hovering || focused) return;
      clearInterval(timer);
      timer = null;
      show(0);
    };
    card.addEventListener("mouseenter", () => { hovering = true; start(); });
    card.addEventListener("mouseleave", () => { hovering = false; stopIfIdle(); });
    card.addEventListener("focusin", () => { focused = true; start(); });
    card.addEventListener("focusout", () => { focused = false; stopIfIdle(); });
  });
}

/* ==================== HOME: FEATURED ROW ==================== */
const featuredRow = document.getElementById("featuredRow");
if (featuredRow) {
  featuredRow.innerHTML = PRODUCTS.map(productCard).join("");
  attachCardCycler(featuredRow);
}

/* ==================== SHOP PAGE ==================== */
const shopGrid = document.getElementById("shopGrid");
if (shopGrid) {
  const params = new URLSearchParams(location.search);
  let active = params.get("cat") || "all";
  // ?tag=New%20Drop (from the "New Drop" nav link) filters by product tag.
  let tag = params.get("tag") || "";
  const countEl = document.querySelector(".page-sub");
  // Button labels ("T-Shirts", "Hoodies" ...) for the tab title — looked up
  // from the buttons so a label rename in shop.html flows through here.
  const labelFor = (f) => {
    const btn = [...document.querySelectorAll(".filter-btn")].find((b) => b.dataset.filter === f);
    return btn ? btn.textContent.trim() : f;
  };
  const renderGrid = (filter) => {
    let list = filter === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.category === filter);
    if (tag) list = PRODUCTS.filter((p) => p.tag === tag);
    // "No products yet" was wrong here: the catalog is not empty, the
    // filter (e.g. a bogus ?tag=) just matches nothing.
    shopGrid.innerHTML = list.map(productCard).join("") || `<p class="cart-empty">No products match this filter.</p>`;
    // The old hardcoded "8 pieces" went stale the moment a product was added.
    if (countEl) countEl.textContent = `${list.length} piece${list.length === 1 ? "" : "s"}${tag ? " · " + tag : ""}. Zero fillers. All heat.`;
    // The tab title names the shelf being viewed instead of the generic
    // "Shop" on every filtered view (?cat=hoodies, ?tag=New Drop).
    document.title = tag
      ? `${tag} — KING COLLECTION`
      : filter === "all"
        ? "Shop — KING COLLECTION"
        : `${labelFor(filter)} — KING COLLECTION`;
    attachCardCycler(shopGrid);
  };

  const btns = document.querySelectorAll(".filter-btn");
  const validCats = [...btns].map((b) => b.dataset.filter);
  // A bogus ?cat= / ?tag= used to stay in the URL while the grid silently
  // showed "All" / "No products match this filter" — drop the params that
  // match nothing so the URL describes the shelf actually on screen.
  let paramsChanged = false;
  if (!validCats.includes(active)) {
    active = "all";
    paramsChanged = true;
  }
  if (tag && !PRODUCTS.some((p) => p.tag === tag)) {
    tag = "";
    paramsChanged = true;
  }
  if (paramsChanged) {
    const q = new URLSearchParams();
    if (active !== "all") q.set("cat", active);
    if (tag) q.set("tag", tag);
    const qs = q.toString();
    safeReplaceState(location.pathname + (qs ? `?${qs}` : ""));
  }

  btns.forEach((b) => {
    const isActive = !tag && b.dataset.filter === active;
    b.classList.toggle("active", isActive);
    b.setAttribute("aria-pressed", String(isActive));
    b.addEventListener("click", () => {
      tag = ""; // A category pick replaces the tag filter; the URL follows.
      safeReplaceState(b.dataset.filter === "all" ? location.pathname : `${location.pathname}?cat=${b.dataset.filter}`);
      btns.forEach((x) => {
        x.classList.remove("active");
        x.setAttribute("aria-pressed", "false");
      });
      b.classList.add("active");
      b.setAttribute("aria-pressed", "true");
      // A ?tag= shelf had moved aria-current onto the tag's nav link;
      // picking a category makes "Shop" the current section again — move
      // it back, or a screen reader keeps announcing "New Drop" while
      // viewing a category shelf.
      document.querySelectorAll(".nav-links a[aria-current], .mobile-menu a[aria-current]").forEach((a) => a.removeAttribute("aria-current"));
      document.querySelectorAll('.nav-links a[href="shop.html"], .mobile-menu a[href="shop.html"]').forEach((a) => a.setAttribute("aria-current", "page"));
      renderGrid(b.dataset.filter);
    });
  });
  // A ?tag= link opened a tagged shelf (e.g. "New Drop"), so that nav item
  // is the current section — not "Shop", which shop.html marks current
  // statically. Only re-mark when the tag actually has a nav entry; a
  // bogus ?tag= leaves the static marker alone.
  if (tag) {
    const tagLinks = [...document.querySelectorAll(".nav-links a, .mobile-menu a")].filter((a) =>
      (a.getAttribute("href") || "").includes(`tag=${encodeURIComponent(tag)}`)
    );
    if (tagLinks.length) {
      document.querySelectorAll(".nav-links a[aria-current], .mobile-menu a[aria-current]").forEach((a) => a.removeAttribute("aria-current"));
      tagLinks.forEach((a) => a.setAttribute("aria-current", "page"));
    }
  }
  renderGrid(active);
}

/* ==================== PRODUCT PAGE ==================== */
const productPage = document.getElementById("productPage");
if (productPage) {
  const rawId = new URLSearchParams(location.search).get("id");
  const found = PRODUCTS.find((x) => x.id === +(rawId || 1));
  const p = found || PRODUCTS[0];
  // A bogus ?id= (999, abc) silently showed the first product while the
  // URL still named the bogus id — sharing that link sent the next person
  // to a different product than the sender saw named. Rewrite it to the
  // product actually on screen, like the shop page does for ?cat=/?tag=.
  if (rawId !== null && !found) {
    safeReplaceState(`${location.pathname}?id=${p.id}`);
  }
  const sizeOptions = Array.isArray(p.sizes) ? p.sizes.filter((s) => typeof s === "string" && s.trim()) : [];
  let selectedSize = sizeOptions[1] || sizeOptions[0];

  document.title = `${p.name} — KING COLLECTION`;
  document.getElementById("crumbName").textContent = p.name;
  document.getElementById("pName").textContent = p.name;
  document.getElementById("pPrice").textContent = fmt(p.price);
  // Same no-discount rule as productCard: hide the MRP strike-through and
  // the "% off" badge instead of showing a struck-through ₹0 / "0% off".
  const hasDiscount = p.mrp > p.price;
  const pMrpEl = document.getElementById("pMrp");
  pMrpEl.textContent = fmt(p.mrp);
  pMrpEl.style.display = hasDiscount ? "" : "none";
  const pOffEl = document.getElementById("pOff");
  pOffEl.textContent = offPct(p) + "% off";
  pOffEl.style.display = hasDiscount ? "" : "none";
  document.getElementById("pDesc").textContent = p.desc;
  // Per-product fit text; the old hardcoded "Oversized fit" was wrong for
  // footwear and bottoms (e.g. sneakers have no "oversized fit").
  document.getElementById("pFit").textContent = p.fit || "Oversized fit. Model is wearing size M.";
  document.getElementById("sPrice").textContent = fmt(p.price);
  // Same no-discount rule as the main price row: without it the sticky bar
  // showed a struck-through ₹0 / wrong MRP on full-price products.
  const sMrpEl = document.getElementById("sMrp");
  sMrpEl.textContent = fmt(p.mrp);
  sMrpEl.style.display = hasDiscount ? "" : "none";

  // Gallery
  const mainImg = document.getElementById("mainImg");
  const mainWrap = document.getElementById("galleryMain");
  const thumbs = document.getElementById("thumbs");

  // "View image 1" says nothing about which angle it is — name the view
  // (front / back / model-front / model-back) so a screen reader user can
  // pick the angle they want instead of tapping through all four. Defined
  // before setMain, which uses it for the main image's alt text.
  const viewLabel = (name) => name.split("-").slice(1).join(" ") || "product";

  function setMain(name) {
    mainWrap.classList.remove("ph");
    mainWrap.dataset.label = name + ".jpg";
    mainImg.style.display = "";
    mainImg.src = imgSrc(name);
    // Name the angle on screen, not just the product: after switching to
    // the back view a screen reader otherwise still hears the front view.
    mainImg.alt = `${p.name} — ${viewLabel(name)} view`;
    mainImg.onerror = () => imgFail(mainImg);
    // The hero animation already respects reduced motion; the gallery swap
    // should too — a zoom/fade on every thumbnail tap is the same problem.
    if (!reduceMotion && window.gsap) gsap.fromTo(mainImg, { opacity: 0.4, scale: 1.03 }, { opacity: 1, scale: 1, duration: 0.4 });
  }

  // Drop blank/non-string entries before building the gallery: an empty
  // list used to call setMain(undefined) and request "undefined.jpg",
  // leaving the static product-1 photo on screen for a different product.
  const galleryImages = cleanImages(p);
  thumbs.innerHTML = galleryImages
    .map(
      (name, i) => `
    <button class="thumb ph-wrap${i === 0 ? " active" : ""}" data-name="${esc(name)}" data-label="${esc(name)}" aria-label="View ${esc(viewLabel(name))} image" aria-current="${i === 0 ? "true" : "false"}">
      <img src="${imgSrc(name)}" alt="" loading="lazy" onerror="imgFail(this)">
    </button>`
    )
    .join("");

  thumbs.querySelectorAll(".thumb").forEach((t) =>
    t.addEventListener("click", () => {
      thumbs.querySelectorAll(".thumb").forEach((x) => {
        x.classList.remove("active");
        x.setAttribute("aria-current", "false");
      });
      t.classList.add("active");
      t.setAttribute("aria-current", "true");
      setMain(t.dataset.name);
    })
  );
  if (galleryImages.length) {
    setMain(galleryImages[0]); // Also sets the alt text (product + view), replacing the generic "Product image".
  } else {
    mainImg.style.display = "none";
    mainImg.alt = p.name;
    mainWrap.dataset.label = p.name;
    mainWrap.classList.add("ph");
  }

  // Sizes
  const sizesEl = document.getElementById("sizes");
  // A screen reader otherwise hears a row of bare buttons with no clue
  // they are one "pick a size" choice — group them and mark the pressed one.
  sizesEl.setAttribute("role", "group");
  sizesEl.setAttribute("aria-label", "Select size");
  sizesEl.innerHTML = sizeOptions
    .map((s) => `<button class="size-btn${s === selectedSize ? " active" : ""}" data-size="${esc(s)}" aria-pressed="${s === selectedSize}">${esc(s)}</button>`)
    .join("");
  const waBtn = document.getElementById("waBtn");
  const updateWaBtn = () =>
    (waBtn.href =
      `https://wa.me/${WHATSAPP_NUMBER}?text=` +
      encodeURIComponent(`Hi King Collection! I want to order: ${p.name}${selectedSize ? ` (Size ${selectedSize})` : ""} — ${fmt(p.price)}`));
  sizesEl.querySelectorAll(".size-btn").forEach((b) =>
    b.addEventListener("click", () => {
      sizesEl.querySelectorAll(".size-btn").forEach((x) => {
        x.classList.remove("active");
        x.setAttribute("aria-pressed", "false");
      });
      b.classList.add("active");
      b.setAttribute("aria-pressed", "true");
      selectedSize = b.dataset.size;
      updateWaBtn(); // Otherwise the WhatsApp message keeps the size selected on page load.
    })
  );

  // Actions — with no sizes to pick, Add to Cart can only ever be
  // rejected by addToCart, so disable both buttons instead of leaving
  // a tap that silently does nothing (WhatsApp ordering still works).
  const addBtn = document.getElementById("addBtn");
  const stickyAdd = document.getElementById("stickyAdd");
  if (!sizeOptions.length) { addBtn.disabled = true; stickyAdd.disabled = true; }
  addBtn.addEventListener("click", () => addToCart(p.id, selectedSize));
  stickyAdd.addEventListener("click", () => addToCart(p.id, selectedSize));
  updateWaBtn();

  // Related products: same category first (a tee page used to suggest
  // sneakers and cargos before other tees), then fill with the rest.
  const sameCat = PRODUCTS.filter((x) => x.id !== p.id && x.category === p.category);
  const others = PRODUCTS.filter((x) => x.id !== p.id && x.category !== p.category);
  const related = [...sameCat, ...others].slice(0, 6);
  const relatedRow = document.getElementById("relatedRow");
  relatedRow.innerHTML = related.map(productCard).join("");
  attachCardCycler(relatedRow);
}

/* ==================== NEWSLETTER (footer, home page only) ==================== */
const newsForm = document.getElementById("newsForm");
if (newsForm) {
  // Inline confirmation instead of a blocking alert(): the old inline
  // onsubmit showed an alert and gave no on-page feedback.
  newsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    newsForm.innerHTML = `<p class="news-ok" role="status" tabindex="-1">You're in! 🎉 New drops, straight to your inbox.</p>`;
    // The submit button just disappeared with the form, so keyboard focus
    // would drop to <body> — move it onto the confirmation instead.
    newsForm.querySelector(".news-ok").focus();
  });
}

/* ==================== SCROLL REVEAL ==================== */
// The [data-reveal] attributes on section heads, category tiles and
// feature cards sat unused — no JS or CSS ever read them, so nothing ever
// animated. Reveal each one once as it scrolls into view. Reduced-motion
// users never get the .reveal class (content stays visible as-is), and
// browsers without IntersectionObserver see everything immediately.
if (!reduceMotion && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll("[data-reveal]").forEach((el) => {
    el.classList.add("reveal");
    revealObserver.observe(el);
  });
}

/* ==================== ANIMATIONS (sirf hero entrance — scroll simple/native hai) ==================== */

if (!reduceMotion && window.gsap && document.querySelector(".hero-title")) {
  gsap.from(".hero-title span", { yPercent: 110, opacity: 0, duration: 1, stagger: 0.12, ease: "power4.out" });
  gsap.from(".hero-sub, .hero-cta", { y: 28, opacity: 0, duration: 0.8, delay: 0.45, stagger: 0.14, ease: "power3.out" });
  gsap.from(".hero-img", { x: 60, opacity: 0, duration: 1.1, delay: 0.3, ease: "power3.out" });
}
