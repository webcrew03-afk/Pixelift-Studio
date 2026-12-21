import { AnimatePresence, motion } from "framer-motion";
import { IconBell, IconDownload, IconMenu, IconMoon, IconSearch, IconSun } from "./Icons";
import { RANGES } from "../data";
import { EASE } from "../utils";

export default function Topbar({ range, setRange, theme, toggleTheme, openPalette, openMenu, onExport, page }) {
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  return (
    <motion.header className="topbar" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
      <div className="title">
        <button className="icon-btn menu-btn" onClick={openMenu} aria-label="Open menu"><IconMenu /></button>
        <div>
          <p className="muted small">{greet}, Alex 👋</p>
          <AnimatePresence mode="wait">
            <motion.h1 key={page} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
              {page[0].toUpperCase() + page.slice(1)}
            </motion.h1>
          </AnimatePresence>
        </div>
      </div>

      <div className="tools">
        <button className="search" onClick={openPalette}>
          <IconSearch width={16} height={16} /><span>Search or jump to…</span><kbd>⌘K</kbd>
        </button>

        <div className="segmented" role="tablist">
          {RANGES.map((r) => (
            <button key={r.id} role="tab" aria-selected={range === r.id} className={range === r.id ? "on" : ""} onClick={() => setRange(r.id)}>
              {range === r.id && <motion.span layoutId="seg-pill" className="seg-pill" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
              <span>{r.id}</span>
            </button>
          ))}
        </div>

        <motion.button className="icon-btn" onClick={toggleTheme} whileTap={{ scale: 0.88 }} aria-label="Toggle theme">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={theme} initial={{ rotate: -90, opacity: 0, scale: 0.5 }} animate={{ rotate: 0, opacity: 1, scale: 1 }} exit={{ rotate: 90, opacity: 0, scale: 0.5 }} transition={{ duration: 0.25 }} style={{ display: "grid" }}>
              {theme === "dark" ? <IconMoon /> : <IconSun />}
            </motion.span>
          </AnimatePresence>
        </motion.button>

        <motion.button className="icon-btn bell" whileHover={{ rotate: [0, -14, 12, -8, 6, 0] }} transition={{ duration: 0.6 }} aria-label="Notifications">
          <IconBell /><i className="ping" />
        </motion.button>

        <motion.button className="btn grad" onClick={onExport} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
          <IconDownload width={16} height={16} /><span>Export</span>
        </motion.button>
      </div>
    </motion.header>
  );
}
