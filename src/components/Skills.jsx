export default function Skills({ skills }) {
  return (
    <section id="skills" className="section skills-wrap">
      <h2 className="title center reveal"><span className="hand-accent">my toolbox</span> Skills</h2>
      <div className="skills reveal">{skills.map((s) => <span key={s}>{s}</span>)}</div>
    </section>
  );
}
