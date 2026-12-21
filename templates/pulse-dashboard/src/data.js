// Demo data. Swap these generators for your own API calls.

export const RANGES = [
  { id: "7D", days: 7, label: "Last 7 days" },
  { id: "30D", days: 30, label: "Last 30 days" },
  { id: "90D", days: 90, label: "Last 90 days" },
];

const POINTS = 24; // every range has the same number of points so charts can morph

function rng(seed) {
  let s = seed % 2147483647;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function walk(seed, base, vol, trend) {
  const r = rng(seed);
  let v = base;
  return Array.from({ length: POINTS }, (_, i) => {
    v = Math.max(base * 0.35, v + (r() - 0.45) * vol + trend);
    return Math.round(v + Math.sin(i / 2.3) * vol * 0.6);
  });
}

const fmtDay = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });

export function getData(rangeId) {
  const range = RANGES.find((r) => r.id === rangeId);
  const seed = { "7D": 11, "30D": 29, "90D": 97 }[rangeId];
  const scale = range.days / 7;
  const now = Date.now();
  const step = (range.days * 864e5) / (POINTS - 1);
  const dates = Array.from({ length: POINTS }, (_, i) => fmtDay.format(new Date(now - (POINTS - 1 - i) * step)));

  const revenue = walk(seed, 1800 * scale, 420 * scale, 30 * scale);
  const previous = walk(seed + 7, 1550 * scale, 380 * scale, 10 * scale);
  const orders = walk(seed + 3, 38 * scale, 9 * scale, 0.6 * scale);
  const visitors = walk(seed + 5, 1400 * scale, 260 * scale, 12 * scale);
  const sum = (a) => a.reduce((x, y) => x + y, 0);

  const totalRev = sum(revenue);
  const totalPrev = sum(previous);
  const totalOrders = sum(orders);
  const totalVisitors = sum(visitors);
  const conv = (totalOrders / totalVisitors) * 100;

  const r = rng(seed + 13);
  return {
    dates,
    revenue,
    previous,
    kpis: [
      { id: "rev", label: "Revenue", value: totalRev, prefix: "$", decimals: 0, delta: ((totalRev - totalPrev) / totalPrev) * 100, spark: revenue, color: "var(--purple)" },
      { id: "ord", label: "Orders", value: totalOrders, decimals: 0, delta: 4 + r() * 9, spark: orders, color: "var(--teal)" },
      { id: "vis", label: "Visitors", value: totalVisitors, decimals: 0, delta: -2 + r() * 12, spark: visitors, color: "var(--pink)" },
      { id: "cvr", label: "Conversion", value: conv, suffix: "%", decimals: 2, delta: -3 + r() * 5, spark: orders.map((o, i) => o / visitors[i]), color: "var(--yellow)" },
    ],
    weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => ({ label: d, value: Math.round((40 + r() * 60) * scale) })),
    sources: [
      { label: "Organic", value: 38 + Math.round(r() * 8), color: "var(--purple)" },
      { label: "Instagram", value: 22 + Math.round(r() * 8), color: "var(--pink)" },
      { label: "YouTube", value: 14 + Math.round(r() * 6), color: "var(--teal)" },
      { label: "Referral", value: 8 + Math.round(r() * 5), color: "var(--yellow)" },
    ],
    goals: [
      { label: "Monthly revenue", value: 0.55 + r() * 0.4, color: "var(--purple)" },
      { label: "New customers", value: 0.4 + r() * 0.5, color: "var(--teal)" },
      { label: "Email signups", value: 0.6 + r() * 0.35, color: "var(--pink)" },
    ],
    products: [
      { name: "Motion Dashboard", kind: "React kit", sales: 0, revenue: 0, trend: 0 },
      { name: "Nightline Landing", kind: "Landing page", sales: 0, revenue: 0, trend: 0 },
      { name: "ASH Streetwear", kind: "Store template", sales: 0, revenue: 0, trend: 0 },
      { name: "Stacko Creator", kind: "Store template", sales: 0, revenue: 0, trend: 0 },
      { name: "Glass Login", kind: "Auth screens", sales: 0, revenue: 0, trend: 0 },
    ].map((p) => {
      const sales = Math.round((20 + r() * 120) * scale);
      return { ...p, sales, revenue: sales * (12 + Math.round(r() * 20)), trend: Math.round(-15 + r() * 45) };
    }),
  };
}

const NAMES = ["Aarav", "Maya", "Leo", "Sofia", "Kenji", "Zara", "Omar", "Ivy", "Noah", "Priya", "Lucas", "Amara"];
const CITIES = ["Mumbai", "Berlin", "Austin", "Lagos", "Seoul", "Lisbon", "Toronto", "Sydney", "Dubai", "Paris"];
const EVENTS = [
  { type: "sale", text: "bought Motion Dashboard", amount: 19 },
  { type: "sale", text: "bought Nightline Landing", amount: 14 },
  { type: "sale", text: "bought ASH Streetwear", amount: 24 },
  { type: "signup", text: "joined the email list" },
  { type: "review", text: "left a 5★ review" },
  { type: "sale", text: "bought the Full Bundle", amount: 49 },
];

let eventId = 0;
export function randomEvent() {
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  return { id: ++eventId, name: pick(NAMES), city: pick(CITIES), at: Date.now(), ...pick(EVENTS) };
}
