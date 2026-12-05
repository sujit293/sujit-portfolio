import { fmtMonth, fmtRange } from "../data/format";
import type { Education, Experience as Job } from "../data/types";
import { Reveal, SectionHead } from "./ui";

export default function Experience({ jobs, education }: { jobs: Job[]; education: Education[] }) {
  return (
    <section id="experience" className="bg-raise py-24 md:py-40">
      <div className="wrap">
        <SectionHead n="02" title="Where I've worked and studied." kicker="Experience" />

        <ol>
          {jobs.map((j) => (
            <li key={`${j.role}-${j.start}`} className="grid gap-4 border-t border-line/15 py-8 md:grid-cols-12 md:gap-6 md:py-10">
              <Reveal className="md:col-span-3">
                <p className="label">{fmtRange(j.start, j.end)}</p>
                {j.end === null && <p className="mt-2 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-accent"><span className="h-1.5 w-1.5 rounded-full bg-accent" />Current</p>}
              </Reveal>
              <Reveal delay={0.06} className="md:col-span-9">
                <h3 className="display text-3xl md:text-4xl">{j.role}</h3>
                <p className="mt-2 text-mute">{j.org}, {j.location}{j.type ? ` · ${j.type}` : ""}</p>
                {j.summary && <p className="mt-4 max-w-2xl leading-relaxed">{j.summary}</p>}
                {j.bullets && (
                  <ul className="mt-5 grid max-w-3xl gap-x-10 gap-y-2.5 text-[15px] leading-relaxed text-mute md:grid-cols-2">
                    {j.bullets.map((b) => (
                      <li key={b} className="relative pl-4 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-2 before:bg-accent">{b}</li>
                    ))}
                  </ul>
                )}
              </Reveal>
            </li>
          ))}

          {education.map((e) => (
            <li key={e.school} className="grid gap-4 border-y border-line/15 py-8 md:grid-cols-12 md:gap-6 md:py-10">
              <Reveal className="md:col-span-3">
                <p className="label">Graduated {fmtMonth(e.graduated)}</p>
              </Reveal>
              <Reveal delay={0.06} className="md:col-span-9">
                <h3 className="display text-3xl md:text-4xl">{e.school}</h3>
                <p className="mt-2 text-mute">{e.degree}, {e.branch}</p>
                <p className="text-mute">{e.location}</p>
                {e.gpa && <p className="mt-4"><span className="label mr-3">CGPA</span><span className="display text-3xl text-accent">{e.gpa}</span></p>}
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
