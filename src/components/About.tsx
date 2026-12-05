import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";
import type { Profile } from "../data/types";
import { Reveal, SectionHead } from "./ui";

/** Paragraph whose words darken as the reader scrolls through it. */
function Word({ w, range, progress }: { w: string; range: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return <motion.span style={{ opacity }}>{w} </motion.span>;
}

export default function About({ p }: { p: Profile }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.55"] });
  const town = p.hometown.split(",")[0];
  const edu = p.education[0];
  const job = p.experience[0];
  const text = `I'm ${p.name}, ${job ? `a ${job.role} at ${job.org.replace(/ Pvt\. Ltd\.$/, "")}` : "an AI engineer"} in ${p.location.split(",")[0]}, originally from ${town}. ${edu ? `I graduated from ${edu.school} with a ${edu.degree.replace(/ \(.*\)/, "")} in ${edu.branch.replace(/ \(.*\)/, "")}. ` : ""}I care about turning research into tools people actually use, from medical imaging to speech models and language technology for Nepali, a language modern AI still under-serves.`;
  const words = text.split(" ");

  const facts: [string, string][] = [
    ["Based in", p.location],
    ["From", p.hometown],
    ["Education", `${p.education[0]?.school ?? ""}${p.education[0]?.gpa ? `, CGPA ${p.education[0].gpa}` : ""}`],
    ["Working at", p.experience[0]?.org ?? ""],
    ["Focus", p.focus.join(", ")],
  ];

  return (
    <section id="about" className="py-24 md:py-40">
      <div className="wrap">
        <SectionHead n="01" title="A small world, a big language gap." kicker="About" />
        <div className="grid gap-12 lg:grid-cols-12">
          <p ref={ref} className="display text-[clamp(1.7rem,3.6vw,3rem)] !leading-[1.18] lg:col-span-8">
            {words.map((w, i) => <Word key={i} w={w} progress={scrollYProgress} range={[i / words.length, Math.min(1, (i + 3) / words.length)]} />)}
          </p>
          <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.1}>
            <dl className="border-t border-line/15">
              {facts.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-4 border-b border-line/15 py-3.5 text-sm">
                  <dt className="label pt-0.5">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
