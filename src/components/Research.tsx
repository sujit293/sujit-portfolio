import { Award } from "lucide-react";
import type { Publication } from "../data/types";
import { Reveal, SectionHead } from "./ui";

export default function Research({ publications, interests, achievements }: { publications: Publication[]; interests: string[]; achievements: string[] }) {
  return (
    <section id="research" className="bg-raise py-24 md:py-40">
      <div className="wrap">
        <SectionHead n="04" title="Research and recognition." kicker="Research" />

        <ul>
          {publications.map((p) => (
            <li key={p.title} className="grid gap-4 border-t border-line/15 py-8 md:grid-cols-12 md:gap-6 md:py-10">
              <Reveal className="md:col-span-3">
                <p className="label">{p.venue}{p.year ? `, ${p.year}` : ""}</p>
                {p.award && (
                  <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-accent/40 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.1em] text-accent">
                    <Award size={13} strokeWidth={1.6} /> {p.award}
                  </p>
                )}
              </Reveal>
              <Reveal delay={0.06} className="md:col-span-9">
                <h3 className="display text-3xl md:text-5xl">{p.title}</h3>
                <p className="mt-3 text-mute">{p.domain}{p.note ? `. ${p.note}` : ""}</p>
                {p.authors && <p className="mt-2 text-mute">{p.authors}</p>}
                {(p.doi || p.url) && (
                  <a href={p.doi ? `https://doi.org/${p.doi}` : p.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block border-b border-accent text-sm transition-colors hover:text-accent">
                    {p.doi ? `DOI ${p.doi}` : "Read the paper"}
                  </a>
                )}
              </Reveal>
            </li>
          ))}
        </ul>

        <div className="grid gap-10 border-t border-line/15 pt-10 md:grid-cols-12 md:gap-6">
          <Reveal className="md:col-span-3"><p className="label">Research interests</p></Reveal>
          <Reveal delay={0.06} className="md:col-span-9">
            <ul className="flex flex-wrap gap-2">
              {interests.map((i) => <li key={i} className="rounded-full border border-line/20 px-4 py-1.5 text-sm">{i}</li>)}
            </ul>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-10 border-y border-line/15 py-10 md:grid-cols-12 md:gap-6">
          <Reveal className="md:col-span-3"><p className="label">Achievements</p></Reveal>
          <Reveal delay={0.06} className="md:col-span-9">
            <ul className="space-y-3 text-[15px] leading-relaxed">
              {achievements.map((a) => (
                <li key={a} className="relative pl-5 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-3 before:bg-accent">{a}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
