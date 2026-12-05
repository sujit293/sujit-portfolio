import { useEffect } from "react";

// Writes light-weight CSS variables (--py scroll depth, --mx/--my pointer) that the
// background layers use for parallax. No layout work, only transforms in CSS.
export default function useParallax() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const zones = [...document.querySelectorAll(".band, .hx")];
    const hero = document.querySelector(".hx");
    let raf = 0;

    const update = () => {
      raf = 0;
      const mid = innerHeight / 2;
      for (const z of zones) {
        const r = z.getBoundingClientRect();
        if (r.bottom < -300 || r.top > innerHeight + 300) continue;
        z.style.setProperty("--py", ((r.top + r.height / 2 - mid) / innerHeight).toFixed(3));
      }
    };
    const req = () => { if (!raf) raf = requestAnimationFrame(update); };
    const move = (e) => {
      hero?.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    };

    update();
    addEventListener("scroll", req, { passive: true });
    addEventListener("resize", req);
    addEventListener("mousemove", move, { passive: true });
    return () => {
      removeEventListener("scroll", req);
      removeEventListener("resize", req);
      removeEventListener("mousemove", move);
      cancelAnimationFrame(raf);
    };
  }, []);
}
