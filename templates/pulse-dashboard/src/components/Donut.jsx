import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Card from "./Card";
import { EASE } from "../utils";

const R = 70, C = 2 * Math.PI * R, GAP = 4;

export default function Donut({ data }) {
  const [active, setActive] = useState(null);
  const total = data.reduce((a, d) => a + d.value, 0);
  let acc = 0;
  const segs = data.map((d) => {
    const len = (d.value / total) * C;
    const s = { ...d, start: acc, len: Math.max(len - GAP, 0.1), pct: Math.round((d.value / total) * 100) };
    acc += len;
    return s;
  });
  const shown = active != null ? segs[active] : null;

  return (
    <Card title="Traffic sources" subtitle="Share of sessions">
      <div className="donut-wrap">
        <svg viewBox="0 0 200 200" className="donut">
          <circle cx="100" cy="100" r={R} className="donut-bg" />
          {segs.map((s, i) => (
            <motion.circle
              key={s.label}
              cx="100" cy="100" r={R}
              fill="none" stroke={s.color} strokeLinecap="round"
              style={{ rotate: -90, transformOrigin: "100px 100px", cursor: "pointer" }}
              initial={{ strokeDasharray: `0 ${C}`, strokeDashoffset: -s.start, strokeWidth: 18 }}
              animate={{
                strokeDasharray: `${s.len} ${C - s.len}`,
                strokeDashoffset: -s.start,
                strokeWidth: active === i ? 26 : 18,
                opacity: active == null || active === i ? 1 : 0.35,
              }}
              transition={{ duration: 1.1, ease: EASE, delay: 0.4 + i * 0.12, strokeWidth: { type: "spring", stiffness: 400, damping: 20 }, opacity: { duration: 0.2 } }}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
            />
          ))}
        </svg>
        <div className="donut-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={shown ? shown.label : "all"}
              initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
              transition={{ duration: 0.22 }}
            >
              <strong>{shown ? `${shown.pct}%` : "100%"}</strong>
              <span className="muted small">{shown ? shown.label : "All traffic"}</span>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <ul className="donut-legend">
        {segs.map((s, i) => (
          <li key={s.label} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)} className={active === i ? "on" : ""}>
            <i style={{ background: s.color }} />{s.label}<b>{s.pct}%</b>
          </li>
        ))}
      </ul>
    </Card>
  );
}
