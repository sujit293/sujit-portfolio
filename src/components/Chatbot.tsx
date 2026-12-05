import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, MessageCircle, Mic, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ease } from "./ui";

type Lang = "en" | "ne";
interface Msg { role: "user" | "assistant"; content: string; sources?: { section: string }[] }

// Web Speech API types are not in lib.dom for every browser
interface Recognition {
  lang: string; interimResults: boolean; maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null; onend: (() => void) | null;
  start(): void; stop(): void; abort(): void;
}
const SR: (new () => Recognition) | null = typeof window !== "undefined"
  ? (window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition }).SpeechRecognition
    ?? (window as unknown as { webkitSpeechRecognition?: new () => Recognition }).webkitSpeechRecognition ?? null
  : null;

const T = {
  en: {
    hello: "Namaste! Ask me anything about this site: my aims, projects, skills or journey. You can type, or tap the mic and speak.",
    ph: "Ask a question…", suggestions: ["What are your aims?", "Tell me about your projects", "What skills do you have?", "How can I contact you?"],
    listening: "Listening…", nomic: "Voice input isn't supported in this browser. Try Chrome or Edge.",
    err: "Sorry, I couldn't reach the server. Is it running?", from: "From",
  },
  ne: {
    hello: "नमस्ते! यस साइटबारे जे पनि सोध्नुहोस्: मेरा लक्ष्य, परियोजना, सीप वा यात्रा। टाइप गर्न सक्नुहुन्छ, वा माइक थिचेर नेपालीमा बोल्नुहोस्।",
    ph: "प्रश्न सोध्नुहोस्…", suggestions: ["तपाईंका लक्ष्य के हुन्?", "परियोजनाहरूबारे भन्नुहोस्", "तपाईंका सीपहरू के के छन्?", "सम्पर्क कसरी गर्ने?"],
    listening: "सुन्दै छु…", nomic: "यो ब्राउजरमा आवाज इनपुट समर्थित छैन। Chrome वा Edge प्रयोग गर्नुहोस्।",
    err: "माफ गर्नुहोस्, सर्भरमा पुग्न सकिएन। सर्भर चलिरहेको छ?", from: "स्रोत",
  },
} as const;
const SECTION_NAME: Record<string, string> = { about: "About", experience: "Experience", research: "Research", aims: "Aims", work: "Work", journey: "Journey", skills: "Skills", contact: "Contact" };

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<Lang>("en");
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "assistant", content: T.en.hello }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [speakOn, setSpeakOn] = useState(false);
  const recRef = useRef<Recognition | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const t = T[lang];

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs, busy]);
  useEffect(() => () => { recRef.current?.abort(); window.speechSynthesis?.cancel(); }, []);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  function switchLang(l: Lang) {
    setLang(l);
    setMsgs((m) => (m.length === 1 ? [{ role: "assistant", content: T[l].hello }] : m));
  }

  function speak(text: string) {
    if (!speakOn || !("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const nepali = /[ऀ-ॿ]/.test(text);
    const voices = speechSynthesis.getVoices();
    // prefer a Nepali voice, then Hindi (reads Devanagari well), else the browser default
    const v = nepali ? voices.find((x) => x.lang.startsWith("ne")) || voices.find((x) => x.lang.startsWith("hi")) : voices.find((x) => x.lang.startsWith("en"));
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = nepali ? "ne-NP" : "en-US";
    speechSynthesis.speak(u);
  }

  async function ask(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const history = msgs.slice(1).map(({ role, content }) => ({ role, content }));
    setMsgs((m) => [...m, { role: "user", content: q }]);
    setInput(""); setBusy(true);
    try {
      const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: q, history }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "error");
      setMsgs((m) => [...m, { role: "assistant", content: data.answer, sources: data.sources }]);
      speak(data.answer);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "";
      setMsgs((m) => [...m, { role: "assistant", content: msg && msg !== "Failed to fetch" && msg !== "error" ? msg : t.err }]);
    } finally { setBusy(false); }
  }

  function toggleMic() {
    if (!SR) return setMsgs((m) => [...m, { role: "assistant", content: t.nomic }]);
    if (listening) return recRef.current?.stop();
    window.speechSynthesis?.cancel();
    const rec = new SR();
    rec.lang = lang === "ne" ? "ne-NP" : "en-US";
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    let final = "";
    rec.onresult = (e) => {
      let interim = "";
      for (const res of Array.from(e.results)) { if (res.isFinal) final += res[0].transcript; else interim += res[0].transcript; }
      setInput(final + interim);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => { setListening(false); if (final.trim()) ask(final); };
    recRef.current = rec;
    setListening(true);
    rec.start();
  }

  const jump = (id: string) => { setOpen(false); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); };
  const onSubmit = (e: FormEvent) => { e.preventDefault(); ask(input); };

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={{ duration: 0.5, delay: 2.4, ease }}
            onClick={() => setOpen(true)}
            className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-accent px-5 py-3.5 text-sm font-medium text-onaccent shadow-[0_8px_30px_-8px_rgb(0_0_0/0.4)] transition-transform hover:-translate-y-0.5"
            aria-label="Open chat assistant"
          >
            <MessageCircle size={18} strokeWidth={1.7} /> Ask me
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: 0.98 }} transition={{ duration: 0.4, ease }}
            role="dialog" aria-label="Chat assistant"
            className="fixed inset-x-3 bottom-3 z-50 flex max-h-[min(36rem,calc(100svh-1.5rem))] flex-col border border-line/20 bg-bg shadow-[0_24px_60px_-20px_rgb(0_0_0/0.45)] sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[24rem]"
          >
            <div className="flex items-center justify-between border-b border-line/15 px-4 py-3">
              <div>
                <p className="font-display text-xl leading-none">Ask about me</p>
                <p className="label mt-1">English · नेपाली</p>
              </div>
              <div className="flex items-center gap-1">
                <div className="mr-1 flex overflow-hidden rounded-full border border-line/20 text-xs" role="group" aria-label="Language">
                  {(["en", "ne"] as Lang[]).map((l) => (
                    <button key={l} onClick={() => switchLang(l)} aria-pressed={lang === l} className={`px-2.5 py-1 transition-colors ${lang === l ? "bg-ink text-bg" : "text-mute hover:text-ink"}`}>{l === "en" ? "EN" : "ने"}</button>
                  ))}
                </div>
                <button onClick={() => { window.speechSynthesis?.cancel(); setSpeakOn(!speakOn); }} aria-pressed={speakOn} aria-label="Read answers aloud" className={`grid h-8 w-8 place-items-center ${speakOn ? "text-accent" : "text-mute hover:text-ink"}`}>
                  {speakOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
                </button>
                <button onClick={() => { window.speechSynthesis?.cancel(); setOpen(false); }} aria-label="Close chat" className="grid h-8 w-8 place-items-center text-mute hover:text-ink"><X size={16} /></button>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
              {msgs.map((m, i) => (
                <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
                  <div className={`max-w-[88%] px-3.5 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "bg-ink text-bg" : "bg-raise"}`}>
                    <p className="whitespace-pre-wrap">{m.content}</p>
                    {!!m.sources?.length && (
                      <p className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-line/15 pt-2 text-xs text-mute">
                        {t.from}:
                        {m.sources.map((s) => <button key={s.section} onClick={() => jump(s.section)} className="rounded-full border border-line/20 px-2 py-0.5 transition-colors hover:border-accent hover:text-accent">{SECTION_NAME[s.section] ?? s.section}</button>)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
              {busy && <div className="typing inline-flex gap-1 bg-raise px-3.5 py-3" aria-label="Typing"><i className="h-1.5 w-1.5 rounded-full bg-mute" /><i className="h-1.5 w-1.5 rounded-full bg-mute" /><i className="h-1.5 w-1.5 rounded-full bg-mute" /></div>}
              {msgs.length === 1 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {t.suggestions.map((s) => <button key={s} onClick={() => ask(s)} className="rounded-full border border-line/20 px-3 py-1.5 text-xs transition-colors hover:border-accent hover:text-accent">{s}</button>)}
                </div>
              )}
              <div ref={endRef} />
            </div>

            <form onSubmit={onSubmit} className="flex items-center gap-1 border-t border-line/15 p-2">
              <button type="button" onClick={toggleMic} aria-pressed={listening} aria-label={listening ? "Stop listening" : "Speak your question"} className={`grid h-10 w-10 shrink-0 place-items-center rounded-full transition-colors ${listening ? "bg-accent text-onaccent" : "text-mute hover:text-ink"}`}>
                <Mic size={18} strokeWidth={1.7} />
              </button>
              <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={300} placeholder={listening ? t.listening : t.ph} aria-label="Your question" className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm outline-none placeholder:text-mute" />
              <button disabled={busy || !input.trim()} aria-label="Send" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-bg transition-opacity disabled:opacity-30"><ArrowUp size={18} /></button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
