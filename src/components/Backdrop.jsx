import { memo } from "react";

/* ------------------------------------------------------------------
   Immersive, image-free backgrounds. Everything here is generated from
   CSS gradients and tiny inline SVG. All layers are decorative.
   ------------------------------------------------------------------ */

// deterministic pseudo-random so the art is identical on every render
const rng = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

function makeNet(seed, n, W, H, reach) {
  const r = rng(seed);
  const nodes = Array.from({ length: n }, () => [Math.round(r() * W), Math.round(r() * H), 2 + r() * 2.6]);
  const edges = [];
  nodes.forEach((a, i) => nodes.slice(i + 1).forEach((b) => { if (Math.hypot(a[0] - b[0], a[1] - b[1]) < reach) edges.push([a, b]); }));
  return { nodes, edges, W, H };
}

// layered "computational graph": columns of nodes fully connected to the next column
function makeLayers(cols, W, H) {
  const layers = cols.map((n, c) => Array.from({ length: n }, (_, i) => [Math.round(W * (0.08 + (0.84 * c) / (cols.length - 1))), Math.round(H * (0.14 + (0.72 * (i + 0.5)) / n)), 3.4]));
  const edges = [];
  layers.slice(0, -1).forEach((l, c) => l.forEach((a) => layers[c + 1].forEach((b) => edges.push([a, b]))));
  return { nodes: layers.flat(), edges, W, H };
}

const NET_HERO = makeNet(7, 24, 1200, 700, 230);
const NET_ABOUT = makeNet(11, 15, 1200, 700, 270);
const NET_AIMS = makeNet(3, 40, 1200, 700, 175);
const NET_JOURNEY = makeNet(21, 18, 1200, 900, 260);
const GRAPH_SKILLS = makeLayers([3, 6, 6, 6, 3], 1200, 700);
const WAVE = Array.from({ length: 80 }, (_, i) => 10 + Math.abs(Math.sin(i * 0.37) * Math.cos(i * 0.13)) * 84);
const SPARKS = (() => { const r = rng(5); return Array.from({ length: 24 }, () => ({ x: `${Math.round(r() * 100)}%`, y: `${Math.round(20 + r() * 75)}%`, s: `${(2 + r() * 3).toFixed(1)}px`, t: `${(7 + r() * 8).toFixed(1)}s`, d: `-${(r() * 12).toFixed(1)}s` })); })();

/* ---------- small building blocks ---------- */
const L = ({ x, y, p = 0.3, children }) => <div className="ly" style={{ "--x": x, "--y": y, "--p": p }}>{children}</div>;
const Orb = ({ s, c, o = 1, d = 0, dur = 20 }) => <i className="orb" style={{ "--s": s, "--c": c, "--o": o, animationDelay: `-${d}s`, animationDuration: `${dur}s` }} />;

function Net({ net, className = "" }) {
  return (
    <svg className={`bd-net ${className}`} viewBox={`0 0 ${net.W} ${net.H}`} preserveAspectRatio="xMidYMid slice">
      {net.edges.map(([a, b], i) => {
        const pulse = i % 6 === 0;
        return <line key={i} className={pulse ? "pulse" : undefined} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} style={pulse ? { animationDelay: `${(i % 9) * 0.55}s` } : undefined} />;
      })}
      {net.nodes.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} style={{ animationDelay: `${(i % 7) * 0.45}s` }} />)}
    </svg>
  );
}

function Circuit({ id, className = "" }) {
  return (
    <svg className={`bd-circuit ${className}`} aria-hidden="true">
      <defs>
        <pattern id={id} width="140" height="140" patternUnits="userSpaceOnUse">
          <path d="M0 35H46V84H98M98 84V140M46 35V0M98 84H140M22 140V108H64" />
          <circle cx="46" cy="35" r="3" /><circle cx="98" cy="84" r="3" /><circle cx="64" cy="108" r="3" /><circle cx="140" cy="84" r="3" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

const Wave = ({ className = "" }) => (
  <svg className={`bd-wave ${className}`} viewBox="0 0 800 120" preserveAspectRatio="none">
    {WAVE.map((h, i) => <rect key={i} x={i * 10} y={60 - h / 2} width="4" height={h} rx="2" style={{ animationDelay: `${(i % 12) * 0.11}s` }} />)}
  </svg>
);

const Rings = ({ className = "" }) => <div className={`rings ${className}`}><i /><i /><i /></div>;
const Floor = ({ className = "" }) => <div className={`floor ${className}`}><i /></div>;
const Beams = () => (
  <>
    <i className="beam" style={{ "--l": "6%", "--r": "16deg" }} />
    <i className="beam" style={{ "--l": "44%", "--r": "-12deg", animationDelay: "-5s" }} />
    <i className="beam" style={{ "--l": "78%", "--r": "20deg", animationDelay: "-9s" }} />
  </>
);
const Sparks = ({ n = 24 }) => (
  <div className="sparks">
    {SPARKS.slice(0, n).map((p, i) => <i key={i} style={{ "--x": p.x, "--y": p.y, "--s": p.s, "--t": p.t, "--d": p.d }} />)}
  </div>
);
const Shape = ({ kind = "", x, y, w, t = 30, delay = 0 }) => (
  <i className={`shape ${kind}`} style={{ "--x": x, "--y": y, "--w": w, "--t": `${t}s`, animationDelay: `-${delay}s` }} />
);

/* ---------- section variants ---------- */
const VARIANTS = {
  // Hero: Speech AI + deep tech (dark)
  hero: () => (
    <>
      <Beams />
      <L x="16%" y="32%" p={0.2}><Orb s="760px" c="var(--purple)" o={0.6} /></L>
      <L x="80%" y="22%" p={0.38}><Orb s="560px" c="var(--cyan)" o={0.26} d={6} /></L>
      <L x="60%" y="88%" p={0.5}><Orb s="640px" c="var(--blue)" o={0.32} d={10} /></L>
      <Circuit id="c-hero" className="mask-l hide-sm" />
      <Net net={NET_HERO} className="net-r hide-sm" />
      <Wave className="wave-low" />
      <Rings className="hide-sm" />
      <Floor className="hide-sm" />
      <Sparks />
    </>
  ),
  // About: warm white / lavender / pale blue (light)
  about: () => (
    <>
      <L x="10%" y="28%" p={0.25}><Orb s="680px" c="#a78bfa" o={0.42} /></L>
      <L x="88%" y="26%" p={0.4}><Orb s="560px" c="#7dd3fc" o={0.5} d={5} /></L>
      <L x="58%" y="92%" p={0.3}><Orb s="520px" c="#c4b5fd" o={0.4} d={9} /></L>
      <div className="pane par hide-sm" style={{ "--x": "-8%", "--y": "56%", "--w": "46%", "--h": "52%", "--p": 0.18 }} />
      <div className="pane par hide-sm" style={{ "--x": "70%", "--y": "-14%", "--w": "40%", "--h": "44%", "--p": 0.3 }} />
      <div className="persp par" style={{ "--p": 0.15 }}>
        <Shape kind="ring" x="6%" y="14%" w="92px" t={34} />
        <Shape kind="sq" x="90%" y="62%" w="70px" t={26} delay={6} />
        <Shape kind="hex" x="48%" y="8%" w="64px" t={40} delay={3} />
        <Shape kind="sq hide-sm" x="30%" y="82%" w="44px" t={30} delay={12} />
      </div>
      <Net net={NET_ABOUT} className="faint" />
    </>
  ),
  // Aims: interconnected learning network (dark)
  aims: () => (
    <>
      <L x="20%" y="30%" p={0.22}><Orb s="620px" c="var(--cyan)" o={0.22} /></L>
      <L x="82%" y="62%" p={0.4}><Orb s="680px" c="var(--purple)" o={0.5} d={7} /></L>
      <i className="morph" style={{ "--x": "88%", "--y": "18%", "--s": "340px" }} />
      <i className="morph b2 hide-sm" style={{ "--x": "8%", "--y": "86%", "--s": "300px" }} />
      <Net net={NET_AIMS} />
    </>
  ),
  // Work: layered blue-purple depth with ambient light behind the cards (light)
  work: () => (
    <>
      <L x="18%" y="34%" p={0.2}><Orb s="620px" c="#6366f1" o={0.32} /></L>
      <L x="84%" y="46%" p={0.34}><Orb s="600px" c="#22d3ee" o={0.3} d={6} /></L>
      <L x="48%" y="84%" p={0.26}><Orb s="720px" c="#8b5cf6" o={0.3} d={11} /></L>
      <div className="pane par hide-sm" style={{ "--x": "62%", "--y": "-10%", "--w": "50%", "--h": "46%", "--p": 0.28 }} />
      <div className="pane par hide-sm" style={{ "--x": "-14%", "--y": "70%", "--w": "46%", "--h": "44%", "--p": 0.14 }} />
      <div className="persp par" style={{ "--p": 0.12 }}>
        <Shape kind="sq" x="4%" y="20%" w="58px" t={32} />
        <Shape kind="ring" x="93%" y="12%" w="84px" t={38} delay={8} />
        <Shape kind="hex hide-sm" x="90%" y="78%" w="60px" t={44} delay={4} />
      </div>
    </>
  ),
  // Experience / journey: vertical light trails + circuitry (dark)
  journey: () => (
    <>
      <L x="30%" y="20%" p={0.2}><Orb s="560px" c="var(--blue)" o={0.3} /></L>
      <L x="78%" y="75%" p={0.35}><Orb s="600px" c="var(--purple)" o={0.45} d={8} /></L>
      {[["8%", 9, 0], ["22%", 12, 3], ["37%", 10, 6], ["63%", 13, 2], ["78%", 11, 8], ["92%", 9, 5]].map(([x, t, d]) => (
        <i key={x} className="trail-l" style={{ "--x": x, "--t": `${t}s`, "--d": `-${d}s` }} />
      ))}
      <Circuit id="c-journey" className="faint hide-sm" />
      <Net net={NET_JOURNEY} className="faint" />
    </>
  ),
  // Skills: computational graph + circuits (light)
  skills: () => (
    <>
      <L x="12%" y="40%" p={0.25}><Orb s="560px" c="#67e8f9" o={0.4} /></L>
      <L x="86%" y="60%" p={0.35}><Orb s="580px" c="#a78bfa" o={0.36} d={7} /></L>
      <Circuit id="c-skills" className="faint hide-sm" />
      <Net net={GRAPH_SKILLS} className="graph" />
    </>
  ),
  // Contact: deep navy + cyan glow + himalayan ridge (dark)
  contact: () => (
    <>
      <Beams />
      <L x="24%" y="34%" p={0.25}><Orb s="700px" c="var(--purple)" o={0.55} /></L>
      <L x="78%" y="40%" p={0.4}><Orb s="560px" c="var(--cyan)" o={0.24} d={6} /></L>
      <Sparks n={18} />
      <svg className="ridge" viewBox="0 0 1200 160" preserveAspectRatio="none">
        <defs><linearGradient id="rg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8aa4ff" stopOpacity=".28" /><stop offset="1" stopColor="#080D24" stopOpacity="0" /></linearGradient></defs>
        <path d="M0 160 V110 L90 84 L170 104 L270 52 L350 96 L450 30 L520 8 L580 52 L640 36 L730 92 L820 58 L920 100 L1030 64 L1110 96 L1200 70 V160Z" fill="url(#rg)" />
      </svg>
    </>
  ),
};

function Backdrop({ variant }) {
  const V = VARIANTS[variant];
  return <div className="bd" aria-hidden="true"><V /></div>;
}
export default memo(Backdrop);

/* A full-bleed wrapper that gives a section its own atmosphere. */
export function Band({ tone, variant, prev, children }) {
  return (
    <div className={`band band-${tone} bv-${variant}`} style={prev ? { "--prev": `var(--c-${prev})` } : undefined}>
      <Backdrop variant={variant} />
      {children}
    </div>
  );
}
