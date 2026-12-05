/**
 * Node/Bun-side CV build step: renders the PDF and maintains the "last updated" stamp.
 * The stamp changes only when the CV content changes, so it always says when the CV last changed.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { Profile } from "../data/types";
import { renderCvPdf } from "./pdf";

export const CV_FILENAME = "Sujit_Pangeni_CV.pdf";

export interface CvMeta { hash: string; updatedAt: string }

/** Everything that appears on the CV, hashed. Website-only fields (photo, aims, journey) are left out. */
export function cvHash(p: Profile): string {
  const { photo: _p, aims: _a, journey: _j, focus: _f, tools: _t, ...cv } = p;
  return createHash("sha256").update(JSON.stringify(cv)).digest("hex").slice(0, 16);
}

export async function writeCv(profile: Profile, root: string, log = console.log): Promise<CvMeta> {
  const metaFile = path.join(root, "src", "data", "cv-meta.json");
  let meta: CvMeta | null = null;
  try { meta = JSON.parse(fs.readFileSync(metaFile, "utf8")); } catch { /* first run */ }

  const hash = cvHash(profile);
  if (!meta || meta.hash !== hash) {
    meta = { hash, updatedAt: new Date().toISOString().slice(0, 10) };
    fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2) + "\n");
    log(`[cv] content changed, last updated -> ${meta.updatedAt}`);
  }

  const bytes = await renderCvPdf(profile, meta.updatedAt);
  const out = path.join(root, "public", CV_FILENAME);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  if (!fs.existsSync(out) || Buffer.compare(fs.readFileSync(out), bytes) !== 0) fs.writeFileSync(out, bytes);
  log(`[cv] ${CV_FILENAME} ready (${(bytes.length / 1024).toFixed(0)} KB)`);
  return meta;
}
