import { useEffect, useRef, useState } from "react";

const SR = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

const T = {
  en: {
    hello: "Namaste! 👋 Ask me anything about this site: my aims, projects, skills or journey. You can type, or tap the mic and speak.",
    ph: "Ask a question…", suggestions: ["What are your aims?", "Tell me about your projects", "What skills do you have?", "How can I contact you?"],
    listening: "Listening…", nomic: "Voice input isn't supported in this browser. Try Chrome or Edge.",
    err: "Sorry, I couldn't reach the server. Is it running?", from: "From",
  },
  ne: {
    hello: "नमस्ते! 👋 यस साइटबारे जे पनि सोध्नुहोस्: मेरा लक्ष्य, परियोजना, सीप वा यात्रा। टाइप गर्न सक्नुहुन्छ, वा माइक थिचेर नेपालीमा बोल्नुहोस्।",
    ph: "प्रश्न सोध्नुहोस्…", suggestions: ["तपाईंका लक्ष्य के हुन्?", "परियोजनाहरूबारे भन्नुहोस्", "तपाईंका सीपहरू के के छन्?", "सम्पर्क कसरी गर्ने?"],
    listening: "सुन्दै छु…", nomic: "यो ब्राउजरमा आवाज इनपुट समर्थित छैन। Chrome वा Edge प्रयोग गर्नुहोस्।",
    err: "माफ गर्नुहोस्, सर्भरमा पुग्न सकिएन। सर्भर चलिरहेको छ?", from: "स्रोत",
  },
};
const SECTION_NAME = { about: "About", aims: "Aims", work: "Work", journey: "Journey", skills: "Skills", contact: "Contact" };

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState("en");
  const [msgs, setMsgs] = useState([{ role: "assistant", content: T.en.hello }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [speakOn, setSpeakOn] = useState(false);
  const recRef = useRef(null);
  const endRef = useRef(null);
  const t = T[lang];

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs, busy]);
  useEffect(() => () => { recRef.current?.abort(); speechSynthesis?.cancel(); }, []);

  function switchLang(l) {
    setLang(l);
    setMsgs((m) => (m.length === 1 ? [{ role: "assistant", content: T[l].hello }] : m));
  }

  function speak(text) {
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

  async function ask(text) {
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
      setMsgs((m) => [...m, { role: "assistant", content: e.message && e.message !== "Failed to fetch" && e.message !== "error" ? e.message : t.err }]);
    } finally { setBusy(false); }
  }

  function toggleMic() {
    if (!SR) return setMsgs((m) => [...m, { role: "assistant", content: t.nomic }]);
    if (listening) return recRef.current?.stop();
    speechSynthesis?.cancel();
    const rec = new SR();
    rec.lang = lang === "ne" ? "ne-NP" : "en-US";
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    let final = "";
    rec.onresult = (e) => {
      let interim = "";
      for (const res of e.results) (res.isFinal ? (final += res[0].transcript) : (interim += res[0].transcript));
      setInput(final + interim);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => { setListening(false); if (final.trim()) ask(final); };
    recRef.current = rec;
    setListening(true);
    rec.start();
  }

  const jump = (id) => { document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); };

  return (
    <>
      <button className={`chat-fab ${open ? "hide" : ""}`} onClick={() => setOpen(true)} aria-label="Open chat assistant">
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" /><path d="M9 11h.01M12 11h.01M15 11h.01" /></svg>
        <span>Ask me</span>
      </button>

      {open && (
        <div className="chat" role="dialog" aria-label="Chat assistant">
          <div className="chat-head">
            <strong>Ask about me</strong>
            <div className="chat-tools">
              <div className="seg" role="group" aria-label="Language">
                <button className={lang === "en" ? "on" : ""} onClick={() => switchLang("en")}>EN</button>
                <button className={lang === "ne" ? "on" : ""} onClick={() => switchLang("ne")}>ने</button>
              </div>
              <button className={`icon ${speakOn ? "on" : ""}`} onClick={() => { speechSynthesis?.cancel(); setSpeakOn(!speakOn); }} aria-pressed={speakOn} title="Read answers aloud">🔊</button>
              <button className="icon" onClick={() => { speechSynthesis?.cancel(); setOpen(false); }} aria-label="Close chat">✕</button>
            </div>
          </div>

          <div className="chat-body" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`bubble ${m.role}`}>
                <p>{m.content}</p>
                {m.sources?.length > 0 && (
                  <div className="srcs">
                    <span>{t.from}:</span>
                    {m.sources.map((s) => <button key={s.section} onClick={() => jump(s.section)}>{SECTION_NAME[s.section]}</button>)}
                  </div>
                )}
              </div>
            ))}
            {busy && <div className="bubble assistant"><p className="typing"><i /><i /><i /></p></div>}
            {msgs.length === 1 && (
              <div className="sugg">{t.suggestions.map((s) => <button key={s} onClick={() => ask(s)}>{s}</button>)}</div>
            )}
            <div ref={endRef} />
          </div>

          <form className="chat-input" onSubmit={(e) => { e.preventDefault(); ask(input); }}>
            <button type="button" className={`mic ${listening ? "live" : ""}`} onClick={toggleMic} aria-label={listening ? "Stop listening" : "Speak your question"} aria-pressed={listening}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
            </button>
            <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={300} placeholder={listening ? t.listening : t.ph} aria-label="Your question" />
            <button className="send" disabled={busy || !input.trim()} aria-label="Send">➤</button>
          </form>
        </div>
      )}
    </>
  );
}
