import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { IconSearch } from "./Icons";

export default function CommandPalette({ open, onClose, commands }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const input = useRef(null);
  const list = useMemo(() => commands.filter((c) => c.label.toLowerCase().includes(q.toLowerCase())), [commands, q]);

  useEffect(() => {
    if (open) { setQ(""); setSel(0); setTimeout(() => input.current?.focus(), 30); }
  }, [open]);
  useEffect(() => setSel(0), [q]);

  const run = (c) => { c.run(); onClose(); };
  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, list.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
    if (e.key === "Enter" && list[sel]) run(list[sel]);
    if (e.key === "Escape") onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="palette-scrim" onMouseDown={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div
            className="palette"
            onMouseDown={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.94, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ type: "spring", stiffness: 480, damping: 34 }}
          >
            <div className="palette-input">
              <IconSearch />
              <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} placeholder="Type a command…" />
              <kbd>esc</kbd>
            </div>
            <ul>
              {list.length === 0 && <li className="empty muted">No results for “{q}”</li>}
              {list.map((c, i) => (
                <li key={c.label} onMouseEnter={() => setSel(i)} onClick={() => run(c)} className={i === sel ? "on" : ""}>
                  {i === sel && <motion.span layoutId="pal-pill" className="pal-pill" transition={{ type: "spring", stiffness: 600, damping: 40 }} />}
                  <span className="pal-icon">{c.icon}</span>
                  <span>{c.label}</span>
                  <span className="muted small hint">{c.hint}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
