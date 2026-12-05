import { AnimatePresence, motion } from "framer-motion";
import { FileText, Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Theme } from "../hooks/useTheme";
import { ease } from "./ui";

export const LINKS = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "work", label: "Work" },
  { id: "research", label: "Research" },
  { id: "aims", label: "Aims" },
  { id: "journey", label: "Journey" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

export default function Nav({ theme, onToggle, onViewCv }: { theme: Theme; onToggle: () => void; onViewCv: () => void }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // highlight the section currently in the middle of the viewport
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    LINKS.forEach((l) => { const el = document.getElementById(l.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  const ThemeIcon = theme === "dark" ? Sun : Moon;

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${solid ? "border-b border-line/10 bg-bg/85 backdrop-blur-md" : ""}`}>
      <nav className="wrap flex h-16 items-center justify-between" aria-label="Primary">
        <a href="#top" className="font-display text-2xl leading-none tracking-tight" aria-label="Sujit Pangeni, back to top">
          Sujit<span className="text-accent">.</span>
        </a>

        <ul className="hidden items-center gap-5 xl:gap-7 lg:flex">
          {LINKS.map((l, i) => (
            <li key={l.id}>
              <a href={`#${l.id}`} className={`group relative flex items-baseline gap-1 text-[13px] transition-colors ${active === l.id ? "text-ink" : "text-mute hover:text-ink"}`}>
                <span className="font-mono text-[10px] text-accent">0{i + 1}</span>
                {l.label}
                <span className={`absolute -bottom-1 left-0 h-px w-full origin-left bg-ink transition-transform duration-300 ease-out ${active === l.id ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`} />
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1">
          <button onClick={onViewCv} className="mr-1 inline-flex h-9 items-center gap-2 rounded-full border border-line/25 px-4 text-[13px] font-medium transition-colors hover:border-ink"><FileText size={14} strokeWidth={1.7} /> CV</button>
          <button onClick={onToggle} className="grid h-10 w-10 place-items-center rounded-full text-mute transition-colors hover:text-ink" aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>
            <ThemeIcon size={18} strokeWidth={1.6} />
          </button>
          <button onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded-full lg:hidden" aria-label="Open menu" aria-expanded={open}>
            <Menu size={20} strokeWidth={1.6} />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex flex-col bg-bg px-5 pb-8 lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease }}
            role="dialog"
            aria-label="Menu"
          >
            <div className="flex h-16 items-center justify-between">
              <span className="label">Menu</span>
              <button onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center" aria-label="Close menu"><X size={20} strokeWidth={1.6} /></button>
            </div>
            <ul className="mt-2 flex flex-1 flex-col justify-center">
              {LINKS.map((l, i) => (
                <motion.li key={l.id} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 + i * 0.05, duration: 0.6, ease }}>
                  <a href={`#${l.id}`} onClick={() => setOpen(false)} className="display flex items-baseline gap-4 border-b border-line/10 py-2 text-4xl">
                    <span className="font-mono text-xs text-accent">0{i + 1}</span>
                    {l.label}
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
