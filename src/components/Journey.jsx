export default function Journey({ stops }) {
  return (
    <section id="journey" className="section">
      <h2 className="title center reveal"><span className="hand-accent">the path so far</span> Journey</h2>
      <div className="trail">
        <svg className="trail-path" viewBox="0 0 40 1000" preserveAspectRatio="none" aria-hidden="true"><path d="M20 0 C40 120 0 240 20 360 S40 600 20 720 S0 900 20 1000" /></svg>
        {stops.map((s) => (
          <div className={`stop reveal ${s.next ? "next" : ""}`} key={s.title}>
            <span className="dot">{s.icon}</span>
            <div><h3>{s.title}</h3><p>{s.text}</p></div>
          </div>
        ))}
      </div>
    </section>
  );
}
