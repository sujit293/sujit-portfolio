/**
 * CV PDF renderer.
 * Pure JavaScript (pdf-lib, no Node APIs), so it runs in Node, Bun, browsers and Cloudflare Workers alike.
 * Single column, real text (selectable and ATS-readable), standard fonts, clickable links.
 */
import { PDFDocument, PDFFont, PDFName, PDFPage, PDFString, rgb, StandardFonts } from "pdf-lib";
import { flatSkills, fmtDate, fmtMonth, fmtRange, shortUrl } from "../data/format";
import type { Profile } from "../data/types";

const A4: [number, number] = [595.28, 841.89];
const M = { l: 48, r: 48, t: 46, b: 54 };
const W = A4[0] - M.l - M.r;

const INK = rgb(0.07, 0.07, 0.06);
const MUTE = rgb(0.36, 0.35, 0.32);
const ACCENT = rgb(0.78, 0.25, 0.14);
const RULE = rgb(0.8, 0.79, 0.76);
const LINK = rgb(0.1, 0.25, 0.6);

// characters beyond Latin-1 that the standard fonts (WinAnsi) can still draw
const WIN_EXTRA = new Set("–—‘’“”•…€™");
/**
 * Text width without kerning. pdf-lib's widthOfTextAtSize applies kerning pairs, but drawText does not,
 * so measuring that way under-estimates real line widths and can make neighbouring runs collide.
 */
const wid = (font: PDFFont, text: string, size: number) => {
  let w = 0;
  for (const c of text) w += font.widthOfTextAtSize(c, size);
  return w;
};
const safe = (s: string) => Array.from(s).map((c) => (c.charCodeAt(0) < 256 || WIN_EXTRA.has(c) ? c : "?")).join("").replace(/\s+/g, " ").trim();

interface Fonts { reg: PDFFont; bold: PDFFont; ital: PDFFont }

class Layout {
  page!: PDFPage;
  y = 0;
  constructor(readonly pdf: PDFDocument, readonly f: Fonts) { this.newPage(); }

  newPage() {
    this.page = this.pdf.addPage(A4);
    this.y = A4[1] - M.t;
  }

  /** Make sure `h` points fit on the page, otherwise start a new one. */
  ensure(h: number) { if (this.y - h < M.b) this.newPage(); }

  gap(h: number) { this.y -= h; }

  draw(text: string, x: number, font: PDFFont, size: number, color = INK) {
    this.page.drawText(text, { x, y: this.y - size, font, size, color });
  }

  link(url: string, x: number, w: number, size: number) {
    const ctx = this.pdf.context;
    const annot = ctx.register(ctx.obj({
      Type: "Annot", Subtype: "Link", Rect: [x, this.y - size - 1.5, x + w, this.y + 1.5], Border: [0, 0, 0],
      A: { Type: "Action", S: "URI", URI: PDFString.of(url) },
    }));
    const existing = this.page.node.Annots();
    if (existing) existing.push(annot);
    else this.page.node.set(PDFName.of("Annots"), ctx.obj([annot]));
  }

  wrap(text: string, font: PDFFont, size: number, width: number, firstOffset = 0): string[] {
    const lines: string[] = [];
    let line = "";
    let limit = width - firstOffset;
    for (const word of safe(text).split(" ")) {
      const trial = line ? `${line} ${word}` : word;
      if (wid(font, trial, size) <= limit) { line = trial; continue; }
      if (line) { lines.push(line); limit = width; }
      line = word;
      while (wid(font, line, size) > limit) {   // a single very long token
        let cut = line.length - 1;
        while (cut > 1 && wid(font, line.slice(0, cut), size) > limit) cut--;
        lines.push(line.slice(0, cut)); line = line.slice(cut); limit = width;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  /** Wrapped paragraph; lines may flow onto the next page. */
  para(text: string, o: { font?: PDFFont; size?: number; color?: ReturnType<typeof rgb>; x?: number; width?: number; lh?: number; after?: number } = {}) {
    const { font = this.f.reg, size = 9.5, color = INK, x = M.l, width = W, lh = size * 1.4, after = 0 } = o;
    for (const ln of this.wrap(text, font, size, width)) { this.ensure(lh); this.draw(ln, x, font, size, color); this.y -= lh; }
    this.y -= after;
  }

  /** "Label: value" where the label is bold and the value wraps under it. */
  labelled(label: string, text: string, o: { size?: number; after?: number; x?: number; width?: number } = {}) {
    const { size = 9.5, after = 0, x = M.l, width = W } = o;
    const lh = size * 1.4;
    const lab = `${safe(label)} `;
    const off = wid(this.f.bold, lab, size);
    const lines = this.wrap(text, this.f.reg, size, width, off);
    lines.forEach((ln, i) => {
      this.ensure(lh);
      if (i === 0) { this.draw(lab, x, this.f.bold, size); this.draw(ln, x + off, this.f.reg, size); } else this.draw(ln, x, this.f.reg, size);
      this.y -= lh;
    });
    this.y -= after;
  }

  bullet(text: string, o: { size?: number; indent?: number } = {}) {
    const { size = 9.5, indent = 11 } = o;
    const lh = size * 1.4;
    this.wrap(text, this.f.reg, size, W - indent).forEach((ln, i) => {
      this.ensure(lh);
      if (i === 0) this.draw("•", M.l + 2, this.f.reg, size, MUTE);
      this.draw(ln, M.l + indent, this.f.reg, size);
      this.y -= lh;
    });
  }

  /** Left text and right-aligned text on one line. */
  row(left: string, right: string, o: { lf?: PDFFont; rf?: PDFFont; size?: number; rsize?: number; rcolor?: ReturnType<typeof rgb>; after?: number } = {}) {
    const { lf = this.f.bold, rf = this.f.reg, size = 10.5, rsize = 9.5, rcolor = MUTE, after = 0 } = o;
    const lh = size * 1.38;
    this.ensure(lh);
    const r = safe(right);
    const rw = r ? wid(rf, r, rsize) : 0;
    const l = this.wrap(left, lf, size, W - rw - 10)[0] ?? "";
    this.draw(l, M.l, lf, size);
    if (r) this.page.drawText(r, { x: M.l + W - rw, y: this.y - rsize, font: rf, size: rsize, color: rcolor });
    this.y -= lh + after;
  }

  heading(title: string) {
    this.ensure(52);
    this.gap(8);
    this.draw(safe(title).toUpperCase(), M.l, this.f.bold, 9.5, ACCENT);
    this.y -= 13.5;
    this.page.drawLine({ start: { x: M.l, y: this.y }, end: { x: M.l + W, y: this.y }, thickness: 0.6, color: RULE });
    this.y -= 7;
  }
}

export async function renderCvPdf(p: Profile, updatedAt: string): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const when = new Date(`${updatedAt}T00:00:00Z`);   // fixed date keeps the file byte-stable between builds
  pdf.setTitle(`${p.fullName} - Curriculum Vitae`);
  pdf.setAuthor(p.fullName);
  pdf.setSubject(p.title);
  pdf.setKeywords(["CV", "Resume", "AI Engineer", "Speech AI", "ASR", ...flatSkills(p.skillGroups).slice(0, 12)].map(safe));
  pdf.setCreator("portfolio CV generator");
  pdf.setProducer("pdf-lib");
  pdf.setCreationDate(when);
  pdf.setModificationDate(when);

  const f: Fonts = {
    reg: await pdf.embedFont(StandardFonts.Helvetica),
    bold: await pdf.embedFont(StandardFonts.HelveticaBold),
    ital: await pdf.embedFont(StandardFonts.HelveticaOblique),
  };
  const L = new Layout(pdf, f);

  /* ---------- header ---------- */
  L.draw(safe(p.fullName), M.l, f.bold, 24, INK); L.y -= 29;
  L.draw(safe(p.title), M.l, f.reg, 11.5, ACCENT); L.y -= 17;

  const contacts: { text: string; url?: string }[] = [
    { text: p.location },
    { text: p.email, url: `mailto:${p.email}` },
    { text: shortUrl(p.github), url: p.github },
    { text: shortUrl(p.linkedin), url: p.linkedin },
    ...(p.website ? [{ text: shortUrl(p.website), url: p.website }] : []),
  ];
  const sep = "  |  ", cs = 9;
  let cx = M.l;
  L.ensure(cs * 1.6);
  contacts.forEach((c, i) => {
    const t = safe(c.text), w = wid(f.reg, t, cs), sw = wid(f.reg, sep, cs);
    if (cx + w > M.l + W && cx > M.l) { L.y -= cs * 1.6; cx = M.l; }
    L.draw(t, cx, f.reg, cs, c.url ? LINK : MUTE);
    if (c.url) L.link(c.url, cx, w, cs);
    cx += w;
    if (i < contacts.length - 1) {
      if (cx + sw + wid(f.reg, safe(contacts[i + 1].text), cs) > M.l + W) { L.y -= cs * 1.6; cx = M.l; }
      else { L.draw(sep, cx, f.reg, cs, RULE); cx += sw; }
    }
  });
  L.y -= cs * 1.4 + 4;

  /* ---------- summary ---------- */
  L.heading("Professional Summary");
  L.para(p.summary, { after: 2 });

  /* ---------- experience ---------- */
  if (p.experience.length) {
    L.heading("Professional Experience");
    p.experience.forEach((e, i) => {
      L.ensure(26 + (e.bullets?.length ? 14 : e.summary ? 14 : 0));
      L.row(e.role + (e.type ? ` (${e.type})` : ""), fmtRange(e.start, e.end));
      L.row(e.org, e.location, { lf: f.ital, rf: f.ital, size: 9.5, after: 2 });
      if (e.summary) L.para(e.summary, { color: MUTE });
      e.bullets?.forEach((b) => L.bullet(b));
      if (i < p.experience.length - 1) L.gap(6);
    });
  }

  /* ---------- education ---------- */
  if (p.education.length) {
    L.heading("Education");
    p.education.forEach((e) => {
      L.ensure(40);
      L.row(e.school, `Graduated ${fmtMonth(e.graduated)}`);
      L.row(`${e.degree}, ${e.branch}`, e.location, { lf: f.reg, size: 9.5, after: 1 });
      if (e.gpa) L.labelled("CGPA:", e.gpa);
    });
  }

  /* ---------- research ---------- */
  if (p.publications.length || p.researchInterests.length) {
    L.heading("Research & Publications");
    p.publications.forEach((x) => {
      L.ensure(40);
      L.row(`“${x.title}”`, x.year ?? "", { size: 10 });
      L.para(`${x.venue}. ${x.domain}.${x.note ? ` ${x.note}` : ""}`, { color: MUTE, after: x.award || x.authors || x.doi || x.url ? 1 : 3 });
      if (x.award) L.labelled("Recognition:", x.award);
      if (x.authors) L.labelled("Authors:", x.authors);
      const ref = x.doi ? { label: "DOI:", text: x.doi, url: `https://doi.org/${x.doi}` } : x.url ? { label: "Link:", text: shortUrl(x.url), url: x.url } : null;
      if (ref) {
        L.ensure(14);
        const lab = `${ref.label} `, lw = wid(f.bold, lab, 9.5), t = safe(ref.text), tw = wid(f.reg, t, 9.5);
        L.draw(lab, M.l, f.bold, 9.5); L.draw(t, M.l + lw, f.reg, 9.5, LINK); L.link(ref.url, M.l + lw, tw, 9.5);
        L.y -= 13.3;
      }
      L.gap(3);
    });
    if (p.researchInterests.length) L.labelled("Research interests:", p.researchInterests.join(", "));
  }

  /* ---------- projects ---------- */
  const featured = p.projects.filter((x) => x.featured);
  const others = p.projects.filter((x) => !x.featured);
  if (featured.length) {
    L.heading("Projects & Research");
    featured.forEach((x, i) => {
      // keep a project together on one page: estimate its height first
      const n = (t: string, font: PDFFont, size: number) => L.wrap(t, font, size, W).length;
      const bulletText = x.bullets?.length ? "Technical work: " + x.bullets.join("; ") : "";
      L.ensure(
        14 + (x.paper ? n(x.paper, f.ital, 9) * 12.6 + 1 : 0) + n(x.text, f.reg, 9.5) * 13.3 + 1 +
        (bulletText ? n(bulletText, f.reg, 9) * 12.6 : 0) + (x.stack.length ? 12.6 : 0) + 8,
      );
      L.row(x.title, x.tag, { size: 10 });
      if (x.paper) L.para(`Research title: “${x.paper}”`, { font: f.ital, size: 9, color: MUTE, after: 1 });
      L.para(x.text, { after: 1 });
      if (x.bullets?.length) L.labelled("Technical work:", x.bullets.map((b) => b.replace(/\.$/, "")).join("; ") + ".", { size: 9 });
      if (x.stack.length) L.labelled("Technologies:", x.stack.join(", "), { size: 9 });
      if (i < featured.length - 1) L.gap(5);
    });
  }
  if (others.length) {
    L.ensure(60);
    L.gap(7);
    L.draw("Additional projects", M.l, f.bold, 10); L.y -= 15;
    others.forEach((x) => {
      const size = 9, lh = size * 1.4, lab = `${safe(x.title)}: `;
      const off = wid(f.bold, lab, size);
      L.wrap(x.text, f.reg, size, W - 11, off).forEach((ln, i) => {
        L.ensure(lh);
        if (i === 0) { L.draw("•", M.l + 2, f.reg, size, MUTE); L.draw(lab, M.l + 11, f.bold, size); L.draw(ln, M.l + 11 + off, f.reg, size); }
        else L.draw(ln, M.l + 11, f.reg, size);
        L.y -= lh;
      });
    });
  }

  /* ---------- skills ---------- */
  if (p.skillGroups.length) {
    L.heading("Technical Skills");
    p.skillGroups.forEach((g) => L.labelled(`${g.group}:`, g.items.join(", "), { after: 2 }));
  }

  /* ---------- achievements & certifications ---------- */
  if (p.achievements.length) {
    L.heading("Achievements");
    p.achievements.forEach((a) => L.bullet(a));
  }
  if (p.certifications.length) {
    L.heading("Certifications");
    p.certifications.forEach((c) => L.bullet(`${c.name}, ${c.issuer}${c.year ? ` (${c.year})` : ""}`));
  }

  /* ---------- footer on every page ---------- */
  const pages = pdf.getPages();
  pages.forEach((pg, i) => {
    const t = safe(`${p.fullName}  |  Curriculum Vitae  |  Updated ${fmtDate(updatedAt)}  |  Page ${i + 1} of ${pages.length}`);
    const w = wid(f.reg, t, 7.5);
    pg.drawText(t, { x: (A4[0] - w) / 2, y: 28, font: f.reg, size: 7.5, color: MUTE });
  });

  return pdf.save({ useObjectStreams: false });
}
