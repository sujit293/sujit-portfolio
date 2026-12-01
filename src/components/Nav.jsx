import { useEffect, useState } from "react";

const LINKS = ["about", "aims", "work", "journey", "contact"];

export default function Nav({ name, theme, onToggle }) {
  const [active, setActive] = useState("");
  const initials = name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    document.querySelectorAll("section[id]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  return (
    <header className="nav">
      <a href="#top" className="logo" aria-label="Home"><span className="logo-mark">{initials}</span></a>
      <nav>
        {LINKS.map((l) => (
          <a key={l} href={`#${l}`} className={active === l ? "on" : ""}>{l[0].toUpperCase() + l.slice(1)}</a>
        ))}
      </nav>
      <button className="theme-btn" onClick={onToggle} aria-label="Toggle dark mode">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {theme === "dark"
            ? <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
            : <path d="M12 4V2M12 22v-2M4 12H2m20 0h-2M5.6 5.6 4.2 4.2m15.6 15.6-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z" />}
        </svg>
      </button>
    </header>
  );
}
