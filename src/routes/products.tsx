import { createFileRoute, redirect } from "@tanstack/react-router";
import { PRODUCTS_OFF, STORE_ON, productsOffHref } from "@/lib/productsOff";
import { StorePicker } from "../components/store/StorePicker";
import { SITE_URL, STORE_MARK } from "../lib/store";

/** SAVOR SUNRISE store (STORE_ON, lib/store.ts): while the seltzers are off,
 *  /products is the store's Products page. */
const STORE_PAGE = PRODUCTS_OFF && STORE_ON;
import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { FreeSampleSection } from "../components/FreeSampleSection";
import { DealBanner } from "../components/DealBanner";
import { FederalLine } from "../components/FederalLine";
import { activeSale, canBuyTier } from "../lib/sale";
import { cardCanSrc } from "@/lib/liveFourPacks";
import {
  render5mgLockup,
  render10mgLockup,
  render30mgLockup,
  render60mgLockup,
  renderCBGLockup,
  renderCBNLockup,
  renderTHCVLockup,
  renderWordmark,
  getBasePx,
} from "../lib/sunrise-components";
import { getShopifyMapping } from "@/lib/shopifyProductMap";
import { useShopifyProduct } from "@/hooks/useShopifyProduct";
import "./products.css";

export const Route = createFileRoute("/products")({
  // Products off (lib/productsOff.ts): the page sends visitors home, unless
  // the SAVOR SUNRISE store is on (then it is the store's Products page).
  beforeLoad: ({ location }) => {
    if (PRODUCTS_OFF && !STORE_ON) throw redirect({ href: productsOffHref(location.searchStr), statusCode: 302 });
  },
  component: STORE_PAGE ? StoreProductsPage : ProductsPage,
  head: () => STORE_PAGE ? ({
    meta: [
      { title: `Products · ${STORE_MARK.name}` },
      { name: "description", content: "Savor Sunrise: Energy, Tea and Kava drinks, plus tees and hoodies." },
      { property: "og:title", content: `Products · ${STORE_MARK.name}` },
      { property: "og:url", content: `${SITE_URL}/products` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/products` }],
  }) : ({
    meta: [
      { title: "Products · SUNRISE" },
      {
        name: "description",
        // HIDDEN FOR ACTIVE POTENCY CLEANUP 2026-05-08 — original copy preserved for revival
        // content:
        //   "Twenty-four hemp-infused seltzer flavors across four potency tiers: 5mg, 10mg, 30mg, and 60mg THC. Simple ingredients, pure cane sugar, federally-legal Delta-9.",
        content:
          "Hemp-infused seltzer in two potency tiers: 10mg and 60mg THC. Simple ingredients, pure cane sugar, federally-legal Delta-9.",
      },
    ],
    links: [
      { rel: "canonical", href: "https://www.savorsunrise.com/products" },
    ],
  }),
});

function StoreProductsPage() {
  return (
    <div className="nl-pick sr-store">
      <SiteHeader activeNav="products" />
      <main>
        <StorePicker />
      </main>
      <SiteFooter />
    </div>
  );
}

// ── ACTIVE POTENCY CLEANUP FLAG ───────────────────────────────────────
// 2026-05-08: When false, hides non-live SKUs (5mg tier, 30mg tier,
// 60mg Wild Cherry Peach, and 10mg cannabinoid variants) from the user-
// facing site for active potency cleanup. Reverse: change
// false → true and uncomment the related code blocks marked with the
// matching "HIDDEN FOR ACTIVE POTENCY CLEANUP" tag throughout this file.
// See docs/active-potency-cleanup-2026-05-08.md for full revival path.
const SHOW_NON_LIVE_PRODUCTS = false;

// ── "ENJOY EVERY SIP AND POUR." INTRO FLAG ────────────────────────────
// 2026-11-18 (founder): hidden for now, it takes too much room under the
// sale block. Temporary — set back to true to show section 02 again. While
// hidden, the headline stays in the page as a screen-reader-only <h1> so the
// page keeps its one H1 (SEO, accessibility); nothing shows on screen.
const SHOW_PRODUCTS_INTRO = false;

// Live SKU slugs — used to filter flavor grid so hidden cannabinoid
// variants and Wild Cherry Peach do not render when the flag is off.
const LIVE_SLUGS = new Set<string>([
  "10mg-strawberry",
  "10mg-watermelon",
  "10mg-lemonade",
  "30mg-peach-mango",
  "30mg-cherry-limeade",
  "30mg-orange-lemonade",
  "30mg-kiwi-watermelon-cbg",
  "30mg-blueberry-pomegranate-cbn",
  "30mg-strawberry-watermelon-thcv",
  "60mg-wild-cherry-peach",
  "60mg-blueberry-lemonade",
  "60mg-passionfruit-mango",
  "60mg-blood-orange-cbg",
  "60mg-blackberry-cbn",
  "60mg-strawberry-kiwi-thcv",
]);

// ── TYPES ────────────────────────────────────────────────────────────────
type TierKey = "5" | "10" | "30" | "60";
type Cannabinoid = "CBG" | "CBN" | "THCV";

// ── SLUG HELPER ──────────────────────────────────────────────────────────
function toSlug(tier: TierKey, flavor: { name: string; cannabinoid?: Cannabinoid }): string {
  const flavorPart = flavor.name.toLowerCase().replace(/\s+/g, "-");
  const variantSuffix = flavor.cannabinoid ? `-${flavor.cannabinoid.toLowerCase()}` : "";
  return `${tier}mg-${flavorPart}${variantSuffix}`;
}

type Flavor = {
  name: string;
  descriptor: string;
  flavorColor: string;
  cannabinoid?: Cannabinoid;
};

type TierData = {
  color: string;
  name: string;
  short: string;
  descriptors: string;
  copy: string;
  flavors: Flavor[];
};

// ── CANONICAL DATA ───────────────────────────────────────────────────────
// Source: PAG v5 + Color Codes xlsx. Positions 1-3 = base, 4-6 = +CBG/+CBN/+THCV.
const TIERS: Record<TierKey, TierData> = {
  "5": {
    color: "#DC7F27",
    name: "Subtle Lift",
    short: "Subtle Lift",
    descriptors: "Light · Bright · Casual",
    copy: "First times, mid-week refreshments, or social sessions. Crisp, casual, easy to like.",
    flavors: [
      { name: "Blackberry",          descriptor: "Dark + Smooth",   flavorColor: "#2E1E3D" },
      { name: "Blood Orange",        descriptor: "Tart + Punchy",   flavorColor: "#DC7F27" },
      { name: "Passionfruit Mango",  descriptor: "Bright + Breezy", flavorColor: "#60203A" },
      { name: "Blueberry Lemonade",  descriptor: "Rich + Tangy",    flavorColor: "#21285A", cannabinoid: "CBG" },
      { name: "Black Cherry",        descriptor: "Deep + Sweet",    flavorColor: "#36121D", cannabinoid: "CBN" },
      { name: "Strawberry Peach",    descriptor: "Sweet + Mellow",  flavorColor: "#DD756B", cannabinoid: "THCV" },
    ],
  },
  "10": {
    color: "#CC1F39",
    name: "Perfect Buzz",
    short: "Perfect Buzz",
    descriptors: "Smooth · Balanced · Social",
    copy: "Casual sips, afternoon resets, or social gatherings. The go-to tier - a steady, social lift.",
    flavors: [
      { name: "Strawberry",          descriptor: "Fresh + Fruity",  flavorColor: "#CC1F39" },
      { name: "Watermelon",          descriptor: "Sweet + Juicy",   flavorColor: "#0A6034" },
      { name: "Lemonade",            descriptor: "Crisp + Tangy",   flavorColor: "#E0AD2C" },
      { name: "Tangerine",           descriptor: "Bright + Zesty",  flavorColor: "#F89A1F", cannabinoid: "CBG" },
      { name: "Blackberry Lemonade", descriptor: "Tart + Bold",     flavorColor: "#2E1E3D", cannabinoid: "CBN" },
      { name: "Blueberry Acai",      descriptor: "Rich + Vibrant",  flavorColor: "#21285A", cannabinoid: "THCV" },
    ],
  },
  "30": {
    color: "#0A6034",
    name: "Deeper Dive",
    short: "Deeper Dive",
    descriptors: "Rich · Vibrant · Spirited",
    copy: "Extended sessions, creative inspirations, or evening unwinds. For when the mood calls for something richer.",
    flavors: [
      { name: "Peach Mango",           descriptor: "Lush + Tropical",   flavorColor: "#E89B5B" },
      { name: "Cherry Limeade",        descriptor: "Tart + Refreshing", flavorColor: "#67092A" },
      { name: "Orange Lemonade",       descriptor: "Bright + Tart",     flavorColor: "#FAA819" },
      { name: "Kiwi Watermelon",       descriptor: "Crisp + Cool",      flavorColor: "#A4BC47", cannabinoid: "CBG" },
      { name: "Blueberry Pomegranate", descriptor: "Tart + Vibrant",    flavorColor: "#21285A", cannabinoid: "CBN" },
      { name: "Strawberry Watermelon", descriptor: "Sweet + Fresh",     flavorColor: "#0A6034", cannabinoid: "THCV" },
    ],
  },
  "60": {
    color: "#2E1E3D",
    name: "Elevated Experience",
    short: "Elevated Experience",
    descriptors: "Bold · Potent · Immersive",
    copy: "Late nights, deep decompressions, or weekend relaxation. The full expression - patience and respect required.",
    flavors: [
      { name: "Passionfruit Mango",  descriptor: "Bright + Breezy", flavorColor: "#60203A" },
      { name: "Wild Cherry Peach",   descriptor: "Lush + Juicy",    flavorColor: "#861625" },
      { name: "Blueberry Lemonade",  descriptor: "Rich + Tangy",    flavorColor: "#21285A" },
      { name: "Blood Orange",        descriptor: "Tart + Punchy",   flavorColor: "#DC7F27", cannabinoid: "CBG" },
      { name: "Blackberry",          descriptor: "Dark + Smooth",   flavorColor: "#2E1E3D", cannabinoid: "CBN" },
      { name: "Strawberry Kiwi",     descriptor: "Sweet + Tangy",   flavorColor: "#CC1F39", cannabinoid: "THCV" },
    ],
  },
};

// Unified lockup size across all four tiers.
const LOCKUP_SIZE = 2.2;

// The live tiers, in stack/scroll order — single source of truth for both the
// switcher bar and the stacked panels so the two can never disagree. 5mg drops
// out while SHOW_NON_LIVE_PRODUCTS is off.
// 2026-11-12: bestseller first — 60mg leads, then 30mg, then 10mg (founder).
const TIER_ORDER: TierKey[] = ["60", "30", "10", "5"];
const DEFAULT_TIER: TierKey = "60";
const LIVE_TIERS: TierKey[] = TIER_ORDER
  .filter((k) => SHOW_NON_LIVE_PRODUCTS || k !== "5");
const panelDomId = (tier: TierKey) => `tier-${tier}mg`;
function liveFlavors(tier: TierKey): Flavor[] {
  return TIERS[tier].flavors.filter(
    (f) => SHOW_NON_LIVE_PRODUCTS || LIVE_SLUGS.has(toSlug(tier, f)),
  );
}

// Two-word effect phrases shown on flavor-card pills for +CBG / +CBN / +THCV
// variants. Canonical per Brand memory ("+CBG = FOCUS + UPLIFT" etc.). Mirrors
// the eyebrow text on the matching S03 effect cards.
const CANNABINOID_EFFECT: Record<Cannabinoid, string> = {
  CBG:  "Focus + Uplift",
  CBN:  "Relax + Unwind",
  THCV: "Elevate + Engage",
};

// ── EFFECTS DATA (4-card Find Your SUNRISE grid) ─────────────────────────
// Content is the finalized DTC Card 02 (front), verbatim. Positions:
// 1 = CORE (classic THC), 2-4 = +CBG / +CBN / +THCV. `cann` null = core.
// `icon` points at public/images/effects/<x>.svg — each icon's disc fill is
// its panel color and its motif is cream, so they sit flush on the tier bg.
type EffectCardData = {
  bg: string;
  icon: string;
  cann: Cannabinoid | null;
  bestFor: string;
  body: string;
  foot: string;
};
const EFFECTS: EffectCardData[] = [
  {
    bg: "#1A1A1A",
    icon: "/images/effects/thc.svg",
    cann: null,
    bestFor: "Anytime",
    body: "Full and familiar, this is the starting point for every SUNRISE experience.",
    foot: "Pure + Classic",
  },
  {
    bg: "#DC7F27",
    icon: "/images/effects/cbg.svg",
    cann: "CBG",
    bestFor: "Daytime",
    body: "Gently elevates the mood and experience for a subtle, clear-headed lift.",
    foot: "Focus + Uplift",
  },
  {
    bg: "#2E1E3D",
    icon: "/images/effects/cbn.svg",
    cann: "CBN",
    bestFor: "Nighttime",
    body: "Gently relaxes and mellows the mind for a calming overall experience.",
    foot: "Relax + Unwind",
  },
  {
    bg: "#CC1F39",
    icon: "/images/effects/thcv.svg",
    cann: "THCV",
    bestFor: "Focus & Clarity",
    body: "Leans forward with a slightly sharper lift to enhance focus and motivation.",
    foot: "Elevate + Engage",
  },
];

// Card-local symbol composer for the effect cards. Mirrors DTC Card 02's
// "THC + <minor>" lockup: a small rotated, faded "THC" (the card's .thc-vert,
// 0.55 opacity) set left of the big cream mark. The big mark IS the locked
// renderCBGLockup / renderCBNLockup / renderTHCVLockup verbatim. The small THC
// is styled here at the usage site rather than added to sunrise-components.ts.
// `base` is the px size of the big mark (matches .p-effect-symbol scale).
function renderEffectSymbol(cann: Cannabinoid | null, base: number, color: string): string {
  const thcWord = (sz: number) =>
    `<span style="display:inline-block; text-align:left; line-height:1">` +
    `<span style="font-family:Montserrat, sans-serif; font-size:${sz}px; font-weight:900; letter-spacing:${sz * -0.105}px; color:${color}">THC</span>` +
    `</span>`;
  if (!cann) return thcWord(base);
  const t = base * 0.545; // vertical THC = 24/44 of the big mark, per the card
  const w = base * 0.41;
  const h = base * 0.91;
  const vert =
    `<span style="display:inline-block; position:relative; width:${w}px; height:${h}px; flex-shrink:0">` +
    `<span style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%) rotate(-90deg); opacity:0.55; white-space:nowrap; line-height:1">` +
    `<span style="font-family:Montserrat, sans-serif; font-size:${t}px; font-weight:900; letter-spacing:${t * -0.105}px; color:${color}">THC</span>` +
    `</span></span>`;
  const big =
    cann === "CBG" ? renderCBGLockup(base, color) :
    cann === "CBN" ? renderCBNLockup(base, color) :
    renderTHCVLockup(base, color);
  return vert + big;
}

// ── FAQ DATA ─────────────────────────────────────────────────────────────
// SKU-moment questions for shoppers actively choosing. Curated subset of
// the canonical /faq master — six questions covering the full shopper
// decision arc: selection → first-time confidence → variant understanding
// → onset expectation → dietary screen → post-purchase practicality. Copy
// locked to v6 of canonical FAQ. Footer link directs to /faq for the full
// set.
const FAQS: Array<{ q: string; a: string }> = [
  {
    q: "How do I pick the right potency?",
    a: "Depends on you and the moment. 5MG is light and social, 10MG more present, 30MG fuller and longer, 60MG a real evening for high-tolerance consumers. When in doubt, start lower.",
  },
  {
    q: "I've never tried a hemp seltzer. Where should I start?",
    a: "Start lower than you think and work your way up. Begin with half a serving, wait the full window for the lift to arrive, and decide from there. A first session is for finding where your line is - not testing it.",
  },
  {
    q: "What are CBG, CBN, and THCV?",
    a: "Minor cannabinoids - the supporting cast alongside Delta-9 THC. CBG tracks toward focus and uplift, CBN toward relaxation and unwinding, THCV toward clarity and engagement. Every variant in the lineup blends 30mg of one of these alongside the stated Delta-9 dose, shifting the character of the experience without changing the THC level.",
  },
  {
    q: "How long until I feel it?",
    a: "Usually 30 to 40 minutes. Faster than a gummy or chocolate, slower than an inhaled product. Wait the full hour before drinking more so the onset has time to settle in.",
  },
  {
    q: "Is SUNRISE gluten-free, vegan, and free of major allergens?",
    a: "Yes - all three. Every can is gluten-free, vegan, and free of the eight major allergens (milk, eggs, fish, shellfish, tree nuts, peanuts, wheat, and soy).",
  },
  {
    q: "How should I store the cans?",
    a: "Cool, dry, out of direct sunlight. Refrigeration isn't required but recommended for the best taste. Every can has a best-by date printed on it - drink before that date for freshness and full potency.",
  },
];

// ── COMPONENT ────────────────────────────────────────────────────────────
function ProductsPage() {
  const [activeTier, setActiveTier] = useState<TierKey>(DEFAULT_TIER);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  // Effect cards: which cards have their below-"Best for" detail expanded.
  // Independent per-card (a Set of indices) — it's a comparison grid, so more
  // than one can be open at once. Only visible on mobile (see products.css).
  const [openEffects, setOpenEffects] = useState<Set<number>>(() => new Set());
  const toggleEffect = (i: number) =>
    setOpenEffects((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  // Per-tier accordion state for the stacked mobile panels — each panel's head
  // detail collapses independently (was one boolean for the single panel).
  const [openPanels, setOpenPanels] = useState<Set<TierKey>>(() => new Set());
  const togglePanel = (k: TierKey) =>
    setOpenPanels((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });

  // One lockup slot per stacked panel + the panel elements themselves (for
  // jump-scroll and the scroll-spy), keyed by tier (was: single-panel refs).
  const panelLockupRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const panelRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const switch5Ref = useRef<HTMLDivElement>(null);
  const switch10Ref = useRef<HTMLDivElement>(null);
  const switch30Ref = useRef<HTMLDivElement>(null);
  const switch60Ref = useRef<HTMLDivElement>(null);
  const switchRefs: Record<TierKey, RefObject<HTMLDivElement | null>> = {
    "5": switch5Ref,
    "10": switch10Ref,
    "30": switch30Ref,
    "60": switch60Ref,
  };

  // Effect-card symbol refs (one per card). The symbol container itself is
  // the mount point; renderEffectSymbol() paints THC / THC+<minor> into it.
  // Array indexed 0-3 to match EFFECTS positions. null when not yet attached.
  const effectRefs = useRef<(HTMLDivElement | null)[]>([]);

  // SUNRISE wordmark in the S04 headline ("Find your SUNRISE"), painted
  // client-side at the headline's cap height via renderWordmark().
  const wordmarkRef = useRef<HTMLSpanElement>(null);

  // Flavor-corner lockup refs — keyed `${tier}-${index}` so a card can be
  // identified once all live tiers are stacked on the page at once.
  const cornerRefs = useRef<Record<string, HTMLSpanElement | null>>({});

  // Switcher behavior: panel-swap on desktop, jump-nav on mobile. Desktop only
  // sets the active tier (CSS shows the active panel, hides the rest); mobile
  // shows every panel, so we also smooth-scroll to the tapped one.
  const goToTier = (tierKey: TierKey) => {
    setActiveTier(tierKey);
    if (typeof window !== "undefined" && window.innerWidth <= 768) {
      panelRefs.current[tierKey]?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Read ?tier= URL param on mount so Home tier cards (and any other
  // /products?tier=X deep-links) land on the correct panel. Invalid values
  // are silently ignored and the default 60mg panel remains active.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const t = params.get("tier");
    if (t === "5" || t === "10" || t === "30" || t === "60") {
      // HIDDEN FOR ACTIVE POTENCY CLEANUP 2026-05-08 — ignore deep-links to non-live tiers
      if (!SHOW_NON_LIVE_PRODUCTS && t === "5") return;
      goToTier(t);
    }
  }, []);

  // Paint brand-mark slots: panel lockup, four switcher-button lockups,
  // and the 12oz stat block in What's Inside. Runs on mount, on font load,
  // on resize, and when activeTier changes.
  useEffect(() => {
    const paint = () => {
      const base = getBasePx();

      // ── Panel lockups — one per stacked live tier, cream on the tier fill ──
      LIVE_TIERS.forEach((tierKey) => {
        const ref = panelLockupRefs.current[tierKey];
        if (!ref) return;
        const size = base * LOCKUP_SIZE;
        ref.innerHTML =
          // render5mgLockup wired for when SHOW_NON_LIVE_PRODUCTS flips on
          tierKey === "10" ? render10mgLockup(size, "#FEFBE0") :
          tierKey === "30" ? render30mgLockup(size, "#FEFBE0") :
          tierKey === "60" ? render60mgLockup(size, "#FEFBE0") : "";
      });

      // ── Switcher button lockups — cream on active tier bg, tier-color on inactive cream bg ──
      // 5mg is included so the COMING SOON switch cell paints its lockup; it is
      // never active (deep-links to tier 5 are ignored), so it paints tier-color.
      (["5", "10", "30", "60"] as TierKey[])
        .forEach((tier) => {
        const ref = switchRefs[tier].current;
        if (!ref) return;
        const isActive = tier === activeTier;
        const color = isActive ? "#FEFBE0" : TIERS[tier].color;
        const size = base * 1.2;
        let html = "";
        if (tier === "5")  html = render5mgLockup(size, color);
        if (tier === "10") html = render10mgLockup(size, color);
        if (tier === "30") html = render30mgLockup(size, color);
        if (tier === "60") html = render60mgLockup(size, color);
        ref.innerHTML = html;
      });

      // ── S04 headline wordmark — "Find your SUNRISE", gradient on cream ──
      // Sized to the headline cap height (base * 1.0) so it sits level with
      // "FIND YOUR", per DTC Card 02.
      if (wordmarkRef.current) {
        // Sized to the p-effects-headline it sits beside — Tier 2 (base*1.5
        // desktop / base*1.25 mobile) — so "SUNRISE" matches "Find your".
        const wmSize = window.innerWidth <= 768 ? base * 1.25 : base * 1.5;
        wordmarkRef.current.innerHTML = renderWordmark(wmSize, "gradient");
      }

      // ── Effect-card symbols — THC (core) / THC + <minor> — cream on tier bg ──
      // Sized to .p-effect-symbol (calc(--base * 1.05)).
      // At <=520px the effect grid is 2x2 (products.css), so cells are narrow;
      // shrink the mark ~18% so the widest lockup (THC+THCV) clears the cell.
      // Still the locked renderEffectSymbol, just a smaller size arg.
      const effSize = window.innerWidth <= 520 ? base * 1.0 : base * 1.05;
      EFFECTS.forEach((e, i) => {
        const ref = effectRefs.current[i];
        if (!ref) return;
        ref.innerHTML = renderEffectSymbol(e.cann, effSize, "#FEFBE0");
      });

      // ── Flavor-corner +CBG / +CBN / +THCV lockups — every card, every tier ──
      // Keyed `${tier}-${index}` so all stacked tiers paint, not just one. Sized
      // at base * 0.91 to match the PD page's related-card lockup.
      LIVE_TIERS.forEach((tierKey) => {
        liveFlavors(tierKey).forEach((f, i) => {
          const ref = cornerRefs.current[`${tierKey}-${i}`];
          if (!ref || !f.cannabinoid) return;
          const size = base * 0.91;
          ref.innerHTML =
            f.cannabinoid === "CBG" ? renderCBGLockup(size, "#FEFBE0") :
            f.cannabinoid === "CBN" ? renderCBNLockup(size, "#FEFBE0") :
            f.cannabinoid === "THCV" ? renderTHCVLockup(size, "#FEFBE0") : "";
        });
      });
    };
    paint();
    if (document.fonts) document.fonts.ready.then(paint);
    window.addEventListener("resize", paint);
    return () => window.removeEventListener("resize", paint);
  }, [activeTier]);

  // SCROLL-SPY (mobile only): the switcher is jump-nav, so keep its highlight
  // synced to whichever stacked panel is in view. Guarded to mobile — on desktop
  // the switcher swaps panels and only the active one is in the flow.
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const els = LIVE_TIERS
      .map((t) => panelRefs.current[t])
      .filter((el): el is HTMLDivElement => Boolean(el));
    if (!els.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (window.innerWidth > 768) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        const t = visible?.target.getAttribute("data-tier") as TierKey | null;
        if (t) setActiveTier(t);
      },
      { rootMargin: "-20% 0px -40% 0px", threshold: [0.15, 0.5, 0.85] },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Sale block (same decision as the top bar: rendered on server and client).
  const saleNow = activeSale();

  return (
    <>
      <SiteHeader activeNav="products" />
      <DealBanner />

      <main>
        {/* ── 01 · PAGE HERO ────────────────────────────────────────────── */}
        <section className="p-pagehero">
          <p className="p-pagehero-title" aria-label="Products">
            {"Products".split("").map((ch, i) => (
              <span key={i} aria-hidden="true">{ch === " " ? "\u00A0" : ch}</span>
            ))}
          </p>
        </section>

        {/* Dec 7 2026 (founder, "match home page"): the Cyber Week block, the
            order countdown section and the 30% OFF block are replaced by the
            same federal line as home. */}
        <FederalLine className="is-products" />

        {/* ── 02 · HERO (hidden while SHOW_PRODUCTS_INTRO is false) ────────── */}
        {!SHOW_PRODUCTS_INTRO && <h1 className="sr-only">Enjoy every sip and pour.</h1>}
        {SHOW_PRODUCTS_INTRO && (
        <section className="p-hero">
          <div className="container">
            <div className="p-hero-inner">
              <h1 className="p-hero-headline">
                Enjoy every<br />
                <span className="accent">sip and pour.</span>
              </h1>
              <p className="p-hero-body">
                Try one and try them all. Savor the SUNRISE with each and every one - all made with natural flavors.
              </p>
            </div>
          </div>
        </section>
        )}

        {/* ── 03 · TIER SWITCHER + PANEL ──────────────────────────────── */}
        <section id="lineup" className={"p-switcher" + (saleNow && !SHOW_PRODUCTS_INTRO ? " is-under-sale" : "")}>
          <div className="container">
            <div className="p-switcher-bar">
              {/* Bestseller first: 60mg → 30mg → 10mg, then 5mg COMING SOON last. */}
              {TIER_ORDER
                // 5mg shows as the coming-soon cell below while the flag is off;
                // the filter keeps it out of the live-button map until the flag flips.
                .filter((k) => SHOW_NON_LIVE_PRODUCTS || k !== "5")
                .map((k) => (
                <button
                  key={k}
                  type="button"
                  className={"p-switch" + (activeTier === k ? " active" : "")}
                  onClick={() => goToTier(k)}
                  style={activeTier === k ? { background: TIERS[k].color } : undefined}
                  aria-pressed={activeTier === k}
                >
                  <div className="p-switch-lockup" ref={switchRefs[k]} />
                  <div
                    className="p-switch-name"
                    style={activeTier !== k ? { color: TIERS[k].color } : undefined}
                  >
                    {TIERS[k].short.split(" ").map((word, wi) => (
                      <span key={wi}>{word}</span>
                    ))}
                  </div>
                </button>
              ))}
              {/* 5mg — COMING SOON. Inert (div, not a button; does not switch the
                  panel), greyed via .p-switch-soon to match the home tiers
                  treatment. When the live-products flag flips on, this hides and
                  the live 5mg button above takes over. */}
              {!SHOW_NON_LIVE_PRODUCTS && (
                <div className="p-switch p-switch-soon" aria-label="5mg tier - coming soon">
                  <div className="p-switch-lockup" ref={switchRefs["5"]} />
                  <div className="p-switch-name"><span>Coming</span><span>Soon</span></div>
                </div>
              )}
            </div>

            <div className="p-panel-stack">
              {LIVE_TIERS.map((tierKey) => {
                const td = TIERS[tierKey];
                const isOpen = openPanels.has(tierKey);
                return (
                  <div
                    key={tierKey}
                    id={panelDomId(tierKey)}
                    data-tier={tierKey}
                    ref={(el) => { panelRefs.current[tierKey] = el; }}
                    className={`p-panel p-panel--collapsible${activeTier === tierKey ? " p-panel--active" : ""}${isOpen ? " p-panel--open" : ""}`}
                    style={{
                      background: td.color,
                      ["--p-tier-color" as string]: td.color,
                    } as React.CSSProperties}
                  >
                    <div className="p-panel-head">
                      <div className="p-panel-lockup" ref={(el) => { panelLockupRefs.current[tierKey] = el; }} />
                      <button
                        type="button"
                        className="p-panel-toggle"
                        aria-expanded={isOpen}
                        aria-label={isOpen ? "Hide tier details" : "Show tier details"}
                        onClick={() => togglePanel(tierKey)}
                      >{isOpen ? "−" : "+"}</button>
                      <div className="p-panel-head-text">
                        <div className="p-panel-eyebrow">{td.descriptors}</div>
                        <h3 className="p-panel-tier-name">{td.name}</h3>
                        <p className="p-panel-copy">{td.copy}</p>
                      </div>
                    </div>

                    <div className="p-flavor-grid">
                      {liveFlavors(tierKey).map((f, i) => (
                        <a
                          key={i}
                          href={`/products/${toSlug(tierKey, f)}`}
                          className="p-flavor-card"
                          aria-label={`${f.name} - ${td.name}${f.cannabinoid ? ` with ${f.cannabinoid}` : ""}`}
                          style={{ ["--flavor-color" as string]: f.flavorColor } as React.CSSProperties}
                        >
                          <FlavorCan slug={toSlug(tierKey, f)} flavorName={f.name} />
                          <div className="p-flavor-meta">
                            <div className="p-flavor-name">{f.name}</div>
                            <div className="p-flavor-descriptor">{f.descriptor}</div>
                            {f.cannabinoid && (
                              <div className="p-flavor-pill">
                                {CANNABINOID_EFFECT[f.cannabinoid]}
                              </div>
                            )}
                          </div>
                          <div className="p-flavor-cta">
                            <span className="p-flavor-cta-label p-flavor-cta-label--full">Buy Now</span>
                            <span className="p-flavor-cta-label p-flavor-cta-label--short">Shop</span>
                            <span className="p-flavor-cta-arrow">→</span>
                          </div>
                          {f.cannabinoid && (
                            <span
                              className="p-flavor-corner"
                              ref={(el) => { cornerRefs.current[`${tierKey}-${i}`] = el; }}
                              aria-label={`+${f.cannabinoid}`}
                            />
                          )}
                        </a>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── 04 · FIND YOUR SUNRISE (4 cards: THC + CBG/CBN/THCV) ─────── */}
        <section className="p-effects">
          <div className="container">
            <h2 className="p-effects-headline">
              <span>Find your</span>
              <span
                className="p-effects-wordmark"
                ref={wordmarkRef}
                aria-label="SUNRISE"
              />
            </h2>
            <p className="p-effects-subhead">
              Every tier offers four paths - a classic THC core, or three enhanced with minor cannabinoids for a more specific experience.
            </p>
            <div className="p-effects-grid p-effects-grid--collapsible">
              {EFFECTS.map((e, i) => (
                <div
                  key={i}
                  className={`p-effect-card${openEffects.has(i) ? " is-open" : ""}`}
                  style={{ background: e.bg }}
                >
                  <img className="p-effect-icon" src={e.icon} alt="" aria-hidden="true" />
                  <div
                    className="p-effect-symbol"
                    ref={(el) => { effectRefs.current[i] = el; }}
                    aria-label={e.cann ? `THC + ${e.cann}` : "THC"}
                  />
                  <div className="p-effect-bestfor">Best for<br />{e.bestFor}</div>
                  {/* Toggle: shown only on mobile (products.css). The "+" rotates
                      45deg into an "x" when open. Collapse wrapper below dissolves
                      (display:contents) on desktop so layout is unchanged there. */}
                  <button
                    type="button"
                    className="p-effect-toggle"
                    aria-expanded={openEffects.has(i)}
                    aria-controls={`p-effect-collapse-${i}`}
                    aria-label={`${openEffects.has(i) ? "Hide" : "Show"} details for the ${e.bestFor} option`}
                    onClick={() => toggleEffect(i)}
                  >
                    <span className="p-effect-toggle-glyph" aria-hidden="true">+</span>
                  </button>
                  <div className="p-effect-collapse" id={`p-effect-collapse-${i}`}>
                    <div className="p-effect-collapse-inner">
                      <div className="p-effect-body">{e.body}</div>
                      <div className="p-effect-spacer" />
                      <div className="p-effect-foot">{e.foot}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── 04b · FREE SAMPLES ────────────────────────────────────────── */}
        {/* Reusable WEBFREECAN section (components/FreeSampleSection.tsx). */}
        <FreeSampleSection />

        {/* ── 05 · WHAT'S INSIDE ────────────────────────────────────────── */}
        <section className="p-inside">
          <div className="container">
            <div className="p-inside-head">
              <h2 className="p-inside-headline">
                <span>Simple</span>
                <span className="accent">Ingredients</span>
              </h2>
              <p className="p-inside-lead">
                Every SUNRISE seltzer starts with simple ingredients, pure cane sugar, and hemp extract
                emulsified in small batches - no harsh chemicals, nothing you can't pronounce.
              </p>
            </div>

            <div className="p-inside-pillars">
              <div className="p-inside-pillar">
                <div className="p-inside-pillar-title">Flavor</div>
                <p className="p-inside-pillar-body">
                  Fruit-forward flavors and pure cane sugar. A crisp, mid-calorie profile
                  that tastes as good as it looks - no artificial sweeteners, no shortcuts.
                </p>
              </div>
              <div className="p-inside-pillar">
                <div className="p-inside-pillar-title">Consistency</div>
                <p className="p-inside-pillar-body">
                  Expertly emulsified hemp extracts deliver a reliable experience every
                  single time. Sip to sip, can to can, batch to batch.
                </p>
              </div>
              <div className="p-inside-pillar">
                <div className="p-inside-pillar-title">Transparency</div>
                <p className="p-inside-pillar-body">
                  Certified production facilities and third-party full-panel testing
                  ensure every can is perfectly dosed and fully compliant.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── 06 · TRANSPARENCY ─────────────────────────────────────────── */}
        <section className="p-transparency">
          <div className="container">
            <div className="p-transparency-inner">
              <div className="p-transparency-copy">
                <h2 className="p-transparency-headline">
                  Every batch, <span className="accent">full-panel tested</span>
                </h2>
                <p className="p-transparency-body">
                  Purified water, pure cane sugar, simple ingredients flavoring, emulsified
                  hemp extract, B12. Nothing to hide. See the full breakdown or
                  pull any flavor's COA - cannabinoid content, contaminant screen,
                  batch and date.
                </p>
              </div>
              <div className="p-transparency-ctas">
                <a href="/#whats-inside" className="btn btn-secondary">
                  Full Ingredient Breakdown
                </a>
                <a
                  href="https://marketing8710.wixstudio.com/beverage-manufacture/blank"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                >
                  Download COAs
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ── 07 · CTA BAND ─────────────────────────────────────────────── */}
        <section className="p-ptp">
          <div className="container">
            <div className="p-ptp-inner">
              <div className="p-ptp-copy">
                <h2 className="p-ptp-headline">
                  <span>Now you know</span>
                  <span>our products</span>
                </h2>
                <p className="p-ptp-body">
                  Get to know us, or find a can near you.
                </p>
              </div>
              <div className="p-ptp-ctas">
                <a href="/about" className="btn btn-on-color">More About SUNRISE</a>
                <a href="/find" className="btn btn-on-color-ghost">
                  Find Near You
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ── 08 · FAQ ──────────────────────────────────────────────────── */}
        <section className="p-faq">
          <div className="container">
            <h2 className="p-faq-headline">
              What are people <span className="accent">asking?</span>
            </h2>
            <div className="p-faq-list">
              {FAQS.map((item, i) => {
                const isOpen = openFaq === i;
                return (
                  <div key={i} className={"p-faq-item" + (isOpen ? " open" : "")}>
                    <button
                      type="button"
                      className="p-faq-q"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : i)}
                    >
                      <span className="p-faq-q-text">{item.q}</span>
                      <span className="p-faq-q-icon" aria-hidden="true">+</span>
                    </button>
                    <div className="p-faq-a">
                      <div className="p-faq-a-inner">{item.a}</div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="p-faq-more">
              <a href="/faq" className="p-faq-more-link">
                See the full FAQ <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

// ── FlavorCan ────────────────────────────────────────────────────────────
// Renders the small can thumbnail in each /products tier-panel card.
// For SKUs mapped in shopifyProductMap.ts, fetches the live Shopify image.
// For unmapped SKUs, falls back to the cream "Can Image" placeholder.
function FlavorCan({ slug, flavorName }: { slug: string; flavorName: string }) {
  const mapping = getShopifyMapping(slug);
  const { product } = useShopifyProduct(mapping?.handle);
  const image = product?.node.images.edges[0]?.node;

  // Dec 7 2026 (founder): 10mg Shopify products are Draft, so Shopify sends
  // no image; those cards use the site's own can image instead.
  if (!canBuyTier(parseInt(slug, 10))) {
    return (
      <div className="p-flavor-can has-image">
        <img
          src={cardCanSrc(slug)}
          alt={`SUNRISE ${flavorName} hemp-infused THC seltzer can`}
          loading="lazy"
        />
      </div>
    );
  }

  if (image?.url) {
    return (
      <div className="p-flavor-can has-image">
        <img
          src={image.url}
          alt={image.altText ?? `SUNRISE ${flavorName} hemp-infused THC seltzer can`}
          loading="lazy"
        />
      </div>
    );
  }
  return <div className="p-flavor-can" />;
}
