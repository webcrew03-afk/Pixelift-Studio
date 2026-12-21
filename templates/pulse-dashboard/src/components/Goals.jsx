import { motion } from "framer-motion";
import Card from "./Card";
import AnimatedNumber from "./AnimatedNumber";
import { EASE } from "../utils";

const R = 26, C = 2 * Math.PI * R;

export default function Goals({ goals }) {
  return (
    <Card title="Goals" subtitle="This month">
      <div className="goals">
        {goals.map((g, i) => (
          <div className="goal" key={g.label}>
            <div className="ring">
              <svg viewBox="0 0 64 64">
                <circle cx="32" cy="32" r={R} className="ring-bg" />
                <motion.circle
                  cx="32" cy="32" r={R} fill="none" stroke={g.color} strokeWidth="6" strokeLinecap="round"
                  strokeDasharray={C}
                  style={{ rotate: -90, transformOrigin: "32px 32px" }}
                  initial={{ strokeDashoffset: C }}
                  animate={{ strokeDashoffset: C * (1 - g.value) }}
                  transition={{ duration: 1.6, ease: EASE, delay: 0.5 + i * 0.15 }}
                />
              </svg>
              <AnimatePercent value={g.value * 100} />
            </div>
            <span className="small">{g.label}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function AnimatePercent({ value }) {
  return <AnimatedNumber className="ring-label" value={value} suffix="%" duration={1.6} />;
}
