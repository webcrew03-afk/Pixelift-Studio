import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Card from "./Card";
import AnimatedNumber from "./AnimatedNumber";
import { IconBag, IconMail, IconStar } from "./Icons";
import { randomEvent } from "../data";
import { timeAgo } from "../utils";

const ICONS = { sale: IconBag, signup: IconMail, review: IconStar };

export default function LiveFeed() {
  const [items, setItems] = useState(() => Array.from({ length: 5 }, (_, i) => ({ ...randomEvent(), at: Date.now() - (i + 1) * 17000 })));
  const [now, setNow] = useState(Date.now());
  const [paused, setPaused] = useState(false);
  const [earned, setEarned] = useState(0);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const add = setInterval(() => {
      if (pausedRef.current) return;
      const e = randomEvent();
      setItems((list) => [e, ...list].slice(0, 6));
      if (e.amount) setEarned((v) => v + e.amount);
    }, 2800);
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => { clearInterval(add); clearInterval(tick); };
  }, []);

  return (
    <Card
      className="feed"
      title="Live activity"
      subtitle={paused ? "Paused — move away to resume" : "Hover to pause"}
      action={<span className="live"><i />LIVE</span>}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="feed-total">
        <span className="muted small">Earned this session</span>
        <AnimatedNumber value={earned} prefix="+$" duration={0.8} className="pos" />
      </div>
      <motion.ul layout className="feed-list">
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((e) => {
            const Icon = ICONS[e.type];
            return (
              <motion.li
                key={e.id}
                layout
                initial={{ opacity: 0, y: -24, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.94, transition: { duration: 0.25 } }}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className={`feed-item ${e.type}`}
              >
                <span className="feed-icon"><Icon width={16} height={16} /></span>
                <div className="feed-body">
                  <p><b>{e.name}</b> {e.text}</p>
                  <span className="muted small">{e.city} · {timeAgo(e.at, now)}</span>
                </div>
                {e.amount && <span className="feed-amt">+${e.amount}</span>}
              </motion.li>
            );
          })}
        </AnimatePresence>
      </motion.ul>
    </Card>
  );
}
