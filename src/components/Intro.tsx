import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { ease } from "./ui";

/** One-time entrance: a curtain that lifts to reveal the page. Skipped on repeat visits and for reduced motion. */
export default function Intro({ name }: { name: string }) {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(() => {
    try { return !sessionStorage.getItem("intro"); } catch { return true; }
  });

  useEffect(() => {
    if (!show) return;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => {
      setShow(false);
      try { sessionStorage.setItem("intro", "1"); } catch { /* ignore */ }
    }, reduce ? 0 : 1500);
    return () => { clearTimeout(t); document.body.style.overflow = ""; };
  }, [show, reduce]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="inverse fixed inset-0 z-[100] flex items-end bg-bg text-ink"
          exit={{ y: "-100%" }}
          transition={{ duration: 0.9, ease }}
          aria-hidden="true"
        >
          <div className="wrap pb-10">
            <motion.p initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.9, delay: 0.15, ease }} className="display text-[clamp(3rem,10vw,8rem)]">
              {name}
            </motion.p>
            <motion.div className="mt-4 h-px origin-left bg-accent" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.1, delay: 0.2, ease }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
