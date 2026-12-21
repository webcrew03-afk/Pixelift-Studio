import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Card from "./Card";
import AnimatedNumber from "./AnimatedNumber";
import { EASE, SPRING, compact, money, scalePoints, smoothPath, useSize } from "../utils";

const PAD_T = 16, PAD_B = 28;

export default function RevenueChart({ data, rangeLabel }) {
  const [ref, { width, height }] = useSize();
  const H = Math.max(height, 220);
  const [hover, setHover] = useState(null);
  const w = Math.max(width, 10);
  const max = Math.max(...data.revenue, ...data.previous) * 1.12;
  const plotH = H - PAD_T - PAD_B;
  const toPts = (vals) => scalePoints(vals, w, plotH, 0, 0, max).map((p) => ({ x: p.x, y: p.y + PAD_T }));
  const cur = toPts(data.revenue);
  const prev = toPts(data.previous);
  const line = smoothPath(cur);
  const area = `${line} L${w},${H - PAD_B} L0,${H - PAD_B} Z`;
  const prevLine = smoothPath(prev);
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const total = data.revenue.reduce((a, b) => a + b, 0);

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left) / r.width) * (cur.length - 1));
    setHover(Math.min(cur.length - 1, Math.max(0, i)));
  };

  const hp = hover != null ? cur[hover] : null;
  const tipLeft = hp ? Math.min(Math.max(hp.x, 70), w - 70) : 0;

  return (
    <Card
      className="revenue"
      title="Revenue"
      subtitle={rangeLabel}
      action={
        <div className="legend">
          <span><i style={{ background: "var(--purple)" }} />This period</span>
          <span><i className="dashed" />Previous</span>
        </div>
      }
    >
      <div className="big-number">
        <AnimatedNumber value={total} prefix="$" />
      </div>
      <div className="chart" ref={ref}>
        {width > 0 && height > 0 && (
          <svg width={w} height={H} onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
            <defs>
              <linearGradient id="rev-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="var(--purple)" stopOpacity="0.45" />
                <stop offset="60%" stopColor="var(--teal)" stopOpacity="0.08" />
                <stop offset="100%" stopColor="var(--teal)" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="rev-stroke" x1="0" x2="1">
                <stop offset="0%" stopColor="var(--purple)" />
                <stop offset="100%" stopColor="var(--teal)" />
              </linearGradient>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="6" result="b" />
                <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>

            {ticks.map((t, i) => {
              const y = PAD_T + plotH * (1 - t);
              return (
                <g key={t}>
                  <motion.line
                    x1={0} x2={w} y1={y} y2={y} className="grid"
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
                    transition={{ duration: 1, delay: 0.1 + i * 0.06, ease: EASE }}
                  />
                  <text x={4} y={y - 6} className="axis">{compact(max * t)}</text>
                </g>
              );
            })}
            {data.dates.map((d, i) =>
              i % 6 === 0 || i === data.dates.length - 1 ? (
                <text key={i} x={cur[i].x} y={H - 8} className="axis" textAnchor={i === 0 ? "start" : i === data.dates.length - 1 ? "end" : "middle"}>{d}</text>
              ) : null
            )}

            <motion.path
              fill="none" stroke="var(--muted)" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="4 6"
              initial={{ opacity: 0, d: prevLine }} animate={{ opacity: 1, d: prevLine }}
              transition={{ duration: 0.9, ease: EASE, opacity: { delay: 0.9 } }}
            />
            <motion.path
              fill="url(#rev-fill)"
              initial={{ opacity: 0, d: area }} animate={{ opacity: 1, d: area }}
              transition={{ duration: 0.9, ease: EASE, opacity: { delay: 0.7, duration: 1 } }}
            />
            <motion.path
              fill="none" stroke="url(#rev-stroke)" strokeWidth="3" strokeLinecap="round" filter="url(#glow)"
              initial={{ pathLength: 0, d: line }} animate={{ pathLength: 1, d: line }}
              transition={{ duration: 0.9, ease: EASE, pathLength: { duration: 1.8, delay: 0.25, ease: EASE } }}
            />

            <AnimatePresence>
              {hp && (
                <motion.g key="cursor" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <motion.line
                    y1={PAD_T} y2={H - PAD_B} className="crosshair"
                    initial={false} animate={{ x1: hp.x, x2: hp.x }} transition={SPRING}
                  />
                  <motion.circle
                    r={6} className="cursor-dot"
                    initial={false} animate={{ cx: hp.x, cy: hp.y }} transition={SPRING}
                  />
                </motion.g>
              )}
            </AnimatePresence>
          </svg>
        )}
        <AnimatePresence>
          {hp && (
            <motion.div
              className="tooltip"
              initial={{ opacity: 0, y: 8, scale: 0.95, x: tipLeft }}
              animate={{ opacity: 1, y: 0, scale: 1, x: tipLeft }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={SPRING}
            >
              <span className="muted small">{data.dates[hover]}</span>
              <strong>{money(data.revenue[hover])}</strong>
              <span className={`small ${data.revenue[hover] >= data.previous[hover] ? "pos" : "neg"}`}>
                vs {money(data.previous[hover])}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Card>
  );
}
