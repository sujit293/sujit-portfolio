import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import type { Project } from "../data/types";
import { VoiceCollectionArt } from "./ProjectArt";
import { ease, SectionHead } from "./ui";

const FILTERS: { id: "all" | Project["cat"]; label: string }[] = [
  { id: "all", label: "All" },
  { id: "speech", label: "Speech" },
  { id: "health", label: "Health" },
  { id: "nlp", label: "Language" },
  { id: "ml", label: "ML" },
];

export default function Work({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [openId, setOpenId] = useState<number | null>(null);

  // major projects first, then the rest in the order they were added
  const ordered = useMemo(() => [...projects].sort((a, b) => Number(!!b.featured) - Number(!!a.featured)), [projects]);
  const shown = ordered.filter((p) => filter === "all" || p.cat === filter);

  return (
    <section id="work" className="py-24 md:py-40">
      <div className="wrap">
        <SectionHead n="03" title="Selected projects." kicker="Work" />

        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter projects">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => { setFilter(f.id); setOpenId(null); }}
              aria-pressed={filter === f.id}
              className={`rounded-full border px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${filter === f.id ? "border-ink bg-ink text-bg" : "border-line/20 text-mute hover:border-ink hover:text-ink"}`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <LayoutGroup>
          <motion.ul layout className="border-t border-line/15">
            <AnimatePresence initial={false} mode="popLayout">
              {shown.map((p, i) => {
                const open = openId === p.id;
                return (
                  <motion.li key={p.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease }} className="border-b border-line/15">
                    <button
                      onClick={() => setOpenId(open ? null : p.id)}
                      aria-expanded={open}
                      className="group grid w-full grid-cols-[2.2rem_1fr_auto] items-baseline gap-x-4 py-6 text-left md:grid-cols-[3rem_1fr_12rem_auto] md:py-7"
                    >
                      <span className="font-mono text-xs text-mute">{String(i + 1).padStart(2, "0")}</span>
                      <span className={`display text-3xl transition-all duration-500 ease-out md:text-5xl ${open ? "text-accent" : "group-hover:translate-x-2"}`}>
                        {p.title}
                        {p.company && <span className="ml-3 align-middle font-mono text-[10px] uppercase tracking-[0.14em] text-mute" style={{ fontFamily: "var(--mono, 'JetBrains Mono', monospace)" }}>Company project</span>}
                        {p.featured && <span className="ml-3 align-middle font-mono text-[10px] uppercase tracking-[0.14em] text-accent not-italic" style={{ fontFamily: "var(--mono, 'JetBrains Mono', monospace)" }}>Featured</span>}
                      </span>
                      <span className="label hidden md:block">{p.tag}</span>
                      <span className="flex items-center gap-2 self-center">
                        <span className="hidden font-mono text-[10px] uppercase tracking-[0.12em] text-mute lg:inline">{open ? "Hide details" : "View details"}</span>
                        <Plus size={20} strokeWidth={1.5} className={`text-mute transition-transform duration-500 ease-out ${open ? "rotate-[135deg] text-accent" : "group-hover:text-ink"}`} />
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease }} className="overflow-hidden">
                          <div className="grid gap-5 pb-8 md:grid-cols-[3rem_1fr_12rem] md:gap-x-4">
                            <div className="md:col-start-2">
                              {(p.company || p.categories) && (
                                <p className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[11px] uppercase tracking-[0.12em]">
                                  {p.company && <span className="rounded-full bg-accent px-3 py-1 text-onaccent">Company project</span>}
                                  {p.categories?.map((c) => <span key={c} className="text-mute">{c}</span>)}
                                </p>
                              )}
                              {p.description ? (
                                <div className="max-w-xl space-y-3 text-base leading-relaxed">{p.description.map((d) => <p key={d}>{d}</p>)}</div>
                              ) : (
                                <p className="max-w-xl text-base leading-relaxed">{p.text}</p>
                              )}
                              {p.paper && <p className="mt-3 max-w-xl text-sm italic leading-relaxed text-mute">Research title: {p.paper}</p>}

                              {p.art === "voice-collection" && <div className="mt-6"><VoiceCollectionArt /></div>}

                              {p.architecture && (
                                <div className="mt-8 max-w-2xl">
                                  <p className="label mb-3">Technical architecture</p>
                                  <dl className="grid gap-x-8 gap-y-3 border-t border-line/15 pt-4 sm:grid-cols-2">
                                    {p.architecture.map((a) => (
                                      <div key={a.label}><dt className="label">{a.label}</dt><dd className="mt-0.5 text-[15px]">{a.value}</dd></div>
                                    ))}
                                  </dl>
                                </div>
                              )}

                              {p.bullets && (
                                <div className="mt-8">
                                  {p.company && <p className="label mb-3">My contributions</p>}
                                  {p.company ? (
                                    <ol className="max-w-2xl space-y-3 text-[15px] leading-relaxed">
                                      {p.bullets.map((b, n) => (
                                        <li key={b} className="grid grid-cols-[1.75rem_1fr] gap-x-2"><span className="font-mono text-xs text-accent">{String(n + 1).padStart(2, "0")}</span><span>{b}</span></li>
                                      ))}
                                    </ol>
                                  ) : (
                                    <ul className="mt-4 grid max-w-2xl gap-x-8 gap-y-2 text-[15px] leading-relaxed text-mute sm:grid-cols-2">
                                      {p.bullets.map((b) => <li key={b} className="relative pl-4 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-2 before:bg-accent">{b}</li>)}
                                    </ul>
                                  )}
                                </div>
                              )}

                              {p.impact && (
                                <div className="mt-8 max-w-2xl border-l-2 border-accent pl-4">
                                  <p className="label mb-1">Project impact</p>
                                  <p className="text-[15px] leading-relaxed">{p.impact}</p>
                                </div>
                              )}
                            </div>
                            <ul className="flex flex-wrap content-start gap-1.5 md:col-start-3">
                              {p.stack.map((s) => <li key={s} className="rounded-full border border-line/20 px-3 py-1 font-mono text-[11px]">{s}</li>)}
                            </ul>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </motion.ul>
        </LayoutGroup>
      </div>
    </section>
  );
}
