const ICONS = {
  heart: <><path className="il" d="M18 52 h22 l8-18 12 36 10-26 6 8 h26" /><path className="ih" d="M60 82 C30 64 26 40 42 32 c8-4 14 0 18 8 c4-8 10-12 18-8 c16 8 12 32 -18 50Z" fill="none" /></>,
  speech: <><path className="il" d="M30 30 h60 a8 8 0 0 1 8 8 v26 a8 8 0 0 1 -8 8 H56 l-14 12 v-12 H30 a8 8 0 0 1 -8 -8 V38 a8 8 0 0 1 8 -8Z" fill="none" /><text x="60" y="60" textAnchor="middle" className="it">नेपाली</text></>,
  sprout: <><path className="il" d="M60 86 V50" /><path className="ih" d="M60 52 C40 52 30 38 32 24 C48 24 60 34 60 52Z" /><path className="ih" d="M60 60 C76 60 88 48 88 34 C72 34 60 44 60 60Z" /><path className="il" d="M40 86 h40" /></>,
  bulb: <><path className="il" d="M60 20 a20 20 0 0 1 12 36 v8 h-24 v-8 a20 20 0 0 1 12 -36Z" fill="none" /><path className="il" d="M50 72 h20 M53 80 h14" /><path className="ih" d="M30 30 l-8-6 M90 30 l8-6 M26 50 h-10 M94 50 h10" fill="none" /></>,
};

export default function Aims({ aims }) {
  return (
    <section id="aims" className="section">
      <h2 className="title center reveal"><span className="hand-accent">what drives me</span> My aims</h2>
      <div className="aims">
        {aims.map((a) => (
          <article className="aim reveal" key={a.title}>
            <svg viewBox="0 0 120 100" aria-hidden="true"><circle className="ib" cx="60" cy="50" r="42" />{ICONS[a.icon]}</svg>
            <h3>{a.title}</h3>
            <p>{a.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
