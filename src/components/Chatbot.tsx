import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, MessageCircle, Mic, Square, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { FAQ } from "../data/faq";
import { speak as say, stopSpeaking, ttsSupported } from "../lib/tts";
import { ease } from "./ui";

type Lang = "en" | "hi" | "ne";
interface AsrConfig { configured: boolean; accessCodeRequired: boolean; maxBytes: number; maxSeconds: number }
const LISTEN_MAX = 30;   // questions are short; cap recordings to save free quota
const SR_LANG = { en: "en-US", hi: "hi-IN", ne: "ne-NP" } as const;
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
    ph: "Ask a question…", suggestions: FAQ.en,
    listen: "Listen", stop: "Stop", novoice: "No voice for this language is installed on this device. Add one in your system language settings, or try Chrome or Edge.",
    listening: "Listening…", transcribing: "Transcribing…", denied: "Microphone access was blocked. Allow it in your browser, or type instead.", nomic: "Voice input isn't supported in this browser. Try Chrome or Edge.",
    err: "Sorry, I couldn't reach the server. Is it running?", from: "From",
  },
  hi: {
    hello: "नमस्ते! इस साइट के बारे में कुछ भी पूछिए: मेरे लक्ष्य, प्रोजेक्ट, स्किल या सफ़र। आप टाइप कर सकते हैं, या माइक दबाकर बोल सकते हैं।",
    ph: "सवाल पूछिए…", suggestions: FAQ.hi,
    listen: "सुनें", stop: "रोकें", novoice: "इस डिवाइस में हिंदी/नेपाली आवाज़ इंस्टॉल नहीं है। अपने सिस्टम की भाषा सेटिंग में वॉइस जोड़ें, या Chrome/Edge आज़माइए।",
    listening: "सुन रहा हूँ…", transcribing: "लिख रहा हूँ…", nomic: "इस ब्राउज़र में आवाज़ इनपुट उपलब्ध नहीं है। Chrome या Edge आज़माइए।", denied: "माइक की अनुमति नहीं मिली। ब्राउज़र में अनुमति दीजिए या टाइप कीजिए।",
    err: "माफ़ कीजिए, सर्वर तक नहीं पहुँच सका।", from: "स्रोत",
  },
  ne: {
    hello: "नमस्ते! यस साइटबारे जे पनि सोध्नुहोस्: मेरा लक्ष्य, परियोजना, सीप वा यात्रा। टाइप गर्न सक्नुहुन्छ, वा माइक थिचेर नेपालीमा बोल्नुहोस्।",
    ph: "प्रश्न सोध्नुहोस्…", suggestions: FAQ.ne,
    listen: "सुन्नुहोस्", stop: "रोक्नुहोस्", novoice: "यो उपकरणमा नेपाली/हिन्दी आवाज स्थापना गरिएको छैन। सिस्टमको भाषा सेटिङमा भ्वाइस थप्नुहोस्, वा Chrome/Edge प्रयोग गर्नुहोस्।",
    listening: "सुन्दै छु…", transcribing: "लेख्दै छु…", denied: "माइकको अनुमति दिइएन। ब्राउजरमा अनुमति दिनुहोस् वा टाइप गर्नुहोस्।", nomic: "यो ब्राउजरमा आवाज इनपुट समर्थित छैन। Chrome वा Edge प्रयोग गर्नुहोस्।",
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
  const [transcribing, setTranscribing] = useState(false);
  const [asr, setAsr] = useState<AsrConfig | null>(null);
  const recRef = useRef<Recognition | null>(null);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<number>();
  const endRef = useRef<HTMLDivElement>(null);
  const t = T[lang];

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs, busy]);
  useEffect(() => () => { recRef.current?.abort(); mediaRef.current?.stop(); clearTimeout(timerRef.current); stopSpeaking(); }, []);
  // is server-side speech recognition (Groq Whisper) available? If not, the mic uses the browser's own.
  useEffect(() => {
    if (!open || asr) return;
    fetch("/api/asr/config").then((r) => (r.ok ? r.json() : null)).then((c) => c && setAsr(c)).catch(() => {});
  }, [open, asr]);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  function switchLang(l: Lang) {
    stopSpeaking(); setSpeakingIdx(null); setTtsNote(false);
    setLang(l);
    setMsgs((m) => (m.length === 1 ? [{ role: "assistant", content: T[l].hello }] : m));
  }

  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const [ttsNote, setTtsNote] = useState(false);

  // read one answer aloud (free: the browser's own voices); a second click stops it
  async function speakMsg(text: string, idx: number) {
    if (speakingIdx === idx) { stopSpeaking(); setSpeakingIdx(null); return; }
    setTtsNote(false);
    const r = await say(text, lang, () => setSpeakingIdx((c) => (c === idx ? null : c)));
    if (r === "ok") setSpeakingIdx(idx); else { setSpeakingIdx(null); setTtsNote(true); }
  }

  async function ask(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const history = msgs.slice(1).map(({ role, content }) => ({ role, content }));
    setMsgs((m) => [...m, { role: "user", content: q }]);
    setInput(""); setBusy(true);
    try {
      const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: q, history, lang }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "error");
      setMsgs((m) => [...m, { role: "assistant", content: data.answer, sources: data.sources }]);
      if (speakOn) speakMsg(data.answer, msgs.length + 1);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "";
      setMsgs((m) => [...m, { role: "assistant", content: msg && msg !== "Failed to fetch" && msg !== "error" ? msg : t.err }]);
    } finally { setBusy(false); }
  }

  // Preferred path: record, send to the Worker (Groq Whisper), then ask with the transcript.
  async function recordAndTranscribe() {
    let stream: MediaStream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch { return setMsgs((m) => [...m, { role: "assistant", content: t.denied }]); }
    const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find((m) => MediaRecorder.isTypeSupported(m));
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = async () => {
      stream.getTracks().forEach((x) => x.stop());
      clearTimeout(timerRef.current);
      setListening(false);
      const type = rec.mimeType || "audio/webm";
      const blob = new Blob(chunks, { type });
      if (blob.size < 1024) return;
      setTranscribing(true);
      try {
        const fd = new FormData();
        fd.set("file", new File([blob], `q.${type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm"}`, { type }));
        fd.set("language", lang);
        const r = await fetch("/api/asr", { method: "POST", body: fd });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || "error");
        setTranscribing(false);
        if (j.text?.trim()) ask(j.text.slice(0, 300)); else setInput("");
      } catch (e) {
        setTranscribing(false);
        const msg = e instanceof Error ? e.message : "";
        setMsgs((m) => [...m, { role: "assistant", content: msg && msg !== "error" && msg !== "Failed to fetch" ? msg : t.err }]);
      }
    };
    mediaRef.current = rec;
    rec.start();
    setListening(true);
    timerRef.current = window.setTimeout(() => rec.state === "recording" && rec.stop(), Math.min(asr?.maxSeconds ?? LISTEN_MAX, LISTEN_MAX) * 1000);
  }

  // Fallback: the browser's own recognizer (no server, no quota).
  function browserListen() {
    if (!SR) return setMsgs((m) => [...m, { role: "assistant", content: t.nomic }]);
    const rec = new SR();
    rec.lang = SR_LANG[lang];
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

  function toggleMic() {
    if (transcribing) return;
    if (listening) return mediaRef.current?.state === "recording" ? mediaRef.current.stop() : recRef.current?.stop();
    stopSpeaking();
    const server = asr?.configured && !asr.accessCodeRequired && !!navigator.mediaDevices && typeof MediaRecorder !== "undefined";
    return server ? recordAndTranscribe() : browserListen();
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
                <p className="label mt-1">English · हिन्दी · नेपाली</p>
              </div>
              <div className="flex items-center gap-1">
                <div className="mr-1 flex overflow-hidden rounded-full border border-line/20 text-xs" role="group" aria-label="Language">
                  {(["en", "hi", "ne"] as Lang[]).map((l) => (
                    <button key={l} onClick={() => switchLang(l)} aria-pressed={lang === l} className={`px-2.5 py-1 transition-colors ${lang === l ? "bg-ink text-bg" : "text-mute hover:text-ink"}`}>{l === "en" ? "EN" : l === "hi" ? "हि" : "ने"}</button>
                  ))}
                </div>
                <button onClick={() => { stopSpeaking(); setSpeakingIdx(null); setSpeakOn(!speakOn); }} aria-pressed={speakOn} aria-label="Read new answers aloud automatically" title="Read answers aloud automatically" className={`grid h-8 w-8 place-items-center ${speakOn ? "text-accent" : "text-mute hover:text-ink"}`}>
                  {speakOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
                </button>
                <button onClick={() => { stopSpeaking(); setOpen(false); }} aria-label="Close chat" className="grid h-8 w-8 place-items-center text-mute hover:text-ink"><X size={16} /></button>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
              {msgs.map((m, i) => (
                <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
                  <div className={`max-w-[88%] px-3.5 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "bg-ink text-bg" : "bg-raise"}`}>
                    <p className="whitespace-pre-wrap">{m.content}</p>
                    {m.role === "assistant" && ttsSupported && i > 0 && (
                      <button onClick={() => speakMsg(m.content, i)} aria-label={speakingIdx === i ? t.stop : t.listen} title={speakingIdx === i ? t.stop : t.listen} className={`mt-2 inline-flex items-center gap-1 text-xs transition-colors ${speakingIdx === i ? "text-accent" : "text-mute hover:text-ink"}`}>
                        {speakingIdx === i ? <Square size={11} fill="currentColor" /> : <Volume2 size={13} />} {speakingIdx === i ? t.stop : t.listen}
                      </button>
                    )}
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
              {ttsNote && <p className="text-xs text-mute" role="status">{t.novoice}</p>}
              <div ref={endRef} />
            </div>

            <form onSubmit={onSubmit} className="flex items-center gap-1 border-t border-line/15 p-2">
              <button type="button" onClick={toggleMic} disabled={transcribing} aria-pressed={listening} aria-label={listening ? "Stop listening" : "Speak your question"} className={`grid h-10 w-10 shrink-0 place-items-center rounded-full transition-colors ${listening ? "bg-accent text-onaccent" : "text-mute hover:text-ink"}`}>
                <Mic size={18} strokeWidth={1.7} />
              </button>
              <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={300} placeholder={transcribing ? t.transcribing : listening ? t.listening : t.ph} aria-label="Your question" className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm outline-none placeholder:text-mute" />
              <button disabled={busy || !input.trim()} aria-label="Send" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-bg transition-opacity disabled:opacity-30"><ArrowUp size={18} /></button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
