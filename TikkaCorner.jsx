import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  Menu as MenuIcon,
  X,
  Flame,
  Star,
  MapPin,
  Clock,
  Phone,
  Mail,
  Facebook,
  ChevronRight,
  ChevronLeft,
  Quote,
  ArrowUp,
  Calendar,
  Users,
  CheckCircle2,
  Leaf,
  Navigation,
  ShoppingBag,
  Plus,
  Minus,
  Send,
  ExternalLink,
  PartyPopper,
  BookOpen,
} from "lucide-react";

/**
 * TIKKA CORNER — "Scrumptious BBQ"
 * Single-file premium restaurant landing page.
 * Stack: React + Tailwind CSS + lucide-react icons (no external animation
 * libraries — every transition below is hand-rolled with CSS keyframes +
 * IntersectionObserver so the file stays fully self-contained).
 *
 * Section map:
 *  0. GLOBAL STYLES  — keyframes & utility classes (reveal, ken-burns, etc.)
 *  1. NAVBAR         — sticky glass nav, scroll-spy active link, drawer
 *  2. HERO           — ken-burns bg, ember particles, staggered entrance
 *  3. ABOUT          — brand story, animated stat counters
 *  4. GALLERY        — masonry-style photo wall with hover reveal
 *  5. MENU           — category tabs with crossfade, 3D tilt cards
 *  6. TESTIMONIALS   — autoplay carousel with manual controls
 *  7. FOOTER         — contact, hours, socials
 *  8. BOOKING MODAL  — reservation form (UI-only), toast confirmation
 *  9. ORDER MODAL    — real DoorDash / Uber Eats deep links
 * 10. FAQ            — accordion of common customer questions
 * 11. CATERING BANNER— events/catering CTA strip
 * 12. MOBILE ACTION BAR — sticky call/directions/order/book shortcuts
 * 13. BACK TO TOP    — floating action button
 *
 * Imagery note: photography and menu scans below are sourced from
 * tikkacorner.com.au's current WordPress uploads. The live site emits these
 * over HTTP, so this single-file component follows the same source paths.
 */

// ---------------------------------------------------------------------------
// DATA
// ---------------------------------------------------------------------------

const OFFICIAL_SITE = "http://www.tikkacorner.com.au";
const upload = (path) => `${OFFICIAL_SITE}/wp-content/uploads/${path}`;

const OFFICIAL_IMAGES = {
  logoSmall: upload("2016/12/logo-small.jpg"),
  logoMark: upload("2016/12/tikka-corner-logo.jpg"),
  chickenTikka: upload("2016/12/chicken-tikka.jpg"),
  chickenReshmi: upload("2016/12/chicken-reshmi-kabab.jpg"),
  chickenTangri: upload("2016/12/tangri-small.jpg"),
  mixedPlatter: upload("2016/12/mix.jpg"),
  lambKarahi: upload("2016/12/lamb-karahi.jpg"),
  lambCloseup: upload("2016/12/lamb.jpg"),
  chickenKarahi: upload("2016/12/karahi.jpg"),
  rice: upload("2016/12/rice.jpg"),
  naan: upload("2016/07/Naan1.jpg"),
  catering: upload("2017/06/Cater.jpg"),
  chickenCloseup: upload("2017/06/Chicken.jpg"),
  seekhPrep: upload("2017/06/Kabab.jpg"),
  seekhGrill: upload("2017/06/Kabab1.jpg"),
  exteriorDay: upload("2017/06/TC.jpg"),
  exteriorNight: upload("2017/06/TikkaCorner_01.jpg"),
  storefrontNight: upload("2017/06/TC-at-night.jpg"),
  restaurantTeam: upload("2017/06/Team.jpg"),
  bbqCoals: upload("2017/06/BBQ.jpg"),
};

const MENU_SCAN_IMAGES = [
  { title: "Chicken Menu", src: upload("2016/07/Text-Menu-05.jpg") },
  { title: "Lamb & Seafood", src: upload("2016/07/Text-Menu-06.jpg") },
  { title: "Lahori Platters", src: upload("2016/07/Text-Menu-07.jpg") },
  { title: "Mashawi Platters", src: upload("2016/07/Text-Menu-08.jpg") },
  { title: "Karahi Menu", src: upload("2016/07/Text-Menu-09.jpg") },
  { title: "Rice Menu", src: upload("2016/07/Text-Menu-10.jpg") },
  { title: "Drinks & Bread", src: upload("2016/07/Text-Menu-11.jpg") },
  { title: "Extra Skewers", src: upload("2016/07/Text-Menu-12.jpg") },
];

const CONCEPT_IMAGES = {
  reference: "/images/concept/tikka-corner-reference.png",
  brandMark: "/images/concept/brand-mark.png",
  heroSkewers: "/images/concept/hero-skewers-main.png",
  tikkaBites: "/images/concept/tikka-bites-photo.png",
  menuChickenTikka: "/images/concept/menu-chicken-tikka.png",
  menuChickenTangri: "/images/concept/menu-chicken-tangri.png",
  menuLambSeekh: "/images/concept/menu-lamb-seekh.png",
};

const NAV_LINKS = [
  { label: "About", href: "#about", id: "about" },
  { label: "Menu", href: "#menu", id: "menu" },
  { label: "Gallery", href: "#gallery", id: "gallery" },
  { label: "Reviews", href: "#reviews", id: "reviews" },
  { label: "FAQ", href: "#faq", id: "faq" },
  { label: "Contact", href: "#contact", id: "contact" },
];

// Real, verified business details — used for live status, click-to-call,
// click-to-directions and the order-online deep links.
const RESTAURANT = {
  address: "1/14–20 Station St E, Harris Park NSW 2150",
  mapQuery: "Tikka Corner, 14-20 Station St E, Harris Park NSW 2150",
  phoneDisplay: "(02) 9633 2828",
  phoneHref: "tel:+61296332828",
  email: "hello@tikkacorner.com.au",
  doordash: "https://www.doordash.com/store/tikka-corner-harris-park-1896031/",
  ubereats: "https://www.ubereats.com/au/store/tikka-corner/j9sU67-YR1Kqx-zOYm28Dw",
  facebook: "https://www.facebook.com/Tikkacorner/",
};

// Weekly hours (24h time), used to compute a real, live "open now" status.
// dow follows JS Date.getDay(): 0 = Sunday ... 6 = Saturday.
const HOURS = [
  { dow: 0, label: "Sunday", open: "11:30", close: "22:30" },
  { dow: 1, label: "Monday", open: "11:30", close: "22:30" },
  { dow: 2, label: "Tuesday", closed: true },
  { dow: 3, label: "Wednesday", open: "11:30", close: "22:30" },
  { dow: 4, label: "Thursday", open: "11:30", close: "22:30" },
  { dow: 5, label: "Friday", open: "11:30", close: "22:30" },
  { dow: 6, label: "Saturday", open: "11:30", close: "22:30" },
];

const FAQS = [
  {
    q: "Is Tikka Corner fully halal?",
    a: "Yes — every dish on our menu, from the tandoor to the grill, is 100% halal.",
  },
  {
    q: "Do you offer delivery?",
    a: "Yes. Order delivery through DoorDash or Uber Eats using the links on this page, or call us directly to arrange pickup.",
  },
  {
    q: "Is there parking nearby?",
    a: "There's street parking along Station St E, plus public parking a short walk away near Harris Park station.",
  },
  {
    q: "Can you cater for parties or events?",
    a: "Absolutely. Call us at least 48 hours ahead with your group size and we'll put together a platter to suit.",
  },
  {
    q: "Do you have vegetarian options?",
    a: "Yes — the menu includes vegetarian-friendly sides such as tandoori breads, plain pulao rice, salads and drinks. Call ahead if you need strict dietary guidance.",
  },
  {
    q: "Can I book a table in advance?",
    a: "Yes, use the \"Book a Table\" button at the top of the page and we'll call to confirm your reservation.",
  },
];

const MENU_CATEGORIES = [
  {
    id: "bbq-skewers",
    title: "BBQ Skewers",
    subtitle: "From the official Chicken, Lamb & Seafood menu",
    items: [
      {
        name: "Chicken Tikka",
        price: "$20",
        desc: "Two skewers of barbecued boneless chicken marinated in Tikka Corner's special BBQ spices.",
        img: CONCEPT_IMAGES.menuChickenTikka,
        veg: false,
        spice: 2,
      },
      {
        name: "Chicken Tangri",
        price: "$20",
        desc: "Chicken on the bone, marinated overnight with herbs and spices, grilled over charcoal.",
        img: CONCEPT_IMAGES.menuChickenTangri,
        veg: false,
        spice: 3,
      },
      {
        name: "Lamb Seekh Kabab",
        price: "$22",
        desc: "Three skewers of barbecued lamb mince with green chillies, onion and blended spices.",
        img: CONCEPT_IMAGES.menuLambSeekh,
        veg: false,
        spice: 3,
      },
    ],
  },
  {
    id: "platters",
    title: "Platters & Grill",
    subtitle: "Built for sharing, served with tandoori bread, salad and mint sauce",
    items: [
      {
        name: "Small Platter",
        price: "$23",
        desc: "One chicken tikka, one chicken seekh kebab and one lamb seekh kebab.",
        img: OFFICIAL_IMAGES.mixedPlatter,
        veg: false,
        spice: 2,
      },
      {
        name: "Regular Platter",
        price: "$42",
        desc: "Two chicken tikka, two lamb seekh kebab and two chicken seekh kebab.",
        img: OFFICIAL_IMAGES.seekhPrep,
        veg: false,
        spice: 2,
      },
      {
        name: "Regular Mashawi",
        price: "$48",
        desc: "Chicken tikka, lamb seekh kebab and lamb tikka, flame-grilled for the table.",
        img: OFFICIAL_IMAGES.bbqCoals,
        veg: false,
        spice: 2,
      },
    ],
  },
  {
    id: "karahi",
    title: "Karahi, Rice & Sides",
    subtitle: "Hot karahi, slow-cooked rice and essential sides for the table",
    items: [
      {
        name: "Chicken Katakat",
        price: "$22",
        desc: "Chopped boneless chicken cooked with exotic spices, capsicum, onion and green chillies.",
        img: OFFICIAL_IMAGES.chickenKarahi,
        veg: false,
        spice: 3,
      },
      {
        name: "Lamb Karahi",
        price: "$25",
        desc: "Tender lamb simmered in a rich karahi masala and finished hot to order.",
        img: OFFICIAL_IMAGES.lambKarahi,
        veg: false,
        spice: 3,
      },
      {
        name: "Chicken Karahi",
        price: "$24",
        desc: "Classic chicken karahi with tomatoes, chillies and warming house spices.",
        img: OFFICIAL_IMAGES.chickenCloseup,
        veg: false,
        spice: 2,
      },
      {
        name: "Chicken Pulao",
        price: "$15",
        desc: "Flavoured basmati rice slow-cooked with chicken and stock, served with raita.",
        img: OFFICIAL_IMAGES.rice,
        veg: false,
        spice: 1,
      },
      {
        name: "Plain Pulao Rice",
        price: "$8",
        desc: "Fragrant basmati rice cooked gently to pair with karahi and charcoal BBQ.",
        img: OFFICIAL_IMAGES.rice,
        veg: true,
        spice: 0,
      },
      {
        name: "Mint Sauce & Salad",
        price: "$4",
        desc: "Fresh table sides served cold to balance the fire from the grill.",
        img: OFFICIAL_IMAGES.catering,
        veg: true,
        spice: 0,
      },
    ],
  },
  {
    id: "breads",
    title: "Breads",
    subtitle: "Tandoori bread and table essentials",
    items: [
      {
        name: "Afghani Naan",
        price: "$3",
        desc: "Fresh tandoori bread, soft in the centre with a blistered charcoal edge.",
        img: OFFICIAL_IMAGES.naan,
        veg: true,
        spice: 0,
      },
      {
        name: "Garlic Naan",
        price: "$4",
        desc: "Hot tandoori naan finished with garlic for the table.",
        img: OFFICIAL_IMAGES.naan,
        veg: true,
        spice: 0,
      },
      {
        name: "Cheese Naan",
        price: "$5",
        desc: "A richer naan option for sharing alongside the grill.",
        img: OFFICIAL_IMAGES.naan,
        veg: true,
        spice: 0,
      },
    ],
  },
  {
    id: "drinks",
    title: "Drinks",
    subtitle: "Cold drinks, tea and lassi from the official extras menu",
    items: [
      {
        name: "Lassi",
        price: "$5",
        desc: "Salt or mango lassi to cool the heat from the grill.",
        img: OFFICIAL_IMAGES.catering,
        veg: true,
        spice: 0,
      },
      {
        name: "Soft Drink",
        price: "$2.50",
        desc: "Classic soft drinks served cold with your platter.",
        img: OFFICIAL_IMAGES.exteriorDay,
        veg: true,
        spice: 0,
      },
      {
        name: "Tea",
        price: "$4",
        desc: "Hot tea for a slow finish after the meal.",
        img: OFFICIAL_IMAGES.restaurantTeam,
        veg: true,
        spice: 0,
      },
    ],
  },
];

const GALLERY_IMAGES = [
  {
    src: OFFICIAL_IMAGES.exteriorNight,
    caption: "Harris Park nights at Tikka Corner",
    span: "row-span-2",
  },
  {
    src: OFFICIAL_IMAGES.bbqCoals,
    caption: "Skewers over glowing charcoal",
    span: "",
  },
  {
    src: OFFICIAL_IMAGES.mixedPlatter,
    caption: "Platters built for sharing",
    span: "",
  },
  {
    src: OFFICIAL_IMAGES.restaurantTeam,
    caption: "The team behind the grill",
    span: "row-span-2",
  },
  {
    src: OFFICIAL_IMAGES.catering,
    caption: "Catering trays ready for events",
    span: "",
  },
  {
    src: OFFICIAL_IMAGES.exteriorDay,
    caption: "Station Street E storefront",
    span: "",
  },
];

const TESTIMONIALS = [
  {
    name: "Sarah M.",
    quote:
      "Easily the best tikka in Sydney's west. The smoke flavour on the BBQ platter is unreal — tastes like a proper Lahori smokehouse.",
    rating: 5,
  },
  {
    name: "Imran K.",
    quote:
      "Chicken Katakat here is exactly how my mum used to make it. Generous portions, fast service, and the naan is always fresh off the tandoor.",
    rating: 5,
  },
  {
    name: "Olivia T.",
    quote:
      "Booked the mixed grill platter for a birthday dinner — every single skewer was perfectly charred. Already planning the next visit.",
    rating: 5,
  },
];

// ---------------------------------------------------------------------------
// GLOBAL STYLES — every custom animation used across the page lives here so
// the component works with stock Tailwind (no config/plugin changes needed).
// ---------------------------------------------------------------------------

function GlobalStyles() {
  return (
    <style>{`
      html { scroll-behavior: smooth; }
      [id] { scroll-margin-top: 96px; }

      /* Scroll reveal --------------------------------------------------- */
      .tc-reveal {
        opacity: 0;
        transform: translateY(32px);
        transition: opacity .8s cubic-bezier(.16,1,.3,1), transform .8s cubic-bezier(.16,1,.3,1);
        will-change: opacity, transform;
      }
      .tc-reveal.tc-visible { opacity: 1; transform: translateY(0); }

      .tc-reveal-scale {
        opacity: 0;
        transform: scale(.94);
        transition: opacity .7s cubic-bezier(.16,1,.3,1), transform .7s cubic-bezier(.16,1,.3,1);
      }
      .tc-reveal-scale.tc-visible { opacity: 1; transform: scale(1); }

      /* Hero entrance ---------------------------------------------------- */
      @keyframes tc-fade-in-up {
        from { opacity: 0; transform: translateY(26px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .tc-hero-anim { animation: tc-fade-in-up .9s cubic-bezier(.16,1,.3,1) both; }

      /* Ken Burns background zoom ---------------------------------------- */
      @keyframes tc-kenburns {
        0% { transform: scale(1) translate(0, 0); }
        100% { transform: scale(1.14) translate(-1.5%, -1.5%); }
      }
      .tc-kenburns { animation: tc-kenburns 20s ease-in-out infinite alternate; }

      /* Floating embers ---------------------------------------------------- */
      @keyframes tc-float {
        0%, 100% { transform: translateY(0) translateX(0) scale(1); opacity: .25; }
        50% { transform: translateY(-40px) translateX(12px) scale(1.3); opacity: .85; }
      }
      .tc-ember { animation: tc-float 7s ease-in-out infinite; }

      /* Marquee-style soft pulse for CTA glow ------------------------------ */
      @keyframes tc-pulse-glow {
        0%, 100% { box-shadow: 0 0 0 0 rgba(249,115,22,.45); }
        50% { box-shadow: 0 0 0 10px rgba(249,115,22,0); }
      }
      .tc-pulse { animation: tc-pulse-glow 2.4s ease-out infinite; }

      /* Carousel fade/slide ------------------------------------------------ */
      @keyframes tc-slide-in {
        from { opacity: 0; transform: translateX(24px); }
        to { opacity: 1; transform: translateX(0); }
      }
      .tc-slide-in { animation: tc-slide-in .5s cubic-bezier(.16,1,.3,1) both; }

      /* Modal ---------------------------------------------------------------- */
      @keyframes tc-modal-in {
        from { opacity: 0; transform: translateY(16px) scale(.96); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .tc-modal-in { animation: tc-modal-in .35s cubic-bezier(.16,1,.3,1) both; }

      @keyframes tc-backdrop-in {
        from { opacity: 0; } to { opacity: 1; }
      }
      .tc-backdrop-in { animation: tc-backdrop-in .3s ease both; }

      /* Toast ------------------------------------------------------------------ */
      @keyframes tc-toast-in {
        from { opacity: 0; transform: translateY(12px) translateX(-50%); }
        to { opacity: 1; transform: translateY(0) translateX(-50%); }
      }
      .tc-toast-in { animation: tc-toast-in .4s cubic-bezier(.16,1,.3,1) both; }

      .tc-band {
        background:
          linear-gradient(180deg, rgba(7,5,4,1) 0%, rgba(13,10,8,1) 48%, rgba(7,7,7,1) 100%);
      }

      .tc-band-alt {
        background:
          linear-gradient(180deg, rgba(7,7,7,1) 0%, rgba(13,9,7,1) 52%, rgba(7,5,4,1) 100%);
      }

      .tc-image-polish {
        filter: saturate(1.08) contrast(1.04);
      }

      .tc-menu-scan {
        background:
          linear-gradient(135deg, rgba(255,255,255,.96), rgba(255,255,255,.88));
      }

      /* Underline sweep for active nav links --------------------------------- */
      .tc-nav-link { position: relative; }
      .tc-nav-link::after {
        content: "";
        position: absolute;
        left: 0; bottom: -6px;
        height: 2px; width: 0%;
        background: linear-gradient(90deg, #fb923c, #f59e0b);
        transition: width .35s cubic-bezier(.16,1,.3,1);
      }
      .tc-nav-link.tc-active::after, .tc-nav-link:hover::after { width: 100%; }

      /* Loader screen ---------------------------------------------------------- */
      @keyframes tc-loader-flame {
        0%, 100% { transform: scale(1); opacity: 1; }
        50% { transform: scale(1.18); opacity: .7; }
      }
      .tc-loader-flame { animation: tc-loader-flame 1.1s ease-in-out infinite; }

      /* Live status dot -------------------------------------------------------- */
      @keyframes tc-live-pulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(74,222,128,.6); }
        50% { box-shadow: 0 0 0 5px rgba(74,222,128,0); }
      }
      .tc-live-dot { animation: tc-live-pulse 2s ease-out infinite; }

      /* Accordion --------------------------------------------------------------- */
      .tc-accordion-panel {
        max-height: 0;
        opacity: 0;
        overflow: hidden;
        transition: max-height .4s cubic-bezier(.16,1,.3,1), opacity .3s ease;
      }
      .tc-accordion-panel.tc-open { max-height: 220px; opacity: 1; }

      /* Skip link ----------------------------------------------------------------- */
      .tc-skip-link {
        position: absolute;
        left: -9999px;
        top: 0;
        z-index: 200;
      }
      .tc-skip-link:focus {
        left: 1rem;
        top: 1rem;
      }

      /* Respect reduced-motion preferences across every custom animation -------- */
      @media (prefers-reduced-motion: reduce) {
        html { scroll-behavior: auto; }
        .tc-reveal, .tc-reveal-scale {
          transition: opacity .25s linear !important;
          transform: none !important;
        }
        .tc-hero-anim, .tc-kenburns, .tc-ember, .tc-pulse, .tc-slide-in,
        .tc-modal-in, .tc-backdrop-in, .tc-toast-in, .tc-loader-flame, .tc-live-dot {
          animation: none !important;
        }
        * { transition-duration: .05s !important; }
      }
    `}</style>
  );
}

// ---------------------------------------------------------------------------
// HOOKS
// ---------------------------------------------------------------------------

/** Reveals an element with a fade/slide transition the first time it scrolls into view. */
function useReveal(threshold = 0.15) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [threshold]);

  return [ref, visible];
}

/** Computes real open/closed status from RESTAURANT hours, in Sydney local time, refreshed every minute. */
function useOpenStatus() {
  const compute = () => {
    const now = new Date(
      new Date().toLocaleString("en-US", { timeZone: "Australia/Sydney" })
    );
    const dow = now.getDay();
    const minutesNow = now.getHours() * 60 + now.getMinutes();
    const toMin = (t) => {
      const [h, m] = t.split(":").map(Number);
      return h * 60 + m;
    };
    const today = HOURS.find((h) => h.dow === dow);

    if (today && !today.closed) {
      const openMin = toMin(today.open);
      const closeMin = toMin(today.close);
      if (minutesNow >= openMin && minutesNow < closeMin) {
        const closeH = Math.floor(closeMin / 60);
        const closeM = closeMin % 60;
        const closeLabel = `${closeH > 12 ? closeH - 12 : closeH}:${String(closeM).padStart(2, "0")} ${closeH >= 12 ? "PM" : "AM"}`;
        return { isOpen: true, message: `Open Now · Closes ${closeLabel}` };
      }
    }

    // Find the next day (within a week) that isn't closed, for a helpful message.
    for (let i = 1; i <= 7; i++) {
      const next = HOURS.find((h) => h.dow === (dow + i) % 7);
      if (next && !next.closed) {
        const openH = Math.floor(toMin(next.open) / 60);
        const openM = toMin(next.open) % 60;
        const openLabel = `${openH > 12 ? openH - 12 : openH}:${String(openM).padStart(2, "0")} ${openH >= 12 ? "PM" : "AM"}`;
        const dayLabel = i === 1 ? "Tomorrow" : next.label;
        return { isOpen: false, message: `Closed · Opens ${dayLabel} ${openLabel}` };
      }
    }
    return { isOpen: false, message: "Closed" };
  };

  const [status, setStatus] = useState(compute);

  useEffect(() => {
    const t = setInterval(() => setStatus(compute()), 60000);
    return () => clearInterval(t);
  }, []);

  return status;
}

// ---------------------------------------------------------------------------
// SHARED UI BITS
// ---------------------------------------------------------------------------

function Reveal({ children, delay = 0, className = "", scale = false }) {
  const [ref, visible] = useReveal();
  return (
    <div
      ref={ref}
      className={`${scale ? "tc-reveal-scale" : "tc-reveal"} ${visible ? "tc-visible" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function SectionTag({ children }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-400/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-orange-400">
      <Flame className="h-3.5 w-3.5" />
      {children}
    </span>
  );
}

function BrandMark({ className = "h-10 w-10" }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-orange-400/30 bg-neutral-950/90 p-1 shadow-lg shadow-orange-500/15 ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 96 96"
        className="h-full w-full"
        role="img"
        aria-label="Tikka Corner tandoor flame mark"
      >
        <defs>
          <linearGradient id="tcLogoBanner" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#ff9f2e" />
            <stop offset="62%" stopColor="#f15a16" />
            <stop offset="100%" stopColor="#d71912" />
          </linearGradient>
          <linearGradient id="tcLogoFlame" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#ffd166" />
            <stop offset="45%" stopColor="#ff7a1a" />
            <stop offset="100%" stopColor="#e11912" />
          </linearGradient>
          <filter id="tcLogoShadow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#000" floodOpacity="0.65" />
          </filter>
        </defs>

        <g filter="url(#tcLogoShadow)">
          <path
            d="M13 25c8-11 22-17 35-17s27 6 35 17l-9 10c-8-8-17-12-26-12s-18 4-26 12L13 25Z"
            fill="url(#tcLogoBanner)"
            stroke="#050505"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <path
            d="M20 28c7-8 17-12 28-12s21 4 28 12"
            fill="none"
            stroke="#fff7eb"
            strokeWidth="2.6"
            strokeLinecap="round"
          />

          <path
            d="M22 34 48 86 74 34"
            fill="#151212"
            stroke="#050505"
            strokeWidth="8"
            strokeLinejoin="round"
          />
          <path
            d="M27 36 48 78 69 36"
            fill="#211d1d"
            stroke="#fff7eb"
            strokeWidth="4"
            strokeLinejoin="round"
          />

          <path d="M22 38h52" stroke="#d9d9d9" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M72 38c6-5 11-1 7 4" fill="none" stroke="#a8a8a8" strokeWidth="2" strokeLinecap="round" />
          {[34, 40, 46, 52, 58].map((x, i) => (
            <rect
              key={x}
              x={x}
              y={i % 2 ? 33 : 31}
              width="7"
              height="8"
              rx="1.5"
              transform={`rotate(${i % 2 ? 18 : -18} ${x + 3.5} ${i % 2 ? 37 : 35})`}
              fill={i % 2 ? "#b94a25" : "#d86a31"}
              stroke="#5b1c10"
              strokeWidth="1"
            />
          ))}

          <path
            d="M48 71c8-9 3-16 1-25 11 9 17 18 10 29-3 5-8 8-11 8s-8-3-11-8c-6-11 1-21 9-29-1 12-6 17 2 25Z"
            fill="url(#tcLogoFlame)"
          />
          <path
            d="M37 76c-6-12-1-23 8-31-2 12-2 20 3 29 4-10 11-16 8-29 10 12 12 25 3 35-7 7-16 7-22-4Z"
            fill="none"
            stroke="#ff7a1a"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </span>
  );
}

function PrimaryButton({ children, className = "", glow = false, as = "button", ...props }) {
  const Tag = as;
  return (
    <Tag
      className={`group inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-7 py-3.5 text-sm font-semibold text-neutral-950 shadow-lg shadow-orange-500/20 transition-all duration-300 hover:shadow-orange-500/40 hover:-translate-y-0.5 active:translate-y-0 active:scale-95 ${glow ? "tc-pulse" : ""} ${className}`}
      {...props}
    >
      {children}
      <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
    </Tag>
  );
}

function SecondaryButton({ children, className = "", as = "button", ...props }) {
  const Tag = as;
  return (
    <Tag
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/20 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-all duration-300 hover:bg-white/10 hover:border-white/40 hover:-translate-y-0.5 active:translate-y-0 active:scale-95 ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}

/** Small live "Open Now / Closed" pill driven by useOpenStatus(). */
function LiveStatusBadge({ className = "" }) {
  const status = useOpenStatus();
  return (
    <span
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
        status.isOpen
          ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-400"
          : "border-white/15 bg-white/5 text-neutral-400"
      } ${className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status.isOpen ? "tc-live-dot bg-emerald-400" : "bg-neutral-500"
        }`}
      />
      {status.message}
    </span>
  );
}

// ---------------------------------------------------------------------------
// PAGE LOADER
// ---------------------------------------------------------------------------

function PageLoader({ show }) {
  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-neutral-950 transition-opacity duration-700 ${
        show ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
      aria-hidden={!show}
    >
      <div className="flex flex-col items-center gap-4">
        <span className="tc-loader-flame">
          <BrandMark className="h-16 w-16 rounded-2xl" />
        </span>
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-neutral-500">
          Tikka Corner
        </p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// NAVBAR
// ---------------------------------------------------------------------------

function Navbar({ onBook, onOrder }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("about");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll-spy: highlight whichever nav section is currently in view.
  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(Boolean);
    if (sections.length === 0) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    sections.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-neutral-950/70 backdrop-blur-xl border-b border-white/10 py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 lg:px-6 xl:px-10">
        {/* Logo */}
        <a href="#top" className="flex shrink-0 items-center gap-2.5 transition-transform duration-300 hover:scale-[1.03]">
          <BrandMark className="h-11 w-11 xl:h-12 xl:w-12" />
          <span className="min-w-max leading-none">
            <span className="block whitespace-nowrap font-serif text-xl font-bold tracking-tight text-white xl:text-2xl">
              Tikka Corner
            </span>
            <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.2em] text-orange-400 xl:text-[10px] xl:tracking-[0.24em]">
              Harris Park
            </span>
          </span>
        </a>

        {/* Desktop links */}
        <nav className="hidden items-center gap-3 xl:gap-9 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className={`tc-nav-link text-xs font-medium transition-colors xl:text-sm ${
                active === link.id ? "text-orange-400 tc-active" : "text-neutral-300 hover:text-orange-400"
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex xl:gap-3">
          <LiveStatusBadge className="!px-2.5 !py-1.5 text-[10px] xl:!px-3 xl:text-[11px]" />
          <SecondaryButton className="!px-3.5 !py-2.5 text-[11px] xl:!px-5 xl:text-xs" onClick={onOrder}>
            <ShoppingBag className="h-3.5 w-3.5" />
            Order Online
          </SecondaryButton>
          <PrimaryButton className="!px-3.5 !py-2.5 text-[11px] xl:!px-6 xl:text-xs" onClick={onBook}>
            Book a Table
          </PrimaryButton>
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-white transition-transform duration-300 active:scale-90 lg:hidden"
          aria-label="Toggle menu"
        >
          <span className={`transition-transform duration-300 ${open ? "rotate-90" : ""}`}>
            {open ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </span>
        </button>
      </div>

      {/* Mobile drawer — animated height/opacity, no layout jump */}
      <div
        className={`overflow-hidden transition-all duration-400 ease-[cubic-bezier(.16,1,.3,1)] lg:hidden ${
          open ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="mx-4 mt-3 rounded-2xl border border-white/10 bg-neutral-950/95 p-6 backdrop-blur-xl">
          <LiveStatusBadge className="mb-5" />
          <nav className="flex flex-col gap-5">
            {NAV_LINKS.map((link, i) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                style={{ transitionDelay: `${i * 40}ms` }}
                className={`text-base font-medium transition-colors ${
                  active === link.id ? "text-orange-400" : "text-neutral-200 hover:text-orange-400"
                }`}
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-3">
              <SecondaryButton
                className="w-full"
                onClick={() => {
                  setOpen(false);
                  onOrder();
                }}
              >
                <ShoppingBag className="h-4 w-4" />
                Order Online
              </SecondaryButton>
              <PrimaryButton
                className="w-full"
                onClick={() => {
                  setOpen(false);
                  onBook();
                }}
              >
                Book a Table
              </PrimaryButton>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}

// ---------------------------------------------------------------------------
// HERO
// ---------------------------------------------------------------------------

function Hero({ onBook, onOrder }) {
  // A handful of ember particles with randomised position/timing, computed
  // once so they don't reshuffle on re-render.
  const embers = useRef(
    Array.from({ length: 14 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: 40 + Math.random() * 55,
      size: 2 + Math.random() * 4,
      delay: Math.random() * 7,
      duration: 5 + Math.random() * 4,
    }))
  ).current;

  return (
    <section
      id="top"
      className="relative flex min-h-[92svh] items-center overflow-hidden bg-neutral-950 pb-24 pt-28 lg:min-h-[920px] lg:pb-0 lg:pt-24"
    >
      {/* Background image + ken-burns zoom + gradient wash */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          src={CONCEPT_IMAGES.heroSkewers}
          alt="Seekh kebab skewers grilling at Tikka Corner"
          className="tc-kenburns tc-image-polish h-full w-full object-cover opacity-40"
          loading="eager"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/72 to-neutral-950/45" />
        <div className="absolute inset-0 bg-gradient-to-r from-neutral-950/92 via-neutral-950/38 to-neutral-950/20" />
      </div>

      {/* Floating embers — purely decorative, ignored by screen readers */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {embers.map((e) => (
          <span
            key={e.id}
            className="tc-ember absolute rounded-full bg-orange-400"
            style={{
              left: `${e.left}%`,
              top: `${e.top}%`,
              width: e.size,
              height: e.size,
              animationDelay: `${e.delay}s`,
              animationDuration: `${e.duration}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 lg:px-8 xl:px-10">
        <div className="grid items-center gap-8 xl:gap-14 lg:grid-cols-[minmax(0,470px)_minmax(400px,1fr)] xl:grid-cols-[minmax(0,1fr)_minmax(420px,520px)]">
          <div className="max-w-2xl">
            <div className="tc-hero-anim flex flex-wrap items-center gap-3" style={{ animationDelay: "0ms" }}>
              <SectionTag>Harris Park, Sydney NSW</SectionTag>
              <LiveStatusBadge />
            </div>

            <h1 className="mt-6 font-serif text-5xl font-bold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-[3.25rem] xl:text-7xl">
              <span className="tc-hero-anim block lg:whitespace-nowrap" style={{ animationDelay: "120ms" }}>
                Authentic Spice.
              </span>
              <span
                className="tc-hero-anim mt-1 block bg-gradient-to-r from-orange-400 via-amber-300 to-orange-400 bg-clip-text text-transparent lg:whitespace-nowrap"
                style={{ animationDelay: "260ms" }}
              >
                Scrumptious BBQ.
              </span>
            </h1>

            <p
              className="tc-hero-anim mt-6 max-w-lg text-lg leading-relaxed text-neutral-300"
              style={{ animationDelay: "400ms" }}
            >
              Hand-skewered tikkas and smoke-kissed BBQ, fired the traditional
              way and served with modern hospitality — bringing the Sub-Continent's
              boldest flavours to your table.
            </p>

            <div
              className="tc-hero-anim mt-10 flex flex-wrap items-center gap-4"
              style={{ animationDelay: "540ms" }}
            >
              <PrimaryButton
                glow
                onClick={() => document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" })}
              >
                View Menu
              </PrimaryButton>
              <SecondaryButton onClick={onOrder}>
                <ShoppingBag className="h-4 w-4" />
                Order Online
              </SecondaryButton>
            </div>

            <div
              className="tc-hero-anim mt-14 hidden flex-wrap divide-x divide-white/10 border-t border-white/10 pt-8 sm:flex"
              style={{ animationDelay: "680ms" }}
            >
              <HeroStat icon={Star} target={4.5} decimals={1} suffix="★" label="Customer Rating" />
              <HeroStat icon={CheckCircle2} target={100} suffix="%" label="Halal Options" />
              <HeroStat icon={Flame} target={6} suffix="" label="Days a Week" />
            </div>
          </div>

          <div
            className="tc-hero-anim relative hidden lg:block"
            style={{ animationDelay: "760ms" }}
            aria-hidden="true"
          >
            <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-white/[0.04] p-3 shadow-2xl shadow-black/50 backdrop-blur">
              <img
                src={CONCEPT_IMAGES.heroSkewers}
                alt=""
                className="tc-image-polish h-[34rem] w-full rounded-[1.45rem] object-cover xl:h-[40rem]"
                loading="eager"
              />
            </div>
            <div className="absolute -bottom-8 -left-10 w-56 overflow-hidden rounded-2xl border border-orange-400/35 bg-neutral-950/95 p-2 shadow-xl shadow-black/50">
              <img
                src={CONCEPT_IMAGES.tikkaBites}
                alt=""
                className="tc-image-polish h-28 w-full rounded-xl object-cover"
                loading="lazy"
              />
              <div className="px-2 pb-2 pt-3">
                <p className="font-serif text-lg font-bold leading-tight text-white">
                  Chicken Tikka Bites
                </p>
                <p className="mt-1 text-xs font-semibold text-orange-400">
                  Tender, Juicy. Fire-kissed.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroStat({ icon: Icon, target, decimals = 0, suffix, label }) {
  const value = Number(target);
  return (
    <div className="px-6 first:pl-0 last:pr-0">
      {Icon && <Icon className="mb-3 h-7 w-7 text-orange-400" />}
      <p className="font-serif text-3xl font-bold text-white">
        {value.toFixed(decimals)}
        {suffix}
      </p>
      <p className="mt-1 text-xs uppercase tracking-wide text-neutral-400">{label}</p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ABOUT
// ---------------------------------------------------------------------------

function About() {
  return (
    <section id="about" className="tc-band relative py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-2 lg:px-10">
        {/* Image collage */}
        <Reveal className="relative order-2 lg:order-1" scale>
          <div className="overflow-hidden rounded-3xl border border-white/10 shadow-2xl">
            <img
              src={OFFICIAL_IMAGES.exteriorDay}
              alt="Tikka Corner storefront in Harris Park"
              className="tc-image-polish h-[28rem] w-full object-cover transition-transform duration-700 hover:scale-105"
              loading="lazy"
            />
          </div>
          <div className="absolute -bottom-8 -right-6 hidden w-48 overflow-hidden rounded-2xl border-4 border-neutral-950 shadow-xl sm:block">
            <img
              src={OFFICIAL_IMAGES.restaurantTeam}
              alt="Tikka Corner team preparing food"
              className="tc-image-polish h-40 w-full object-cover transition-transform duration-700 hover:scale-105"
              loading="lazy"
            />
          </div>
        </Reveal>

        {/* Copy */}
        <div className="order-1 lg:order-2">
          <Reveal>
            <SectionTag>Our Story</SectionTag>
            <h2 className="mt-6 font-serif text-4xl font-bold leading-tight text-white sm:text-5xl">
              Smoke, Spice &amp;
              <br /> a Family Recipe Book
            </h2>
          </Reveal>

          <Reveal delay={120}>
            <p className="mt-6 text-base leading-relaxed text-neutral-400">
              Tikka Corner was born from a simple idea: that the best BBQ
              comes from patience, fire, and recipes passed down rather than
              written down. Every cut is marinated for a minimum of twelve
              hours before it ever meets the flame.
            </p>
            <p className="mt-4 text-base leading-relaxed text-neutral-400">
              From our charcoal tandoor to our open grill, nothing here is
              rushed — just authentic Sub-Continental cooking, elevated for a
              modern table and served with genuine warmth.
            </p>
          </Reveal>

          <div className="mt-10 grid grid-cols-2 gap-6">
            <Reveal delay={200}>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-colors duration-300 hover:border-orange-400/30 hover:bg-white/[0.05]">
                <Flame className="h-6 w-6 text-orange-400" />
                <p className="mt-3 text-sm font-semibold text-white">Charcoal-Fired</p>
                <p className="mt-1 text-xs text-neutral-500">
                  Traditional tandoor &amp; open-flame grilling
                </p>
              </div>
            </Reveal>
            <Reveal delay={300}>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-colors duration-300 hover:border-orange-400/30 hover:bg-white/[0.05]">
                <Star className="h-6 w-6 text-orange-400" />
                <p className="mt-3 text-sm font-semibold text-white">12-Hour Marinade</p>
                <p className="mt-1 text-xs text-neutral-500">
                  Slow-spiced for deep, smoky flavour
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// GALLERY
// ---------------------------------------------------------------------------

function GalleryTile({ image, delay }) {
  return (
    <Reveal delay={delay} className={image.span} scale>
      <div className="group relative h-full min-h-[14rem] overflow-hidden rounded-2xl border border-white/10">
        <img
          src={image.src}
          alt={image.caption}
          className="tc-image-polish h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/90 via-neutral-950/10 to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-90" />
        <p className="absolute bottom-4 left-4 right-4 translate-y-3 text-sm font-semibold text-white opacity-0 transition-all duration-400 group-hover:translate-y-0 group-hover:opacity-100">
          {image.caption}
        </p>
      </div>
    </Reveal>
  );
}

function Gallery() {
  return (
    <section id="gallery" className="tc-band-alt relative py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal className="mx-auto max-w-2xl text-center">
          <SectionTag>Inside Tikka Corner</SectionTag>
          <h2 className="mt-6 font-serif text-4xl font-bold text-white sm:text-5xl">
            A Glimpse of the Grill
          </h2>
          <p className="mt-4 text-base text-neutral-400">
            Real moments from the storefront, catering table, charcoal grill and team.
          </p>
        </Reveal>

        <div className="mt-14 grid auto-rows-[14rem] gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {GALLERY_IMAGES.map((img, i) => (
            <GalleryTile key={img.caption} image={img} delay={i * 90} />
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// MENU
// ---------------------------------------------------------------------------

function SpiceLevel({ level }) {
  if (!level) return null;
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`Spice level ${level} of 3`}>
      {Array.from({ length: 3 }).map((_, i) => (
        <Flame
          key={i}
          className={`h-3 w-3 ${i < level ? "fill-orange-400 text-orange-400" : "text-neutral-700"}`}
        />
      ))}
    </span>
  );
}

function MenuCard({ item, delay }) {
  const cardRef = useRef(null);

  // Subtle 3D tilt that follows the cursor — resets smoothly on mouse leave.
  const handleMove = useCallback((e) => {
    const node = cardRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    node.style.transform = `perspective(900px) rotateX(${-py * 8}deg) rotateY(${px * 8}deg) translateY(-6px)`;
  }, []);

  const handleLeave = useCallback(() => {
    const node = cardRef.current;
    if (!node) return;
    node.style.transform = "perspective(900px) rotateX(0) rotateY(0) translateY(0)";
  }, []);

  return (
    <Reveal delay={delay}>
      <div
        ref={cardRef}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition-[transform,box-shadow,border-color] duration-300 ease-out hover:border-orange-400/30 hover:shadow-2xl hover:shadow-orange-900/30"
        style={{ transformStyle: "preserve-3d" }}
      >
        <div className="relative h-56 overflow-hidden">
          <img
            src={item.img}
            alt={item.name}
            className="tc-image-polish h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/90 via-neutral-950/10 to-transparent" />
          {item.veg && (
            <span className="absolute left-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-neutral-950/80 backdrop-blur-md" title="Vegetarian">
              <Leaf className="h-3.5 w-3.5 text-emerald-400" />
            </span>
          )}
        </div>
        <div className="p-6">
          <div className="flex items-center justify-between gap-3">
            <h4 className="font-serif text-xl font-bold text-white">{item.name}</h4>
            <span className="font-serif text-xl font-bold text-orange-400">{item.price}</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-neutral-400">{item.desc}</p>
          <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-5">
            <a
              href={`${OFFICIAL_SITE}/menu/`}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-semibold text-orange-400 transition-colors hover:text-orange-300"
            >
              View details
            </a>
            <ChevronRight className="h-4 w-4 text-orange-400" />
          </div>
        </div>
      </div>
    </Reveal>
  );
}

function OfficialMenuScans() {
  const [active, setActive] = useState(0);
  const current = MENU_SCAN_IMAGES[active];
  const go = (offset) =>
    setActive((idx) => (idx + offset + MENU_SCAN_IMAGES.length) % MENU_SCAN_IMAGES.length);

  return (
    <Reveal className="mt-20">
      <div className="grid gap-8 rounded-3xl border border-white/10 bg-white/[0.03] p-5 shadow-2xl shadow-black/20 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:p-8">
        <div className="flex flex-col justify-between">
          <div>
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-orange-400/30 bg-orange-400/10 text-orange-400">
              <BookOpen className="h-5 w-5" />
            </span>
            <h3 className="mt-5 font-serif text-3xl font-bold text-white">
              Full Official Menu
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-neutral-400">
              Browse the current menu pages from Tikka Corner's website, including
              platters, karahi, rice, naan, drinks and extra skewers.
            </p>
          </div>

          <div className="mt-8 space-y-5">
            <div className="flex items-center gap-2">
              <button
                onClick={() => go(-1)}
                aria-label="Previous menu page"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-neutral-300 transition-colors hover:border-orange-400/40 hover:text-orange-400"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => go(1)}
                aria-label="Next menu page"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-neutral-300 transition-colors hover:border-orange-400/40 hover:text-orange-400"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <span className="ml-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                {active + 1} / {MENU_SCAN_IMAGES.length}
              </span>
            </div>

            <a
              href={`${OFFICIAL_SITE}/menu/`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-orange-400 transition-colors hover:text-orange-300"
            >
              Open menu on tikkacorner.com.au
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div className="min-w-0">
          <div className="tc-menu-scan overflow-hidden rounded-2xl border border-white/10 shadow-2xl shadow-black/30">
            <img
              key={current.src}
              src={current.src}
              alt={`${current.title} page from Tikka Corner's official menu`}
              className="max-h-[30rem] w-full object-contain lg:max-h-[34rem]"
              loading="lazy"
            />
          </div>

          <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
            {MENU_SCAN_IMAGES.map((scan, i) => (
              <button
                key={scan.title}
                onClick={() => setActive(i)}
                className={`group w-28 shrink-0 overflow-hidden rounded-xl border bg-neutral-900 text-left transition-all duration-300 ${
                  i === active
                    ? "border-orange-400/60 shadow-lg shadow-orange-500/10"
                    : "border-white/10 hover:border-orange-400/30"
                }`}
              >
                <img
                  src={scan.src}
                  alt=""
                  className="h-24 w-full object-cover object-top opacity-75 transition-opacity group-hover:opacity-100"
                  loading="lazy"
                />
                <span className="block truncate px-2.5 py-2 text-[11px] font-semibold text-neutral-300">
                  {scan.title}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </Reveal>
  );
}

function Menu() {
  const [active, setActive] = useState(MENU_CATEGORIES[0].id);
  const current = MENU_CATEGORIES.find((c) => c.id === active);
  const items = current.items;

  return (
    <section id="menu" className="tc-band relative py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal className="mx-auto max-w-2xl text-center">
          <div className="flex items-center justify-center gap-4 text-xs font-bold uppercase tracking-[0.32em] text-orange-400">
            <span className="h-px w-14 bg-orange-400/70" />
            <span className="inline-flex items-center gap-2">
              <Flame className="h-4 w-4" />
              Our Menu
            </span>
            <span className="h-px w-14 bg-orange-400/70" />
          </div>
          <h2 className="mt-6 font-serif text-4xl font-bold text-white sm:text-5xl">
            Fired to Order. Made to Perfection.
          </h2>
          <p className="mt-4 text-base text-neutral-400">
            Explore our signature BBQ and tandoori favourites — crafted with time,
            marinated for flavour, and grilled over real charcoal.
          </p>
        </Reveal>

        {/* Category switcher */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-14 gap-y-5 max-lg:gap-x-8">
          {MENU_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActive(cat.id)}
              className={`relative pb-3 text-base font-semibold transition-colors duration-300 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-center after:transition-transform after:duration-300 ${
                active === cat.id
                  ? "text-orange-400 after:scale-x-100 after:bg-orange-400"
                  : "text-neutral-300 after:scale-x-0 after:bg-orange-400/60 hover:text-orange-400 hover:after:scale-x-100"
              }`}
            >
              {cat.title}
            </button>
          ))}
        </div>

        {/* Cards — keyed by category so the grid remounts and replays its
            reveal/tilt animations whenever the active tab changes. */}
        {items.length > 0 ? (
          <div key={active} className="mt-9 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, i) => (
              <MenuCard key={item.name} item={item} delay={i * 90} />
            ))}
          </div>
        ) : (
          <p className="mt-10 text-center text-sm text-neutral-500">
            No dishes in this category match that filter — try "All" instead.
          </p>
        )}

        <OfficialMenuScans />
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// TESTIMONIALS — autoplaying carousel with manual controls
// ---------------------------------------------------------------------------

function Testimonials() {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => {
      setIdx((i) => (i + 1) % TESTIMONIALS.length);
    }, 5000);
    return () => clearInterval(t);
  }, [paused]);

  const goTo = (i) => setIdx((i + TESTIMONIALS.length) % TESTIMONIALS.length);
  const current = TESTIMONIALS[idx];

  return (
    <section id="reviews" className="relative bg-neutral-950 py-28">
      <div className="mx-auto max-w-4xl px-6 lg:px-10">
        <Reveal className="mx-auto max-w-2xl text-center">
          <SectionTag>Word on the Street</SectionTag>
          <h2 className="mt-6 font-serif text-4xl font-bold text-white sm:text-5xl">
            Loved by Our Regulars
          </h2>
        </Reveal>

        <div
          className="relative mt-14"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div
            key={idx}
            className="tc-slide-in relative rounded-3xl border border-white/10 bg-white/[0.03] p-10 text-center"
          >
            <Quote className="mx-auto h-8 w-8 text-orange-400/40" />
            <div className="mt-5 flex justify-center gap-1">
              {Array.from({ length: current.rating }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-orange-400 text-orange-400" />
              ))}
            </div>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-neutral-300">
              "{current.quote}"
            </p>
            <p className="mt-6 text-sm font-semibold text-white">{current.name}</p>
          </div>

          {/* Prev / next */}
          <button
            onClick={() => goTo(idx - 1)}
            aria-label="Previous testimonial"
            className="absolute left-0 top-1/2 hidden -translate-x-12 -translate-y-1/2 rounded-full border border-white/15 p-2.5 text-neutral-400 transition-all duration-300 hover:border-orange-400/40 hover:text-orange-400 sm:flex"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => goTo(idx + 1)}
            aria-label="Next testimonial"
            className="absolute right-0 top-1/2 hidden translate-x-12 -translate-y-1/2 rounded-full border border-white/15 p-2.5 text-neutral-400 transition-all duration-300 hover:border-orange-400/40 hover:text-orange-400 sm:flex"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {/* Dots */}
          <div className="mt-8 flex justify-center gap-2.5">
            {TESTIMONIALS.map((t, i) => (
              <button
                key={t.name}
                onClick={() => goTo(i)}
                aria-label={`Go to testimonial ${i + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === idx ? "w-7 bg-orange-400" : "w-2 bg-white/20 hover:bg-white/40"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// FAQ — accordion of common customer questions
// ---------------------------------------------------------------------------

function FaqItem({ faq, open, onToggle }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] transition-colors duration-300 hover:border-orange-400/20">
      <button
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
      >
        <span className="text-sm font-semibold text-white sm:text-base">{faq.q}</span>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 text-neutral-400 transition-colors duration-300 group-hover:text-orange-400">
          {open ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
        </span>
      </button>
      <div className={`tc-accordion-panel ${open ? "tc-open" : ""}`}>
        <p className="px-6 pb-5 text-sm leading-relaxed text-neutral-400">{faq.a}</p>
      </div>
    </div>
  );
}

function Faq() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section id="faq" className="relative bg-neutral-950 py-28">
      <div className="mx-auto max-w-3xl px-6 lg:px-10">
        <Reveal className="mx-auto max-w-2xl text-center">
          <SectionTag>Good to Know</SectionTag>
          <h2 className="mt-6 font-serif text-4xl font-bold text-white sm:text-5xl">
            Frequently Asked Questions
          </h2>
        </Reveal>

        <div className="mt-12 space-y-3">
          {FAQS.map((faq, i) => (
            <Reveal key={faq.q} delay={i * 60}>
              <FaqItem
                faq={faq}
                open={openIdx === i}
                onToggle={() => setOpenIdx((cur) => (cur === i ? -1 : i))}
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// CATERING BANNER — events/catering CTA strip
// ---------------------------------------------------------------------------

function CateringBanner() {
  return (
    <section className="relative bg-neutral-950 px-6 py-16 lg:px-10">
      <Reveal scale className="mx-auto max-w-5xl">
        <div className="relative overflow-hidden rounded-3xl border border-orange-400/20 bg-gradient-to-br from-orange-500/15 via-neutral-900 to-neutral-900 px-8 py-12 text-center sm:px-14">
          <img
            src={OFFICIAL_IMAGES.catering}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-25"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-neutral-950/70" />
          <div className="relative z-10">
            <PartyPopper className="mx-auto h-9 w-9 text-orange-400" />
            <h3 className="mt-4 font-serif text-3xl font-bold text-white sm:text-4xl">
              Planning a Party or Office Catering?
            </h3>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-neutral-300">
              Give us at least 48 hours' notice and we'll fire up a platter
              sized for your group — birthdays, office lunches, or backyard
              get-togethers.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <PrimaryButton as="a" href={RESTAURANT.phoneHref}>
                Call to Enquire
              </PrimaryButton>
              <SecondaryButton
                as="a"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(RESTAURANT.mapQuery)}`}
                target="_blank"
                rel="noreferrer"
              >
                <Navigation className="h-4 w-4" />
                Get Directions
              </SecondaryButton>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

// ---------------------------------------------------------------------------
// BOOKING MODAL — UI-only reservation form with toast confirmation
// ---------------------------------------------------------------------------

function BookingModal({ open, onClose, onSubmitted }) {
  const [form, setForm] = useState({ name: "", date: "", time: "", guests: "2", phone: "" });

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitted();
    onClose();
  };

  return (
    <div
      className="tc-backdrop-in fixed inset-0 z-[90] flex items-center justify-center bg-neutral-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Book a table"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="tc-modal-in w-full max-w-md rounded-3xl border border-white/10 bg-neutral-900 p-8 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-2xl font-bold text-white">Book a Table</h3>
          <button
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-neutral-400 transition-colors hover:border-orange-400/40 hover:text-orange-400"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 text-sm text-neutral-400">
          We'll call you to confirm your reservation.
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <input
            required
            value={form.name}
            onChange={update("name")}
            placeholder="Full name"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-neutral-500 outline-none transition-colors focus:border-orange-400/50"
          />
          <input
            required
            type="tel"
            value={form.phone}
            onChange={update("phone")}
            placeholder="Phone number"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-neutral-500 outline-none transition-colors focus:border-orange-400/50"
          />
          <div className="grid grid-cols-2 gap-4">
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
              <input
                required
                type="date"
                value={form.date}
                onChange={update("date")}
                className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-3 text-sm text-white outline-none transition-colors focus:border-orange-400/50"
              />
            </div>
            <input
              required
              type="time"
              value={form.time}
              onChange={update("time")}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition-colors focus:border-orange-400/50"
            />
          </div>
          <div className="relative">
            <Users className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <select
              value={form.guests}
              onChange={update("guests")}
              className="w-full appearance-none rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-4 text-sm text-white outline-none transition-colors focus:border-orange-400/50"
            >
              {[1, 2, 3, 4, 5, 6, "7+"].map((n) => (
                <option key={n} value={n} className="bg-neutral-900">
                  {n} guest{n === 1 ? "" : "s"}
                </option>
              ))}
            </select>
          </div>

          <PrimaryButton type="submit" className="w-full">
            Request Booking
          </PrimaryButton>
        </form>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ORDER MODAL — real delivery-platform deep links (DoorDash / Uber Eats)
// ---------------------------------------------------------------------------

function OrderModal({ open, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const platforms = [
    {
      name: "DoorDash",
      href: RESTAURANT.doordash,
      blurb: "Delivery & pickup",
    },
    {
      name: "Uber Eats",
      href: RESTAURANT.ubereats,
      blurb: "Delivery & pickup",
    },
  ];

  return (
    <div
      className="tc-backdrop-in fixed inset-0 z-[90] flex items-center justify-center bg-neutral-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Order online"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="tc-modal-in w-full max-w-md rounded-3xl border border-white/10 bg-neutral-900 p-8 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-2xl font-bold text-white">Order Online</h3>
          <button
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-neutral-400 transition-colors hover:border-orange-400/40 hover:text-orange-400"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 text-sm text-neutral-400">
          Choose a platform to have Tikka Corner delivered straight to you.
        </p>

        <div className="mt-6 space-y-3">
          {platforms.map((p) => (
            <a
              key={p.name}
              href={p.href}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-5 py-4 transition-all duration-300 hover:border-orange-400/40 hover:bg-white/10"
            >
              <span>
                <span className="block text-sm font-semibold text-white">{p.name}</span>
                <span className="block text-xs text-neutral-500">{p.blurb}</span>
              </span>
              <ExternalLink className="h-4 w-4 text-neutral-500 transition-colors group-hover:text-orange-400" />
            </a>
          ))}
        </div>

        <a
          href={RESTAURANT.phoneHref}
          className="mt-5 flex items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 px-5 py-3 text-sm font-medium text-neutral-400 transition-colors hover:border-orange-400/40 hover:text-orange-400"
        >
          <Phone className="h-4 w-4" />
          Or call {RESTAURANT.phoneDisplay} for pickup
        </a>
      </div>
    </div>
  );
}

function Toast({ show, children }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`tc-toast-in fixed bottom-20 left-1/2 z-[95] flex items-center gap-2.5 rounded-full border border-white/10 bg-neutral-900/95 px-5 py-3 text-sm font-medium text-white shadow-2xl backdrop-blur-md transition-opacity duration-300 lg:bottom-8 ${
        show ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
      style={{ left: "50%" }}
    >
      <CheckCircle2 className="h-4 w-4 text-orange-400" />
      {children}
    </div>
  );
}

// ---------------------------------------------------------------------------
// BACK TO TOP
// ---------------------------------------------------------------------------

function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 700);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      className={`fixed bottom-20 right-5 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-neutral-900/90 text-white shadow-xl backdrop-blur-md transition-all duration-400 hover:-translate-y-1 hover:border-orange-400/40 hover:text-orange-400 lg:bottom-8 lg:right-6 ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <ArrowUp className="h-[18px] w-[18px]" />
    </button>
  );
}

// ---------------------------------------------------------------------------
// MOBILE ACTION BAR — sticky call / directions / order / book shortcuts
// ---------------------------------------------------------------------------

function MobileActionBar({ onOrder, onBook }) {
  const actions = [
    { icon: Phone, label: "Call", href: RESTAURANT.phoneHref },
    {
      icon: Navigation,
      label: "Directions",
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(RESTAURANT.mapQuery)}`,
      external: true,
    },
    { icon: ShoppingBag, label: "Order", onClick: onOrder },
    { icon: Calendar, label: "Book", onClick: onBook },
  ];

  return (
    <nav
      aria-label="Quick actions"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-white/10 bg-neutral-950/95 backdrop-blur-xl lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {actions.map((a) =>
        a.href ? (
          <a
            key={a.label}
            href={a.href}
            target={a.external ? "_blank" : undefined}
            rel={a.external ? "noreferrer" : undefined}
            className="flex flex-col items-center justify-center gap-1 py-3 text-neutral-400 transition-colors active:text-orange-400"
          >
            <a.icon className="h-5 w-5" />
            <span className="text-[10px] font-medium">{a.label}</span>
          </a>
        ) : (
          <button
            key={a.label}
            onClick={a.onClick}
            className="flex flex-col items-center justify-center gap-1 py-3 text-neutral-400 transition-colors active:text-orange-400"
          >
            <a.icon className="h-5 w-5" />
            <span className="text-[10px] font-medium">{a.label}</span>
          </button>
        )
      )}
    </nav>
  );
}

// ---------------------------------------------------------------------------
// FOOTER
// ---------------------------------------------------------------------------

function NewsletterSignup({ onSubscribed }) {
  const [email, setEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) return;
    onSubscribed();
    setEmail("");
  };

  return (
    <form onSubmit={handleSubmit} className="mt-5 flex gap-2">
      <input
        required
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Your email"
        aria-label="Email address"
        className="w-full min-w-0 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-neutral-500 outline-none transition-colors focus:border-orange-400/50"
      />
      <button
        type="submit"
        aria-label="Subscribe"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-neutral-950 transition-transform duration-300 hover:scale-105 active:scale-95"
      >
        <Send className="h-4 w-4" />
      </button>
    </form>
  );
}

function Footer({ onNewsletterSubscribed }) {
  const today = new Date(
    new Date().toLocaleString("en-US", { timeZone: "Australia/Sydney" })
  ).getDay();

  const formatHour = (t) => {
    const [h, m] = t.split(":").map(Number);
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
  };

  return (
    <footer id="contact" className="relative border-t border-white/10 bg-neutral-950 pt-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <Reveal>
            <a href="#top" className="flex items-center gap-2.5">
              <BrandMark className="h-9 w-9" />
              <span className="font-serif text-lg font-bold text-white">Tikka Corner</span>
            </a>
            <p className="mt-4 text-sm leading-relaxed text-neutral-500">
              Scrumptious BBQ. Authentic spice. A Harris Park favourite for
              smoke-kissed tikka and tandoori done right.
            </p>
            <div className="mt-5 flex gap-3">
              <a
                href={RESTAURANT.facebook}
                target="_blank"
                rel="noreferrer"
                aria-label="Tikka Corner on Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-neutral-400 transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-400/40 hover:text-orange-400"
              >
                <Facebook className="h-4 w-4" />
              </a>
            </div>

            <h6 className="mt-7 text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Get Exclusive Offers
            </h6>
            <NewsletterSignup onSubscribed={onNewsletterSubscribed} />
          </Reveal>

          {/* Sitemap + order online */}
          <Reveal delay={80}>
            <h5 className="text-sm font-semibold uppercase tracking-wide text-white">Explore</h5>
            <ul className="mt-5 space-y-3">
              {NAV_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-neutral-500 transition-colors hover:text-orange-400"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>

            <h5 className="mt-8 text-sm font-semibold uppercase tracking-wide text-white">
              Order Online
            </h5>
            <ul className="mt-5 space-y-3">
              <li>
                <a
                  href={RESTAURANT.doordash}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-neutral-500 transition-colors hover:text-orange-400"
                >
                  DoorDash <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href={RESTAURANT.ubereats}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-neutral-500 transition-colors hover:text-orange-400"
                >
                  Uber Eats <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </Reveal>

          {/* Hours */}
          <Reveal delay={160}>
            <h5 className="text-sm font-semibold uppercase tracking-wide text-white">
              Opening Hours
            </h5>
            <ul className="mt-5 space-y-2 text-sm text-neutral-500">
              {HOURS.map((h) => (
                <li
                  key={h.dow}
                  className={`flex items-center justify-between gap-3 ${
                    h.dow === today ? "font-semibold text-orange-400" : ""
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {h.dow === today && <Clock className="h-3.5 w-3.5" />}
                    {h.label}
                  </span>
                  <span>{h.closed ? "Closed" : `${formatHour(h.open)} – ${formatHour(h.close)}`}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5">
              <LiveStatusBadge />
            </div>
          </Reveal>

          {/* Contact */}
          <Reveal delay={240}>
            <h5 className="text-sm font-semibold uppercase tracking-wide text-white">Visit Us</h5>
            <ul className="mt-5 space-y-3 text-sm text-neutral-500">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                <span>
                  1/14&ndash;20 Station St E,
                  <br />
                  Harris Park NSW 2150
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-orange-400" />
                <a href={RESTAURANT.phoneHref} className="transition-colors hover:text-orange-400">
                  {RESTAURANT.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-orange-400" />
                <a href={`mailto:${RESTAURANT.email}`} className="transition-colors hover:text-orange-400">
                  {RESTAURANT.email}
                </a>
              </li>
            </ul>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(RESTAURANT.mapQuery)}`}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-orange-400 transition-colors hover:text-orange-300"
            >
              <Navigation className="h-3.5 w-3.5" />
              Get Directions
            </a>
          </Reveal>
        </div>

        {/* Embedded map */}
        <Reveal className="mt-14 overflow-hidden rounded-2xl border border-white/10" scale>
          <iframe
            title="Tikka Corner location map"
            src={`https://www.google.com/maps?q=${encodeURIComponent(RESTAURANT.mapQuery)}&output=embed`}
            className="h-72 w-full grayscale invert-[0.92] contrast-[1.05]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </Reveal>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 py-8 text-xs text-neutral-600 sm:flex-row">
          <p>© {new Date().getFullYear()} Tikka Corner. All rights reserved.</p>
          <p>Harris Park, Sydney NSW · Australia</p>
        </div>
      </div>
    </footer>
  );
}

// ---------------------------------------------------------------------------
// APP
// ---------------------------------------------------------------------------

export default function TikkaCornerSite() {
  const [loading, setLoading] = useState(true);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [toast, setToast] = useState({ show: false, message: "" });

  // Brief branded loader on first paint for a premium "curtain up" moment.
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 900);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!toast.show) return;
    const t = setTimeout(() => setToast((s) => ({ ...s, show: false })), 3500);
    return () => clearTimeout(t);
  }, [toast.show]);

  // SEO: set a descriptive title/meta description for this page.
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });

    document.title = "Tikka Corner | Scrumptious BBQ — Harris Park, Sydney";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.appendChild(meta);
    }
    meta.content =
      "Tikka Corner — 100% halal, charcoal-fired tikka & BBQ in Harris Park, Sydney. Order delivery, book a table, or browse our menu.";
  }, []);

  const fire = (message) => setToast({ show: true, message });

  return (
    <div className="font-sans antialiased">
      <a href="#top" className="tc-skip-link rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-neutral-950">
        Skip to content
      </a>

      <GlobalStyles />
      <PageLoader show={loading} />

      <Navbar onBook={() => setBookingOpen(true)} onOrder={() => setOrderOpen(true)} />
      <main className="pb-16 lg:pb-0">
        <Hero onBook={() => setBookingOpen(true)} onOrder={() => setOrderOpen(true)} />
        <Menu />
        <About />
        <Gallery />
        <Testimonials />
        <Faq />
        <CateringBanner />
      </main>
      <Footer onNewsletterSubscribed={() => fire("You're on the list! Look out for exclusive offers.")} />

      <BackToTop />
      <MobileActionBar onOrder={() => setOrderOpen(true)} onBook={() => setBookingOpen(true)} />
      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        onSubmitted={() => fire("Reservation request sent — we'll call you to confirm.")}
      />
      <OrderModal open={orderOpen} onClose={() => setOrderOpen(false)} />
      <Toast show={toast.show}>{toast.message}</Toast>
    </div>
  );
}
