import { motion } from "framer-motion";
import AnimatedNumber from "./AnimatedNumber";
import { cardVariants } from "./Card";
import { IconArrowDown, IconArrowUp } from "./Icons";
import { EASE, scalePoints, smoothPath } from "../utils";

const W = 140, H = 44;

export default function KpiCard({ kpi, index }) {
  const pts = scalePoints(kpi.spark, W, H, 4);
  const line = smoothPath(pts);
  const area = `${line} L${W},${H} L0,${H} Z`;
  const up = kpi.delta >= 0;
  const gid = `spark-${kpi.id}`;

  return (
    <motion.article
      className="card kpi"
      variants={cardVariants}
      whileHover={{ y: -4, transition: { type: "spring", stiffness: 400, damping: 25 } }}
      style={{ "--accent": kpi.color }}
    >
      <div className="kpi-top">
        <span className="kpi-label"><i className="dot" />{kpi.label}</span>
        <motion.span
          key={up ? "up" : "down"}
          className={`delta ${up ? "up" : "down"}`}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 20, delay: 0.3 + index * 0.05 }}
        >
          {up ? <IconArrowUp width={12} height={12} /> : <IconArrowDown width={12} height={12} />}
          <AnimatedNumber value={Math.abs(kpi.delta)} decimals={1} suffix="%" duration={1} />
        </motion.span>
      </div>
      <AnimatedNumber className="kpi-value" value={kpi.value} prefix={kpi.prefix} suffix={kpi.suffix} decimals={kpi.decimals} />
      <svg className="spark" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={kpi.color} stopOpacity="0.35" />
            <stop offset="100%" stopColor={kpi.color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.path
          fill={`url(#${gid})`}
          initial={{ opacity: 0, d: area }}
          animate={{ opacity: 1, d: area }}
          transition={{ duration: 0.9, ease: EASE, opacity: { delay: 0.6 + index * 0.08, duration: 0.8 } }}
        />
        <motion.path
          fill="none"
          stroke={kpi.color}
          strokeWidth="2"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0, d: line }}
          animate={{ pathLength: 1, d: line }}
          transition={{ duration: 0.9, ease: EASE, pathLength: { duration: 1.4, delay: 0.3 + index * 0.08, ease: EASE } }}
        />
      </svg>
    </motion.article>
  );
}
