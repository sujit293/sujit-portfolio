import { ArrowUpRight, Download, FileText } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { downloadCv } from "../cv/cv";
import type { Profile } from "../data/types";
import { Github, Linkedin, Reveal, SplitHeading } from "./ui";

type Status = { state: "idle" | "sending" | "ok" | "err"; msg: string };
const field = "w-full border-0 border-b border-line/25 bg-transparent py-3 text-base outline-none transition-colors placeholder:text-mute focus:border-accent";

export default function Contact({ p, onViewCv }: { p: Profile; onViewCv: () => void }) {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<Status>({ state: "idle", msg: "" });
  const set = (k: keyof typeof form) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault();
    setStatus({ state: "sending", msg: "" });
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || "Something went wrong.");
      setStatus({ state: "ok", msg: "Thank you, your message was sent." });
      setForm({ name: "", email: "", message: "" });
    } catch (err) {
      const m = err instanceof Error ? err.message : "";
      setStatus({ state: "err", msg: m === "Failed to fetch" ? "The server isn't running. Start it with: bun server/index.js" : m });
    }
  }

  return (
    <section id="contact" className="inverse bg-bg py-24 text-ink md:py-40">
      <div className="wrap">
        <div className="rule flex pt-4"><span className="label">08 — Contact</span></div>
        <SplitHeading text="Let's build something." className="display mt-8 text-[clamp(3rem,10vw,9rem)]" />

        <div className="mt-14 grid gap-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <p className="max-w-md text-lg leading-relaxed text-mute">A research idea, a speech project, or just a hello. I read everything.</p>
            <a href={`mailto:${p.email}`} className="group mt-8 inline-flex items-center gap-3 break-all font-display text-3xl italic transition-colors hover:text-accent md:text-5xl">
              {p.email}
              <ArrowUpRight className="shrink-0 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" size={32} strokeWidth={1.4} />
            </a>
            <div className="mt-10 flex flex-wrap gap-3">
              <button onClick={onViewCv} className="inline-flex items-center gap-2 rounded-full border border-line/30 px-5 py-2.5 text-sm transition-colors hover:border-ink"><FileText size={16} strokeWidth={1.6} /> View CV</button>
              <button onClick={downloadCv} className="inline-flex items-center gap-2 rounded-full border border-line/30 px-5 py-2.5 text-sm transition-colors hover:border-ink"><Download size={16} strokeWidth={1.6} /> Download CV</button>
            </div>
            <div className="mt-8 flex gap-6 text-sm">
              <a href={p.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-mute transition-colors hover:text-accent"><Github size={16} strokeWidth={1.6} /> GitHub</a>
              <a href={p.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-mute transition-colors hover:text-accent"><Linkedin size={16} strokeWidth={1.6} /> LinkedIn</a>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-5 lg:col-start-8">
            <form onSubmit={submit} className="space-y-6" noValidate={false}>
              <label className="block"><span className="label">Name</span><input required maxLength={100} autoComplete="name" value={form.name} onChange={set("name")} className={field} placeholder="Your name" /></label>
              <label className="block"><span className="label">Email</span><input required type="email" maxLength={200} autoComplete="email" value={form.email} onChange={set("email")} className={field} placeholder="you@example.com" /></label>
              <label className="block"><span className="label">Message</span><textarea required rows={4} maxLength={2000} value={form.message} onChange={set("message")} className={`${field} resize-none`} placeholder="What are you working on?" /></label>
              <button disabled={status.state === "sending"} className="inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 text-sm font-medium text-onaccent transition-transform duration-300 hover:-translate-y-0.5 disabled:opacity-60">
                {status.state === "sending" ? "Sending…" : "Send message"} <ArrowUpRight size={16} />
              </button>
              <p role="status" className={`min-h-6 text-sm ${status.state === "err" ? "text-accent" : "text-mute"}`}>{status.msg}</p>
            </form>
          </Reveal>
        </div>

        <footer className="mt-24 flex flex-col justify-between gap-3 border-t border-line/15 pt-6 text-sm text-mute sm:flex-row">
          <span>© {new Date().getFullYear()} {p.name}. {p.location}.</span>
          <a href="#top" className="transition-colors hover:text-accent">Back to top ↑</a>
        </footer>
      </div>
    </section>
  );
}
