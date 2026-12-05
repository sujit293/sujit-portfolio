import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Download, Minus, Plus, X } from "lucide-react";
import * as pdfjs from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { useCallback, useEffect, useRef, useState } from "react";
import { CV_UPDATED, CV_URL, CV_VERSION, downloadCv } from "../cv/cv";
import { fmtDate } from "../data/format";
import { ease } from "./ui";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

const MAX_PAGE_WIDTH = 820;   // fit-to-width never goes wider than this on big screens
const ZOOM_MIN = 0.6, ZOOM_MAX = 2.5;
const btn = "grid h-9 w-9 place-items-center rounded-full text-ink transition-colors hover:bg-ink/10 disabled:opacity-30 disabled:hover:bg-transparent";

export default function CvViewer({ onClose }: { onClose: () => void }) {
  const scroller = useRef<HTMLDivElement>(null);
  const pageEls = useRef<(HTMLDivElement | null)[]>([]);
  const canvases = useRef<(HTMLCanvasElement | null)[]>([]);
  const [doc, setDoc] = useState<pdfjs.PDFDocumentProxy | null>(null);
  const [ratio, setRatio] = useState(1.414);   // page height / width
  const [avail, setAvail] = useState(600);
  const [zoom, setZoom] = useState(1);
  const [current, setCurrent] = useState(1);
  const [error, setError] = useState(false);

  // load the PDF (the version stamp makes the browser refetch exactly when the CV changed)
  useEffect(() => {
    const task = pdfjs.getDocument({ url: `${CV_URL}?v=${CV_VERSION}` });
    task.promise
      .then(async (d) => {
        const first = await d.getPage(1);
        const v = first.getViewport({ scale: 1 });
        setRatio(v.height / v.width);
        setDoc(d);
      })
      .catch(() => setError(true));
    return () => { task.destroy(); };
  }, []);

  // lock page scroll, close on Escape, keyboard zoom and paging
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(ZOOM_MAX, +(z + 0.2).toFixed(2)));
      else if (e.key === "-") setZoom((z) => Math.max(ZOOM_MIN, +(z - 0.2).toFixed(2)));
    };
    window.addEventListener("keydown", key);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", key); };
  }, [onClose]);

  // track the available width
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setAvail(el.clientWidth));
    ro.observe(el);
    setAvail(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const pageWidth = Math.round(Math.min(avail - 24, MAX_PAGE_WIDTH) * zoom);
  const pageHeight = Math.round(pageWidth * ratio);
  const n = doc?.numPages ?? 0;

  // draw every page at the current zoom
  useEffect(() => {
    if (!doc) return;
    let cancelled = false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    (async () => {
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        if (cancelled) return;
        const base = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: (pageWidth / base.width) * dpr });
        const canvas = canvases.current[i - 1];
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) continue;
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        await page.render({ canvasContext: ctx, viewport }).promise.catch(() => {});
      }
    })();
    return () => { cancelled = true; };
  }, [doc, pageWidth]);

  // which page is in view
  const onScroll = useCallback(() => {
    const s = scroller.current;
    if (!s) return;
    const mid = s.scrollTop + s.clientHeight / 2;
    let best = 1;
    pageEls.current.forEach((el, i) => { if (el && el.offsetTop <= mid) best = i + 1; });
    setCurrent(best);
  }, []);

  const goTo = (i: number) => {
    const el = pageEls.current[Math.min(Math.max(i, 1), n) - 1];
    if (el && scroller.current) scroller.current.scrollTo({ top: el.offsetTop - 12, behavior: "smooth" });
  };
  const zoomBy = (d: number) => setZoom((z) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, +(z + d).toFixed(2))));

  return (
    <motion.div
      className="fixed inset-0 z-[90] flex flex-col bg-raise"
      initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24 }} transition={{ duration: 0.45, ease }}
      role="dialog" aria-modal="true" aria-label="Curriculum vitae"
    >
      <div className="flex items-center justify-between gap-2 border-b border-line/15 bg-bg px-3 py-2 sm:px-5">
        <div className="min-w-0">
          <p className="truncate font-display text-xl leading-none sm:text-2xl"><span className="sm:hidden">CV</span><span className="hidden sm:inline">Curriculum Vitae</span></p>
          <p className="label mt-1 hidden sm:block">Updated {fmtDate(CV_UPDATED)}</p>
        </div>

        <div className="flex items-center gap-0.5 sm:gap-1">
          <button className={btn} onClick={() => goTo(current - 1)} disabled={current <= 1} aria-label="Previous page"><ChevronLeft size={18} /></button>
          <span className="min-w-12 text-center font-mono text-xs tabular-nums" aria-live="polite">{n ? `${current} / ${n}` : "-"}</span>
          <button className={btn} onClick={() => goTo(current + 1)} disabled={current >= n} aria-label="Next page"><ChevronRight size={18} /></button>

          <span className="mx-1 hidden h-5 w-px bg-line/20 sm:block" />
          <button className={btn} onClick={() => zoomBy(-0.2)} disabled={zoom <= ZOOM_MIN} aria-label="Zoom out"><Minus size={16} /></button>
          <button onClick={() => setZoom(1)} className="hidden w-12 text-center font-mono text-xs tabular-nums hover:text-accent sm:block" aria-label="Reset zoom to fit width">{Math.round(zoom * 100)}%</button>
          <button className={btn} onClick={() => zoomBy(0.2)} disabled={zoom >= ZOOM_MAX} aria-label="Zoom in"><Plus size={16} /></button>

          <button onClick={downloadCv} className="ml-1 inline-flex h-9 items-center gap-2 rounded-full bg-accent px-3 text-sm font-medium text-onaccent transition-transform hover:-translate-y-0.5 sm:px-4" aria-label="Download CV as PDF">
            <Download size={16} /> <span className="hidden sm:inline">Download</span>
          </button>
          <button className={`${btn} ml-1`} onClick={onClose} aria-label="Close CV" autoFocus><X size={18} /></button>
        </div>
      </div>

      <div ref={scroller} onScroll={onScroll} className="flex-1 overflow-auto overscroll-contain px-3 py-4 sm:py-6">
        {error ? (
          <div className="mx-auto mt-24 max-w-sm text-center">
            <p className="font-display text-3xl">The preview couldn't load.</p>
            <p className="mt-3 text-mute">You can still get the file directly.</p>
            <a href={CV_URL} download="Sujit_Pangeni_CV.pdf" className="mt-6 inline-flex rounded-full bg-accent px-6 py-3 text-sm font-medium text-onaccent">Download CV</a>
          </div>
        ) : (
          <div className="mx-auto flex w-max min-w-full flex-col items-center gap-4">
            {(n ? Array.from({ length: n }) : [0]).map((_, i) => (
              <div
                key={i}
                ref={(el) => { pageEls.current[i] = el; }}
                style={{ width: pageWidth, height: pageHeight }}
                className="relative shrink-0 bg-white shadow-[0_2px_4px_rgb(0_0_0/0.08),0_14px_40px_-12px_rgb(0_0_0/0.35)]"
              >
                {doc ? <canvas ref={(el) => { canvases.current[i] = el; }} style={{ width: "100%", height: "100%" }} aria-label={`CV page ${i + 1} of ${n}`} role="img" /> : <div className="absolute inset-0 animate-pulse bg-line/5" aria-label="Loading CV" />}
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
