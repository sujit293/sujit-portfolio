import { motion, useScroll, useTransform } from "framer-motion";
import { Briefcase, FlaskConical, GraduationCap, Mountain, Sparkles, Sprout, type LucideIcon } from "lucide-react";
import { useRef } from "react";
import type { Stop } from "../data/types";
import { Reveal, SectionHead } from "./ui";

const ICONS: Record<string, LucideIcon> = { "🏔️": Mountain, "🎓": GraduationCap, "🔬": FlaskConical, "💼": Briefcase, "🌱": Sprout, "✨": Sparkles };

export default function Journey({ stops }: { stops: Stop[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.7", "end 0.6"] });
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section id="journey" className="py-24 md:py-40">
      <div className="wrap">
        <SectionHead n="06" title="How I got here." kicker="Journey" />
        <ol ref={ref} className="relative ml-2 md:ml-0">
          <span className="absolute bottom-0 left-[15px] top-0 w-px bg-line/15 md:left-[calc(25%-1px)]" aria-hidden="true" />
          <motion.span style={{ scaleY }} className="absolute bottom-0 left-[15px] top-0 w-px origin-top bg-accent md:left-[calc(25%-1px)]" aria-hidden="true" />
          {stops.map((s, i) => {
            const Icon = ICONS[s.icon] ?? Sparkles;
            return (
              <li key={s.title} className="relative grid gap-2 pb-14 pl-12 last:pb-0 md:grid-cols-4 md:gap-8 md:pl-0">
                <Reveal className="md:pr-10 md:text-right">
                  <span className="label">Step 0{i + 1}</span>
                </Reveal>
                <span className="absolute left-0 top-[-5px] grid h-8 w-8 place-items-center rounded-full border border-line/20 bg-bg text-accent md:left-[calc(25%-16px)]" aria-hidden="true">
                  <Icon size={15} strokeWidth={1.6} />
                </span>
                <Reveal delay={0.08} className="md:col-span-3 md:pl-10">
                  <h3 className={`display text-3xl md:text-4xl ${s.next ? "italic text-accent" : ""}`}>{s.title}</h3>
                  <p className="mt-3 max-w-lg leading-relaxed text-mute">{s.text}</p>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
