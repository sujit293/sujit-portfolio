import { useState } from "react";

export default function About({ name, photo, location }) {
  const [failed, setFailed] = useState(false);
  const initials = name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <section id="about" className="section about">
      <div className="about-art reveal">
        <figure className="portrait">
          {failed ? <span className="portrait-fallback">{initials}</span> : <img src={photo} alt={`Portrait of ${name}`} onError={() => setFailed(true)} />}
          <figcaption>{name} · {location}</figcaption>
        </figure>
        <svg viewBox="0 0 400 360" aria-hidden="true">
          <circle className="blob" cx="200" cy="180" r="160" />
          <rect className="desk" x="40" y="250" width="320" height="16" rx="8" />
          <rect className="desk-leg" x="70" y="266" width="12" height="70" rx="4" />
          <rect className="desk-leg" x="318" y="266" width="12" height="70" rx="4" />
          <rect className="monitor" x="110" y="110" width="180" height="120" rx="12" />
          <rect className="monitor-screen" x="122" y="122" width="156" height="96" rx="6" />
          <g className="nn">
            <line x1="150" y1="145" x2="200" y2="140" /><line x1="150" y1="145" x2="200" y2="170" /><line x1="150" y1="145" x2="200" y2="200" />
            <line x1="150" y1="195" x2="200" y2="140" /><line x1="150" y1="195" x2="200" y2="170" /><line x1="150" y1="195" x2="200" y2="200" />
            <line x1="200" y1="140" x2="250" y2="170" /><line x1="200" y1="170" x2="250" y2="170" /><line x1="200" y1="200" x2="250" y2="170" />
            <circle cx="150" cy="145" r="7" /><circle cx="150" cy="195" r="7" />
            <circle cx="200" cy="140" r="7" /><circle cx="200" cy="170" r="7" /><circle cx="200" cy="200" r="7" />
            <circle className="out" cx="250" cy="170" r="9" />
          </g>
          <rect className="monitor" x="190" y="230" width="20" height="20" />
          <rect className="mug" x="300" y="216" width="30" height="34" rx="6" />
          <path className="mug-handle" d="M330 224 q14 0 14 12 q0 12 -14 12" />
          <path className="steam" d="M308 206 q-6-10 0-20 q6-10 0-20" /><path className="steam s2" d="M322 206 q-6-10 0-20 q6-10 0-20" />
          <rect className="pot" x="62" y="214" width="34" height="36" rx="5" />
          <path className="leaf" d="M79 214 q-30-30 -10-60 q14 30 10 60Z" /><path className="leaf" d="M79 214 q24-34 40-40 q-8 34 -40 40Z" />
          <path className="wave-float" d="M60 80 q10-20 20 0 t20 0 t20 0 t20 0" />
          <text className="doodle" x="270" y="70">क ख ग</text>
        </svg>
      </div>
      <div className="about-text reveal">
        <h2 className="title"><span className="hand-accent">hello!</span> A bit about me</h2>
        <p>I'm <strong>{name}</strong> from {location}, a student at <strong>KIIT</strong> and a machine-learning practitioner, and I care about turning research into tools people actually use. I've worked on medical imaging, speech and audio models, and natural language processing for <strong>Nepali</strong>, a language that is still under-served by modern AI.</p>
        <p>I've worked with <strong>Wiseyak</strong> on applied AI, and I'm connected to <strong>Greenalaya Nepal</strong>, where technology meets community and the environment.</p>
        <ul className="facts">
          <li><span>📍</span> {location}</li>
          <li><span>🧠</span> Deep learning · NLP · Speech</li>
          <li><span>🩺</span> AI for healthcare</li>
          <li><span>🌱</span> Tech for social good</li>
        </ul>
      </div>
    </section>
  );
}
