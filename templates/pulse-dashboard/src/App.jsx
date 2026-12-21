import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import Sidebar, { NAV } from "./components/Sidebar";
import Topbar from "./components/Topbar";
import KpiCard from "./components/KpiCard";
import RevenueChart from "./components/RevenueChart";
import BarChart from "./components/BarChart";
import Donut from "./components/Donut";
import Goals from "./components/Goals";
import LiveFeed from "./components/LiveFeed";
import ProductsTable from "./components/ProductsTable";
import CommandPalette from "./components/CommandPalette";
import Toast from "./components/Toast";
import { IconDownload, IconMoon, IconSun } from "./components/Icons";
import { RANGES, getData } from "./data";
import { EASE } from "./utils";

const grid = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } },
};

export default function App() {
  const boot = window.claude?.hot?.data ?? {};
  const [range, setRange] = useState(boot.range ?? "30D");
  const [theme, setTheme] = useState(() => {
    try { const t = localStorage.getItem("pulse-theme"); if (t) return t; } catch {}
    return document.documentElement.dataset.theme === "light" ? "light" : "dark";
  });
  const [page, setPage] = useState(boot.page ?? "overview");
  const [palette, setPalette] = useState(false);
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState(null);
  const data = useMemo(() => getData(range), [range]);
  const rangeLabel = RANGES.find((r) => r.id === range).label;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("pulse-theme", theme); } catch {}
  }, [theme]);

  // Keep range and page when the hosted preview reloads on a new version
  useEffect(() => { window.claude?.hot?.snapshot?.(() => ({ range, page })); }, [range, page]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((p) => !p); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const notify = useCallback((text) => {
    setToast({ id: Date.now(), text });
    clearTimeout(notify.t);
    notify.t = setTimeout(() => setToast(null), 2600);
  }, []);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  const commands = useMemo(() => [
    ...RANGES.map((r) => ({ label: `Show ${r.label.toLowerCase()}`, hint: r.id, icon: "📅", run: () => setRange(r.id) })),
    ...NAV.map((n) => ({ label: `Go to ${n.label}`, hint: "Page", icon: <n.icon width={16} height={16} />, run: () => setPage(n.id) })),
    { label: "Toggle theme", hint: "Appearance", icon: theme === "dark" ? <IconSun width={16} height={16} /> : <IconMoon width={16} height={16} />, run: toggleTheme },
    { label: "Export report", hint: "CSV", icon: <IconDownload width={16} height={16} />, run: () => notify("Report exported as CSV") },
  ], [theme, notify]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-orbs" aria-hidden>
        <motion.i animate={{ x: [0, 60, -30, 0], y: [0, -40, 30, 0] }} transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }} />
        <motion.i animate={{ x: [0, -50, 40, 0], y: [0, 50, -20, 0] }} transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }} />
      </div>
      <div className="app">
        <Sidebar active={page} onSelect={setPage} open={menu} onClose={() => setMenu(false)} />
        <main>
          <Topbar
            range={range} setRange={setRange} theme={theme} toggleTheme={toggleTheme}
            openPalette={() => setPalette(true)} openMenu={() => setMenu(true)}
            onExport={() => notify(`Exported ${rangeLabel.toLowerCase()} as CSV`)} page={page}
          />
          <AnimatePresence mode="wait">
            {page === "overview" ? (
              <motion.div key="overview" className="grid" variants={grid} initial="hidden" animate="show" exit={{ opacity: 0, y: 10, transition: { duration: 0.2 } }}>
                {data.kpis.map((k, i) => <KpiCard key={k.id} kpi={k} index={i} />)}
                <RevenueChart data={data} rangeLabel={rangeLabel} />
                <LiveFeed />
                <BarChart data={data.weekdays} />
                <Donut data={data.sources} />
                <Goals goals={data.goals} />
                <ProductsTable products={data.products} />
              </motion.div>
            ) : (
              <motion.div
                key={page} className="empty-page card"
                initial={{ opacity: 0, y: 20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                <motion.div className="empty-art" animate={{ rotate: 360 }} transition={{ duration: 18, repeat: Infinity, ease: "linear" }} />
                <h2>{page[0].toUpperCase() + page.slice(1)}</h2>
                <p className="muted">This page is yours to build. Every card, chart and animation from the overview is a drop-in component.</p>
                <motion.button className="btn grad" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => setPage("overview")}>Back to overview</motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
      <CommandPalette open={palette} onClose={() => setPalette(false)} commands={commands} />
      <Toast toast={toast} />
    </MotionConfig>
  );
}
