import Backdrop from "./Backdrop";

// Brain-like neural network (top right)
const NODES = [[60, 20], [100, 14], [138, 30], [30, 52], [74, 48], [116, 58], [152, 70], [48, 92], [88, 88], [128, 100], [70, 124], [108, 128]];
const EDGES = NODES.flatMap((a, i) => NODES.slice(i + 1).filter((b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 52).map((b) => [a, b]));

const BARS = [10, 18, 30, 46, 62, 44, 70, 54, 36, 58, 40, 24, 34, 20, 12];

// Simple multi-tier pagoda silhouette
function Pagoda({ x, w, tiers, h }) {
  const tierH = h / (tiers + 1);
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x={-w * 0.28} y={-tierH} width={w * 0.56} height={tierH} />
      {Array.from({ length: tiers }, (_, i) => {
        const ww = w * (1 - i * 0.16);
        const y = -tierH * (i + 1.4) - i * 2;
        return <path key={i} d={`M${-ww / 2 - 6} ${y + tierH * 0.5} L${-ww / 2 + 6} ${y - 2} H${ww / 2 - 6} L${ww / 2 + 6} ${y + tierH * 0.5}Z`} />;
      })}
      <rect x="-1.5" y={-h - 14} width="3" height="16" />
    </g>
  );
}

const Chip = ({ icon, children }) => <span className="hx-chip">{icon}{children}</span>;
const ICONS = {
  PyTorch: <svg viewBox="0 0 20 20" width="18" height="18"><rect x="2" y="7" width="9" height="9" rx="3" fill="#4b8bbe" /><rect x="9" y="3" width="9" height="9" rx="3" fill="#ffd43b" /></svg>,
  "Hugging Face": <svg viewBox="0 0 20 20" width="18" height="18"><circle cx="10" cy="10" r="8" fill="#ffcc4d" /><circle cx="7" cy="8.5" r="1.1" fill="#3b2a00" /><circle cx="13" cy="8.5" r="1.1" fill="#3b2a00" /><path d="M6 12q4 4 8 0" stroke="#3b2a00" strokeWidth="1.4" fill="none" strokeLinecap="round" /></svg>,
  "ASR / TTS": <svg viewBox="0 0 20 20" width="18" height="18" stroke="#5eead4" strokeWidth="2" strokeLinecap="round"><path d="M3 9v2M6.5 6v8M10 3v14M13.5 6v8M17 9v2" /></svg>,
  Mamba: <svg viewBox="0 0 20 20" width="18" height="18"><path d="M1 11q3-8 5 0t5 0 5 0 3-3" stroke="#60a5fa" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>,
};

export default function Hero({ name, photo, headline, focus, tools, location }) {
  const [first, ...rest] = headline.split(" ");
  return (
    <section className="hx" id="top">
      <div className="hx-bg" aria-hidden="true" />
      <Backdrop variant="hero" />

      {/* decorative art */}
      <svg className="hx-mesh" viewBox="0 0 300 300" aria-hidden="true">
        {Array.from({ length: 9 }, (_, r) => Array.from({ length: 9 }, (_, c) => <circle key={`${r}-${c}`} cx={20 + c * 32} cy={20 + r * 32} r={1.6 + ((r + c) % 3) * 0.5} />))}
      </svg>

      <svg className="hx-skyline" viewBox="0 0 800 300" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
        <defs>
          <linearGradient id="peak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dbe7ff" /><stop offset=".35" stopColor="#7f93d6" /><stop offset="1" stopColor="#2a2f78" /></linearGradient>
          <linearGradient id="fade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".35" stopColor="#fff" /></linearGradient>
          <mask id="m"><rect width="800" height="300" fill="url(#fade)" /></mask>
        </defs>
        <g mask="url(#m)">
          <path d="M60 210 L150 170 L210 190 L300 120 L360 150 L430 60 L480 40 L520 70 L560 55 L620 110 L690 90 L800 150 V300 H60Z" fill="url(#peak)" opacity=".5" />
          <path d="M430 60 L480 40 L520 70 L560 55 L585 78 L545 74 L520 96 L498 74 L470 90 L452 72Z" fill="#fff" opacity=".6" />
          <path d="M60 240 L180 200 L280 225 L380 190 L480 230 L600 195 L800 235 V300 H60Z" fill="#242a6b" opacity=".9" />
        </g>
        <g className="temples" transform="translate(0 300)">
          <rect x="140" y="-6" width="660" height="8" />
          <Pagoda x={250} w={70} tiers={2} h={42} />
          <Pagoda x={360} w={90} tiers={3} h={70} />
          <Pagoda x={470} w={64} tiers={2} h={40} />
          <path d="M575 0 q0-52 24-52 q24 0 24 52Z" /><rect x="597" y="-96" width="4" height="46" /><path d="M599 -96 l-8 -12 h16Z" />
          <Pagoda x={680} w={60} tiers={3} h={58} />
          <Pagoda x={770} w={44} tiers={2} h={34} />
        </g>
      </svg>

      <svg className="hx-brain" viewBox="0 0 180 150" aria-hidden="true">
        {EDGES.map(([a, b], i) => <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />)}
        {NODES.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.5" style={{ animationDelay: `${(i % 5) * 0.4}s` }} />)}
      </svg>

      <svg className="hx-laptop" viewBox="0 0 220 150" aria-hidden="true">
        <rect x="30" y="10" width="160" height="104" rx="10" className="lp-frame" />
        <rect x="38" y="18" width="144" height="88" rx="5" className="lp-screen" />
        <text x="110" y="62" textAnchor="middle" className="lp-code">&lt;/&gt;</text>
        <g className="lp-bars">{[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={84 + i * 8} y={78 + (i % 3 === 1 ? 0 : 4)} width="3" height={i % 3 === 1 ? 14 : 8} />)}</g>
        <path d="M6 120 H214 L204 132 H16Z" className="lp-base" />
      </svg>

      <div className="hx-inner">
        <div className="hx-person">
          <img src="/hero-person.jpg" alt={`Portrait of ${name}`} onError={(e) => { e.currentTarget.style.display = "none"; }} />
          <svg className="hx-wave" viewBox="0 0 140 80" aria-hidden="true">
            {BARS.map((h, i) => <rect key={i} x={i * 9} y={40 - h / 2} width="4" height={h} rx="2" style={{ animationDelay: `${i * 0.09}s` }} />)}
          </svg>
        </div>

        <div className="hx-copy">
          <p className="hx-hello">Hi, I'm <strong>{name}</strong> <span>· {location}</span></p>
          <h1><span className="grad">{first}</span> {rest.join(" ")}</h1>
          <p className="hx-focus">{focus.map((f, i) => <span key={f}>{i > 0 && <i>|</i>}{f}</span>)}</p>
          <div className="hx-chips">{tools.map((t) => <Chip key={t} icon={ICONS[t]}>{t}</Chip>)}</div>
          <div className="cta">
            <a className="btn primary" href="#work">See my work</a>
            <a className="btn ghost" href="#contact">Say hello</a>
          </div>
        </div>
      </div>
      <a className="scroll-hint" href="#about" aria-label="Scroll down"><span /></a>
    </section>
  );
}
