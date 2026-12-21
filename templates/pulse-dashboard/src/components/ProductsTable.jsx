import { useMemo, useState } from "react";
import { LayoutGroup, motion } from "framer-motion";
import Card from "./Card";
import { IconArrowDown, IconArrowUp } from "./Icons";
import { EASE, money } from "../utils";

const COLS = [
  { key: "name", label: "Product" },
  { key: "sales", label: "Sales" },
  { key: "revenue", label: "Revenue" },
  { key: "trend", label: "Trend" },
];

export default function ProductsTable({ products }) {
  const [sort, setSort] = useState({ key: "revenue", dir: -1 });
  const rows = useMemo(() => {
    const r = [...products].sort((a, b) => (a[sort.key] > b[sort.key] ? 1 : -1) * sort.dir);
    return r;
  }, [products, sort]);
  const maxRev = Math.max(...products.map((p) => p.revenue));
  const toggle = (key) => setSort((s) => ({ key, dir: s.key === key ? -s.dir : -1 }));

  return (
    <Card className="products" title="Top products" subtitle="Click a column to sort">
      <div className="table">
        <div className="tr th">
          {COLS.map((c) => (
            <button key={c.key} onClick={() => toggle(c.key)} className={sort.key === c.key ? "on" : ""}>
              {c.label}
              {sort.key === c.key && (
                <motion.span layoutId="sort-arrow" className="sort-arrow" animate={{ rotate: sort.dir === 1 ? 180 : 0 }}>
                  <IconArrowDown width={12} height={12} style={{ transform: "rotate(45deg)" }} />
                </motion.span>
              )}
            </button>
          ))}
        </div>
        <LayoutGroup>
          {rows.map((p, i) => (
            <motion.div
              layout
              key={p.name}
              className="tr"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ layout: { type: "spring", stiffness: 380, damping: 34 }, default: { duration: 0.5, delay: 0.5 + i * 0.07, ease: EASE } }}
            >
              <div className="prod">
                <span className="thumb" style={{ "--h": `${(p.name.length * 37) % 360}deg` }}>{p.name[0]}</span>
                <div><b>{p.name}</b><span className="muted small">{p.kind}</span></div>
              </div>
              <div className="num">{p.sales.toLocaleString("en")}</div>
              <div className="num rev">
                <span>{money(p.revenue)}</span>
                <span className="meter"><motion.i initial={{ width: 0 }} animate={{ width: `${(p.revenue / maxRev) * 100}%` }} transition={{ duration: 1, ease: EASE, delay: 0.6 + i * 0.07 }} /></span>
              </div>
              <div><span className={`delta ${p.trend >= 0 ? "up" : "down"}`}>{p.trend >= 0 ? <IconArrowUp width={12} height={12} /> : <IconArrowDown width={12} height={12} />}{Math.abs(p.trend)}%</span></div>
            </motion.div>
          ))}
        </LayoutGroup>
      </div>
    </Card>
  );
}
