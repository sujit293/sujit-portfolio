import { useEffect } from "react";
import useTheme from "./hooks/useTheme";
import useProfile from "./hooks/useProfile";
import useReveal from "./hooks/useReveal";
import useParallax from "./hooks/useParallax";
import { Band } from "./components/Backdrop";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import About from "./components/About";
import Aims from "./components/Aims";
import Work from "./components/Work";
import Journey from "./components/Journey";
import Skills from "./components/Skills";
import Contact from "./components/Contact";
import Chatbot from "./components/Chatbot";

export default function App() {
  const [theme, toggleTheme] = useTheme();
  const p = useProfile();
  useReveal(p);
  useParallax();

  useEffect(() => { document.title = `${p.name} · AI for Good`; }, [p.name]);

  return (
    <>
      <Nav name={p.name} theme={theme} onToggle={toggleTheme} />
      <Hero name={p.name} photo={p.photo} headline={p.headline} focus={p.focus} tools={p.tools} location={p.location} />
      <Band tone="light" variant="about" prev="dark"><About name={p.name} photo={p.photo} location={p.location} /></Band>
      <Band tone="dark" variant="aims" prev="light"><Aims aims={p.aims} /></Band>
      <Band tone="light" variant="work" prev="dark"><Work projects={p.projects} /></Band>
      <Band tone="dark" variant="journey" prev="light"><Journey stops={p.journey} /></Band>
      <Band tone="light" variant="skills" prev="dark"><Skills skills={p.skills} /></Band>
      <Band tone="dark" variant="contact" prev="light"><Contact profile={p} /></Band>
      <Chatbot />
      <footer className="footer">
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 80 L0 50 L120 20 L220 46 L360 10 L480 44 L620 18 L760 50 L900 14 L1040 44 L1180 20 L1320 46 L1440 26 L1440 80Z" /></svg>
        <p>Made with ☕ and curiosity · © {new Date().getFullYear()} {p.name}</p>
      </footer>
    </>
  );
}
