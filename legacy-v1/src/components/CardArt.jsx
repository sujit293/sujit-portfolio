const BARS = [[30, 40, 30], [50, 25, 60], [70, 35, 40], [90, 15, 80], [110, 30, 50], [130, 45, 20], [150, 28, 54]];

const ART = {
  brain: <><path d="M40 90 C40 40 80 20 110 26 C150 34 168 70 150 92Z" /><path className="ln" d="M70 70 q20-30 50-10 M80 84 q20-14 44-4" /></>,
  wave: <path className="ln" d="M10 55 q10-40 20 0 t20 0 t20 0 q10 -50 20 0 t20 0 t20 0 q10-30 20 0 t20 0 t20 0" />,
  bars: <g className="bars">{BARS.map(([x, y, h]) => <rect key={x} x={x} y={y} width="10" height={h} />)}</g>,
  text: <text x="30" y="66">नमस्ते ▍</text>,
  ink: <><path className="ln" d="M30 70 c10-30 20 10 30-10 s14-20 22 4 s16-10 24 0 M120 60 h30 m-8 -8 l8 8 -8 8" /><text x="156" y="68" className="mono">Aa</text></>,
  faces: <><circle cx="70" cy="55" r="26" /><circle className="o" cx="130" cy="55" r="26" /><path className="ln dark" d="M60 50 v2 M80 50 v2 M60 64 q10 8 20 0 M120 50 v2 M140 50 v2 M120 68 q10 -8 20 0" /></>,
  drop: <><path d="M100 20 C80 50 70 62 70 74 a30 30 0 0 0 60 0 C130 62 120 50 100 20Z" /><path className="ln dark" d="M86 74 h28 M100 60 v28" /></>,
  play: <><rect x="50" y="24" width="100" height="64" rx="8" /><path className="dark-f" d="M90 42 l26 14 -26 14Z" /></>,
  chart: <><path className="ln" d="M30 86 L70 60 L100 70 L140 34 L170 40" /><circle cx="140" cy="34" r="6" /></>,
};
const GRAD = { brain: "a1", wave: "a2", bars: "a3", text: "a4", ink: "a5", faces: "a6", drop: "a7", play: "a8", chart: "a9" };

export default function CardArt({ art }) {
  return <div className={`card-art ${GRAD[art]}`}><svg viewBox="0 0 200 110">{ART[art]}</svg></div>;
}
