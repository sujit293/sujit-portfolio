const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2026-09" -> "September 2026" */
export function fmtMonth(ym: string): string {
  const [y, m] = ym.split("-");
  return `${MONTHS[Number(m) - 1] ?? ""} ${y}`.trim();
}

export function fmtRange(start: string, end: string | null): string {
  return `${fmtMonth(start)} – ${end ? fmtMonth(end) : "Present"}`;
}

/** "2026-12-05" -> "5 December 2026" */
export function fmtDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`;
}

export const flatSkills = (groups: { items: string[] }[]) => groups.flatMap((g) => g.items);
export const shortUrl = (u: string) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
