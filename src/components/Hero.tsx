import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight, Download, FileText, Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { downloadCv } from "../cv/cv";
import type { Profile } from "../data/types";
import { ease, Github, Linkedin, SplitHeading } from "./ui";

const BARS = Array.from({ length: 64 }, (_, i) => ({
  hi: 0.35 + Math.abs(Math.sin(i * 0.41) * Math.cos(i * 0.17)) * 0.65,
  lo: 0.1 + Math.abs(Math.sin(i * 0.23)) * 0.12,
  t: 2.4 + (i % 7) * 0.31,
  d: -((i * 0.37) % 5),
}));

/** Local time in Nepal, shown in the hero meta row. */
function useNepalTime() {
  const fmt = () => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kathmandu" }).format(new Date());
  const [t, setT] = useState(fmt);
  useEffect(() => { const id = setInterval(() => setT(fmt()), 20000); return () => clearInterval(id); }, []);
  return t;
}

export default function Hero({ p, onViewCv }: { p: Profile; onViewCv: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-8%"]);
  const time = useNepalTime();
  const [first, ...rest] = p.name.split(" ");

  return (
    <section id="top" ref={ref} className="hero-grid relative flex min-h-[100svh] flex-col overflow-hidden pt-16">
      <div className="wrap relative flex flex-1 flex-col">
        <div className="rule mt-6 flex items-center justify-between pt-4">
          <span className="label">{p.location}</span>
          <span className="label tabular-nums">{time} NPT</span>
        </div>

        <div className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-12 lg:gap-6 lg:py-6">
          <motion.div style={{ y: textY }} className="relative z-10 lg:col-span-8">
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 1.5, ease }} className="label mb-6 flex items-center gap-3 !text-ink">
              <span className="h-px w-8 bg-accent" /> {p.headline}
            </motion.p>

            <h1 className="display text-[clamp(4rem,14.5vw,12.5rem)]" aria-label={p.name}>
              <SplitHeading as="h2" text={first} delay={1.45} className="block" />
              <SplitHeading as="h2" text={rest.join(" ")} delay={1.55} className="block pl-[6vw] italic text-accent lg:pl-24" />
            </h1>

            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 1.9, ease }} className="mt-8 max-w-xl text-lg leading-relaxed text-mute md:text-xl">
              I build speech systems: multilingual recognition, text-to-speech and models that keep learning, with a focus on languages like Nepali.
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 2.05, ease }} className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#work" className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-bg transition-transform duration-300 hover:-translate-y-0.5">
                View work <ArrowDownRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </a>
              <button onClick={onViewCv} className="inline-flex items-center gap-2 rounded-full border border-line/25 px-6 py-3 text-sm font-medium transition-colors hover:border-ink"><FileText size={16} strokeWidth={1.6} /> View CV</button>
              <button onClick={downloadCv} className="grid h-12 w-12 place-items-center rounded-full border border-line/25 transition-colors hover:border-ink" aria-label="Download CV" title="Download CV"><Download size={16} strokeWidth={1.6} /></button>
              <span className="ml-1 flex items-center gap-1 text-mute">
                <a href={p.github} target="_blank" rel="noopener noreferrer" className="grid h-10 w-10 place-items-center transition-colors hover:text-accent" aria-label="GitHub"><Github size={18} strokeWidth={1.6} /></a>
                <a href={p.linkedin} target="_blank" rel="noopener noreferrer" className="grid h-10 w-10 place-items-center transition-colors hover:text-accent" aria-label="LinkedIn"><Linkedin size={18} strokeWidth={1.6} /></a>
                <a href={`mailto:${p.email}`} className="grid h-10 w-10 place-items-center transition-colors hover:text-accent" aria-label="Email"><Mail size={18} strokeWidth={1.6} /></a>
              </span>
            </motion.div>
          </motion.div>

          <motion.figure
            initial={{ clipPath: "inset(100% 0 0 0)" }}
            animate={{ clipPath: "inset(0% 0 0 0)" }}
            transition={{ duration: 1.3, delay: 1.35, ease }}
            className="relative mx-auto w-full max-w-[22rem] lg:col-span-4 lg:mx-0 lg:mt-14 lg:max-w-none"
          >
            <div className="relative aspect-[4/5] overflow-hidden bg-raise">
              <motion.img src="/portrait.jpg" alt={`Portrait of ${p.name}`} width={960} height={1200} fetchPriority="high" style={{ y: imgY }} className="absolute inset-x-0 -top-[6%] h-[112%] w-full object-cover object-[50%_22%]" />
            </div>
            <figcaption className="label mt-3 flex justify-between"><span>{p.name}</span><span>Fig. 01</span></figcaption>
          </motion.figure>
        </div>
      </div>

      {/* waveform strip */}
      <div className="pointer-events-none relative h-16 select-none overflow-hidden" aria-hidden="true">
        <div className="wrap flex h-full items-end gap-[3px]">
          {BARS.map((b, i) => (
            <span key={i} className="bar block min-w-px flex-1 bg-ink/20" style={{ height: "100%", ["--hi" as string]: b.hi, ["--lo" as string]: b.lo, ["--t" as string]: `${b.t}s`, animationDelay: `${b.d}s` }} />
          ))}
        </div>
      </div>

      <Marquee items={[...p.focus, ...p.tools]} />
    </section>
  );
}

function Marquee({ items }: { items: string[] }) {
  const row = (
    <ul className="flex shrink-0 items-center" aria-hidden="true">
      {items.map((t, i) => (
        <li key={i} className="flex items-center whitespace-nowrap px-6 font-display text-3xl italic md:text-4xl">
          {t}<span className="ml-12 text-accent not-italic">✶</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="border-y border-line/15 py-4" role="presentation">
      <p className="sr-only">Focus areas: {items.join(", ")}</p>
      <div className="marquee flex w-max">{row}{row}</div>
    </div>
  );
}
