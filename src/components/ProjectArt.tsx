import { motion } from "framer-motion";

/**
 * Flat line illustration of speech collection: a phone records a voice, the clip goes to an API, then into a database.
 * Purely illustrative (no data shown). Uses theme colours, so it works in light and dark.
 */
export function VoiceCollectionArt() {
  const bars = [14, 30, 46, 24, 38, 18, 32];
  return (
    <figure className="max-w-2xl">
      <svg viewBox="0 0 640 210" className="h-auto w-full text-ink" role="img" aria-label="A phone records speech, sends it to a FastAPI server, which stores it in a PostgreSQL database.">
        {/* phone */}
        <rect x="40" y="22" width="92" height="150" rx="16" className="fill-none stroke-ink" strokeWidth="1.6" />
        <line x1="72" y1="34" x2="100" y2="34" className="stroke-ink" strokeWidth="1.6" strokeLinecap="round" />
        <g transform="translate(86 74)">
          <rect x="-7" y="-14" width="14" height="24" rx="7" className="fill-accent" />
          <path d="M-13 2a13 13 0 0 0 26 0M0 15v8" className="fill-none stroke-ink" strokeWidth="1.6" strokeLinecap="round" />
        </g>
        <g transform="translate(86 140)">
          {bars.map((h, i) => (
            <motion.rect key={i} x={-26 + i * 8} y={-h / 2} width="4" height={h} rx="2" className="fill-accent"
              style={{ transformOrigin: "center", transformBox: "fill-box" }}
              animate={{ scaleY: [0.35, 1, 0.5, 0.9, 0.35] }} transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.12, ease: "easeInOut" }} />
          ))}
        </g>

        {/* phone -> server */}
        <path d="M140 97H255" className="stroke-ink" strokeWidth="1.4" strokeDasharray="4 6" fill="none" opacity=".5" />
        <motion.circle r="4" cy="97" className="fill-accent" animate={{ cx: [140, 255], opacity: [0, 1, 1, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }} />

        {/* server */}
        <rect x="260" y="52" width="120" height="90" rx="6" className="fill-none stroke-ink" strokeWidth="1.6" />
        <line x1="260" y1="82" x2="380" y2="82" className="stroke-ink" strokeWidth="1.2" opacity=".5" />
        <line x1="260" y1="112" x2="380" y2="112" className="stroke-ink" strokeWidth="1.2" opacity=".5" />
        <circle cx="276" cy="67" r="3" className="fill-accent" />
        <circle cx="276" cy="97" r="3" className="fill-accent" opacity=".6" />
        <circle cx="276" cy="127" r="3" className="fill-accent" opacity=".35" />

        {/* server -> database */}
        <path d="M388 97H495" className="stroke-ink" strokeWidth="1.4" strokeDasharray="4 6" fill="none" opacity=".5" />
        <motion.circle r="4" cy="97" className="fill-accent" animate={{ cx: [388, 495], opacity: [0, 1, 1, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut", delay: 1.1 }} />

        {/* database */}
        <g className="fill-none stroke-ink" strokeWidth="1.6">
          <ellipse cx="550" cy="58" rx="42" ry="13" />
          <path d="M508 58v78c0 7 19 13 42 13s42-6 42-13V58" />
          <path d="M508 97c0 7 19 13 42 13s42-6 42-13" opacity=".6" />
        </g>

        {/* labels */}
        <g className="fill-current" fontFamily="'JetBrains Mono', monospace" fontSize="11" letterSpacing="1.2" textAnchor="middle">
          <text x="86" y="196">FLUTTER APP</text>
          <text x="320" y="170">FASTAPI</text>
          <text x="550" y="176">POSTGRESQL</text>
        </g>
      </svg>
      <figcaption className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-mute">Illustration: speech is recorded in the app, passes through the API and is stored in the database.</figcaption>
    </figure>
  );
}
