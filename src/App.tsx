import { AnimatePresence, MotionConfig } from "framer-motion";
import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { profile as p } from "./data/profile";
import useTheme from "./hooks/useTheme";
import About from "./components/About";
import Aims from "./components/Aims";
import Chatbot from "./components/Chatbot";
import Contact from "./components/Contact";
import Experience from "./components/Experience";
import Hero from "./components/Hero";
import Intro from "./components/Intro";
import Journey from "./components/Journey";
import Nav from "./components/Nav";
import Research from "./components/Research";
import Skills from "./components/Skills";
import Work from "./components/Work";

// the PDF engine is only fetched when someone opens the CV
const CvViewer = lazy(() => import("./components/CvViewer"));

export default function App() {
  const [theme, toggleTheme] = useTheme();
  const [cvOpen, setCvOpen] = useState(false);
  const openCv = useCallback(() => setCvOpen(true), []);
  const closeCv = useCallback(() => setCvOpen(false), []);

  useEffect(() => { document.title = `${p.name} · ${p.headline}, Speech AI`; }, []);

  return (
    <MotionConfig reducedMotion="user">
      <a href="#about" className="sr-only z-[110] bg-accent px-4 py-2 text-onaccent focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Skip to content</a>
      <Intro name={p.name} />
      <Nav theme={theme} onToggle={toggleTheme} onViewCv={openCv} />
      <main>
        <Hero p={p} onViewCv={openCv} />
        <About p={p} />
        <Experience jobs={p.experience} education={p.education} />
        <Work projects={p.projects} />
        <Research publications={p.publications} interests={p.researchInterests} achievements={p.achievements} />
        <Aims aims={p.aims} />
        <Journey stops={p.journey} />
        <Skills groups={p.skillGroups} />
      </main>
      <Contact p={p} onViewCv={openCv} />
      <Chatbot />
      <AnimatePresence>
        {cvOpen && <Suspense fallback={null}><CvViewer onClose={closeCv} /></Suspense>}
      </AnimatePresence>
    </MotionConfig>
  );
}
