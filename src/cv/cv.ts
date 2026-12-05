import meta from "../data/cv-meta.json";

export const CV_FILENAME = "Sujit_Pangeni_CV.pdf";
export const CV_URL = `/${CV_FILENAME}`;
/** Version stamp: changes only when the CV content changes, so browsers refetch exactly then. */
export const CV_VERSION = meta.hash;
export const CV_UPDATED = meta.updatedAt;

/** Download as a blob so it saves under the right name on every browser, with no redirect. */
export async function downloadCv(): Promise<void> {
  try {
    const r = await fetch(`${CV_URL}?v=${CV_VERSION}`, { cache: "no-cache" });
    if (!r.ok) throw new Error(String(r.status));
    const url = URL.createObjectURL(await r.blob());
    const a = Object.assign(document.createElement("a"), { href: url, download: CV_FILENAME });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  } catch {
    window.location.assign(CV_URL);   // plain link as a fallback
  }
}
