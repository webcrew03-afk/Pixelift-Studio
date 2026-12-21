import { AnimatePresence, motion } from "framer-motion";
import { IconCheck } from "./Icons";

export default function Toast({ toast }) {
  return (
    <div className="toasts">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className="toast"
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
          >
            <span className="toast-icon"><IconCheck width={14} height={14} /></span>
            {toast.text}
            <motion.i className="toast-bar" initial={{ scaleX: 1 }} animate={{ scaleX: 0 }} transition={{ duration: 2.6, ease: "linear" }} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
