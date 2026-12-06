/**
 * Free text-to-speech using the browser's built-in voices (Web Speech API).
 * No server, no API key, no quota. Voice availability depends on the device:
 * English is nearly universal, Hindi is common, Nepali is rare (we fall back to a Hindi voice, which reads Devanagari).
 */
export type TtsLang = "en" | "hi" | "ne";
export type TtsResult = "ok" | "no-voice" | "unsupported";

export const ttsSupported = typeof window !== "undefined" && "speechSynthesis" in window;

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  const now = speechSynthesis.getVoices();
  if (now.length) return Promise.resolve(now);
  // Chrome fills the list asynchronously; the first call is often empty
  return new Promise((resolve) => {
    const done = () => resolve(speechSynthesis.getVoices());
    speechSynthesis.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 1500);
  });
}

const quality = (v: SpeechSynthesisVoice) => (/google|natural|neural|online/i.test(v.name) ? 2 : 0) + (v.localService ? 0 : 1);

async function pickVoice(lang: TtsLang) {
  const voices = await loadVoices();
  const order = lang === "ne" ? ["ne", "hi"] : [lang];
  for (const p of order) {
    const match = voices.filter((v) => v.lang.toLowerCase().replace("_", "-").startsWith(p)).sort((a, b) => quality(b) - quality(a));
    if (match[0]) return match[0];
  }
  return null;
}

/** Plain speakable text: no markdown, no URLs. */
const clean = (t: string) => t.replace(/https?:\/\/\S+/g, "").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim();

/** Short chunks: Chrome silently stops long utterances after ~15 s. */
function chunks(text: string, max = 180) {
  const out: string[] = [];
  let cur = "";
  for (const s of text.split(/(?<=[.!?।])\s+/)) {
    if ((cur + " " + s).length > max && cur) { out.push(cur); cur = s; } else cur = cur ? `${cur} ${s}` : s;
  }
  if (cur) out.push(cur);
  return out.flatMap((c) => (c.length > max * 1.5 ? c.match(new RegExp(`.{1,${max}}(\\s|$)`, "g")) ?? [c] : [c]));
}

export function stopSpeaking() { if (ttsSupported) speechSynthesis.cancel(); }

/** Speak `text`. `ui` is the language the visitor chose; Devanagari text uses it (or Nepali when the UI is English). */
export async function speak(text: string, ui: TtsLang, onEnd?: () => void): Promise<TtsResult> {
  if (!ttsSupported) return "unsupported";
  const t = clean(text);
  if (!t) return "ok";
  const lang: TtsLang = /[ऀ-ॿ]/.test(t) ? (ui === "en" ? "ne" : ui) : "en";
  const voice = await pickVoice(lang);
  if (!voice) return "no-voice";
  speechSynthesis.cancel();
  const parts = chunks(t);
  parts.forEach((part, i) => {
    const u = new SpeechSynthesisUtterance(part);
    u.voice = voice; u.lang = voice.lang; u.rate = 1;
    if (i === parts.length - 1) { u.onend = () => onEnd?.(); u.onerror = () => onEnd?.(); }
    speechSynthesis.speak(u);
  });
  return "ok";
}
