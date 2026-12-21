import { useEffect } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { EASE } from "../utils";

/** Counts smoothly from its previous value to the new one. */
export default function AnimatedNumber({ value, prefix = "", suffix = "", decimals = 0, duration = 1.3, className }) {
  const mv = useMotionValue(0);
  const reduce = useReducedMotion();
  const text = useTransform(
    mv,
    (v) => prefix + v.toLocaleString("en", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix
  );
  useEffect(() => {
    const controls = animate(mv, value, { duration: reduce ? 0 : duration, ease: EASE });
    return () => controls.stop();
  }, [value, duration, reduce, mv]);
  return <motion.span className={className}>{text}</motion.span>;
}
