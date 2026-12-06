// bun scripts/faq-check.ts  -> prints the top answer chunk for every suggested question
// @ts-ignore plain JS module
import { buildChunks, retrieve, extractiveAnswer, pickLang } from "../server/rag.js";
import { profile } from "../src/data/profile";
import { FAQ } from "../src/data/faq";
const idx = buildChunks(profile);
for (const lang of ["en", "hi", "ne"] as const)
  for (const q of FAQ[lang]) {
    const hits = retrieve(idx, q, 3);
    console.log(`[${lang}] ${q}\n    -> ${hits.map((h: any) => h.title).join(" | ") || "NO HIT"}`);
  }
export { extractiveAnswer, pickLang };
