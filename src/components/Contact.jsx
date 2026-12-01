import { useState } from "react";

export default function Contact({ profile }) {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState({ state: "idle", msg: "" });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setStatus({ state: "sending", msg: "" });
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || "Something went wrong.");
      setStatus({ state: "ok", msg: "Thank you! Your message was sent." });
      setForm({ name: "", email: "", message: "" });
    } catch (err) {
      setStatus({
        state: "err",
        msg: err.message === "Failed to fetch" ? "The server isn't running. Start it with: npm run server" : err.message,
      });
    }
  }

  return (
    <section id="contact" className="section contact">
      <div className="contact-card reveal">
        <svg className="plane" viewBox="0 0 120 80" aria-hidden="true"><path d="M4 40 L116 6 L84 74 L58 50Z" /><path className="fold" d="M58 50 L116 6 L50 62Z" /></svg>
        <h2 className="title"><span className="hand-accent">let's talk</span> Get in touch</h2>
        <p>Have a research idea, a project, or just want to say namaste? Send me a note.</p>
        <form className="form" onSubmit={submit}>
          <div className="row">
            <input required maxLength={100} placeholder="Your name" value={form.name} onChange={set("name")} />
            <input required type="email" maxLength={200} placeholder="Your email" value={form.email} onChange={set("email")} />
          </div>
          <textarea required maxLength={2000} rows={4} placeholder="Your message" value={form.message} onChange={set("message")} />
          <button className="btn primary" disabled={status.state === "sending"}>
            {status.state === "sending" ? "Sending…" : "✉️ Send message"}
          </button>
          {status.msg && <p className={`status ${status.state}`} role="status">{status.msg}</p>}
        </form>
        <div className="cta">
          <a className="btn ghost" href={`mailto:${profile.email}`}>{profile.email}</a>
          <a className="btn ghost" href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a className="btn ghost" href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        </div>
      </div>
    </section>
  );
}
