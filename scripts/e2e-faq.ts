// bun scripts/e2e-faq.ts [baseUrl]  -> asks every suggested question against a running server
import { FAQ } from "../src/data/faq";
const base = process.argv[2] || "http://localhost:3001";
for (const lang of ["en", "hi", "ne"] as const)
  for (const q of FAQ[lang]) {
    await new Promise((r) => setTimeout(r, 5200))   // server allows 12 questions a minute
    const r = await fetch(`${base}/api/chat`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: q, lang, history: [] }) });
    const d: any = await r.json();
    const miss = /don't have information|जानकारी नहीं|जानकारी छैन/.test(d.answer);
    console.log(`${miss ? "MISS" : "ok  "} [${lang}] ${q}\n       ${String(d.answer).replace(/\n/g, " ").slice(0, 120)}`);
  }
