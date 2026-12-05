import { motion } from "framer-motion";
import type { SkillGroup } from "../data/types";
import { ease, SectionHead } from "./ui";

export default function Skills({ groups }: { groups: SkillGroup[] }) {
  return (
    <section id="skills" className="py-24 md:py-40">
      <div className="wrap">
        <SectionHead n="07" title="Tools I reach for." kicker="Skills" />
        <div className="grid border-l border-t border-line/15 md:grid-cols-2 lg:grid-cols-3">
          {groups.map((g, i) => (
            <motion.div
              key={g.group}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -8% 0px" }}
              transition={{ duration: 0.7, delay: (i % 3) * 0.06, ease }}
              className="group border-b border-r border-line/15 p-6 transition-colors hover:bg-ink/[0.03] md:p-8"
            >
              <div className="flex items-baseline justify-between">
                <h3 className="display text-3xl md:text-4xl">{g.group}</h3>
                <span className="font-mono text-[10px] text-mute">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <ul className="mt-5 flex flex-wrap gap-1.5">
                {g.items.map((s) => (
                  <li key={s} className="rounded-full border border-line/20 px-3 py-1 text-[13px] transition-colors group-hover:border-line/40">{s}</li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
