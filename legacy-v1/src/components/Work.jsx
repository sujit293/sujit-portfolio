import { useState } from "react";
import CardArt from "./CardArt";

const FILTERS = [["all", "All"], ["health", "Healthcare"], ["speech", "Speech & Audio"], ["nlp", "Language"], ["ml", "Classic ML"]];

export default function Work({ projects }) {
  const [filter, setFilter] = useState("all");
  return (
    <section id="work" className="section">
      <h2 className="title center reveal"><span className="hand-accent">things I've built</span> Selected work</h2>
      <div className="filters reveal">
        {FILTERS.map(([k, label]) => (
          <button key={k} className={`chip ${filter === k ? "active" : ""}`} onClick={() => setFilter(k)}>{label}</button>
        ))}
      </div>
      <div className="projects">
        {projects.filter((p) => filter === "all" || p.cat === filter).map((p) => (
          <article className="card reveal" key={p.id}>
            <CardArt art={p.art} />
            <div className="card-body">
              <span className="tag">{p.tag}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
              <div className="stack">{p.stack.map((s) => <span key={s}>{s}</span>)}</div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
