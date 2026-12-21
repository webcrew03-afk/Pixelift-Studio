import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Card from "./Card";

export default function BarChart({ data }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(...data.map((d) => d.value));
  return (
    <Card title="Orders by day" subtitle="Busiest day highlighted">
      <div className="bars">
        {data.map((d, i) => {
          const top = d.value === max;
          return (
            <div key={d.label} className="bar-col" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <div className="bar-track">
                <AnimatePresence>
                  {hover === i && (
                    <motion.span
                      className="bar-tip"
                      initial={{ opacity: 0, y: 6, scale: 0.8 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.8 }}
                      transition={{ type: "spring", stiffness: 500, damping: 26 }}
                      style={{ bottom: `calc(${(d.value / max) * 100}% + 8px)` }}
                    >
                      {d.value}
                    </motion.span>
                  )}
                </AnimatePresence>
                <motion.div
                  className={`bar ${top ? "top" : ""}`}
                  initial={{ height: "0%" }}
                  animate={{ height: `${(d.value / max) * 100}%`, opacity: hover == null || hover === i ? 1 : 0.45 }}
                  transition={{ type: "spring", stiffness: 140, damping: 18, delay: 0.35 + i * 0.06, opacity: { duration: 0.2, delay: 0 } }}
                />
              </div>
              <span className={`bar-label ${top ? "on" : ""}`}>{d.label}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
