import { AnimatePresence, motion } from "framer-motion";
import { IconBag, IconBox, IconChart, IconCog, IconGrid, IconUsers, IconX, IconBolt } from "./Icons";
import { EASE } from "../utils";

export const NAV = [
  { id: "overview", label: "Overview", icon: IconGrid },
  { id: "analytics", label: "Analytics", icon: IconChart },
  { id: "orders", label: "Orders", icon: IconBag, badge: 12 },
  { id: "customers", label: "Customers", icon: IconUsers },
  { id: "products", label: "Products", icon: IconBox },
  { id: "settings", label: "Settings", icon: IconCog },
];

function Nav({ active, onSelect }) {
  return (
    <nav className="nav">
      {NAV.map((n, i) => {
        const Icon = n.icon;
        const on = active === n.id;
        return (
          <motion.button
            key={n.id}
            className={`nav-item ${on ? "on" : ""}`}
            onClick={() => onSelect(n.id)}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 + i * 0.05, duration: 0.5, ease: EASE }}
            whileTap={{ scale: 0.97 }}
          >
            {on && <motion.span layoutId="nav-pill" className="nav-pill" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <Icon />
            <span>{n.label}</span>
            {n.badge && <em>{n.badge}</em>}
          </motion.button>
        );
      })}
    </nav>
  );
}

function Brand() {
  return (
    <div className="brand">
      <motion.span className="logo" initial={{ rotate: -90, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }}>
        <IconBolt width={16} height={16} />
      </motion.span>
      <b>Pulse</b>
    </div>
  );
}

function Upgrade() {
  return (
    <motion.div className="upgrade" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.6, ease: EASE }}>
      <b>Go Pro</b>
      <p className="small muted">Unlock exports, teams and alerts.</p>
      <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="btn grad">Upgrade</motion.button>
    </motion.div>
  );
}

export default function Sidebar({ active, onSelect, open, onClose }) {
  return (
    <>
      <aside className="sidebar desktop">
        <Brand />
        <Nav active={active} onSelect={onSelect} />
        <Upgrade />
      </aside>
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.aside
              className="sidebar mobile"
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 36 }}
            >
              <div className="row-between"><Brand /><button className="icon-btn" onClick={onClose} aria-label="Close menu"><IconX /></button></div>
              <Nav active={active} onSelect={(id) => { onSelect(id); onClose(); }} />
              <Upgrade />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
