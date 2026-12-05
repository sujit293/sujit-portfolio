import { motion } from "framer-motion";
import type { Aim } from "../data/types";
import { ease, SectionHead } from "./ui";

export default function Aims({ aims }: { aims: Aim[] }) {
  return (
    <section id="aims" className="inverse bg-bg py-24 text-ink md:py-40">
      <div className="wrap">
        <SectionHead n="05" title="What I'm working toward." kicker="Aims" />
        <ol>
          {aims.map((a, i) => (
            <motion.li
              key={a.title}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -12% 0px" }}
              transition={{ duration: 0.8, ease }}
              className="group grid gap-3 border-t border-line/15 py-8 transition-colors last:border-b hover:bg-ink/[0.03] md:grid-cols-12 md:gap-6 md:py-10"
            >
              <span className="font-mono text-xs text-accent md:col-span-1 md:pt-3">0{i + 1}</span>
              <h3 className="display text-3xl transition-transform duration-500 ease-out group-hover:translate-x-2 md:col-span-6 md:text-5xl">{a.title}</h3>
              <p className="max-w-md text-base leading-relaxed text-mute md:col-span-5 md:pt-2">{a.text}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
