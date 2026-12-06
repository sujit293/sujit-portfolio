/**
 * Stage 1: speech recognition through Groq Whisper (free tier).
 *
 * Rules this file enforces:
 *  - the Groq key lives only in a Cloudflare secret, never in the browser bundle
 *  - every request is validated (size, type, magic bytes, language) before it costs quota
 *  - a failed or throttled call returns a clear error. It never retries on another, paid provider.
 *
 * Limiter state is held in memory inside one Worker isolate, so it is best effort. Stage 2 moves the
 * counters into D1 to make them global.
 */

export interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  GROQ_API_KEY?: string;       // secret
  ASR_ACCESS_CODE?: string;    // secret (optional). When set, callers must send it.
  MAX_AUDIO_MB?: string;
  MAX_AUDIO_SECONDS?: string;  // advertised to the UI for recordings
  RATE_PER_MINUTE?: string;
  RATE_PER_DAY?: string;
  MAX_CONCURRENT?: string;
  DAILY_AUDIO_SECONDS?: string;
}

export const GROQ_URL = "https://api.groq.com/openai/v1/audio/transcriptions";
export const GROQ_MODEL = "whisper-large-v3-turbo";
export const LANGUAGES = ["auto", "en", "hi", "ne"] as const;
const NAME_TO_CODE: Record<string, string> = { english: "en", hindi: "hi", nepali: "ne" };

const num = (v: string | undefined, d: number) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : d; };
export const limits = (env: Env) => ({
  maxBytes: num(env.MAX_AUDIO_MB, 20) * 1024 * 1024,
  maxSeconds: num(env.MAX_AUDIO_SECONDS, 300),
  perMinute: num(env.RATE_PER_MINUTE, 5),
  perDay: num(env.RATE_PER_DAY, 30),
  concurrent: num(env.MAX_CONCURRENT, 2),
  dailySeconds: num(env.DAILY_AUDIO_SECONDS, 3600),
});

// ---- in-isolate state ----
const state = { hits: new Map<string, number[]>(), inflight: 0, day: "", seconds: 0, cache: new Map<string, { at: number; body: unknown }>() };
export function resetState() { state.hits.clear(); state.inflight = 0; state.day = ""; state.seconds = 0; state.cache.clear(); }
const CACHE_MAX = 20, CACHE_TTL = 10 * 60_000;

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...headers } });
const fail = (status: number, error: string, extra: Record<string, unknown> = {}, headers: Record<string, string> = {}) => json({ error, ...extra }, status, headers);

export function asrConfig(env: Env) {
  const l = limits(env);
  return json({
    configured: Boolean(env.GROQ_API_KEY),
    accessCodeRequired: Boolean(env.ASR_ACCESS_CODE),
    maxBytes: l.maxBytes, maxSeconds: l.maxSeconds, languages: LANGUAGES, model: GROQ_MODEL,
    perMinute: l.perMinute, perDay: l.perDay,
  });
}

/** Identify the container from its first bytes, so a renamed file can't slip through. */
export function sniff(b: Uint8Array): "wav" | "ogg" | "flac" | "webm" | "m4a" | "mp3" | null {
  const at = (o: number, t: string) => [...t].every((c, i) => b[o + i] === c.charCodeAt(0));
  if (b.length < 12) return null;
  if (at(0, "RIFF") && at(8, "WAVE")) return "wav";
  if (at(0, "OggS")) return "ogg";
  if (at(0, "fLaC")) return "flac";
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return "webm";
  if (at(4, "ftyp")) return "m4a";
  if (at(0, "ID3") || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0)) return "mp3";
  return null;
}
const MIME: Record<string, string> = { wav: "audio/wav", ogg: "audio/ogg", flac: "audio/flac", webm: "audio/webm", m4a: "audio/mp4", mp3: "audio/mpeg" };

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
async function sha256(buf: ArrayBuffer) {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", buf));
  return [...h].map((x) => x.toString(16).padStart(2, "0")).join("");
}

export async function handleAsr(req: Request, env: Env): Promise<Response> {
  const l = limits(env);
  if (!env.GROQ_API_KEY) return fail(503, "Speech recognition isn't configured on this server yet.", { code: "not_configured" });

  // only our own pages may call this (a browser always sends Origin on POST)
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(req.url).host) return fail(403, "Cross-site requests are not allowed.", { code: "forbidden" });

  if (env.ASR_ACCESS_CODE && !safeEqual(req.headers.get("x-access-code") || "", env.ASR_ACCESS_CODE))
    return fail(401, "A valid access code is required.", { code: "access_code" });

  // cheap rejection before reading the body
  const declared = Number(req.headers.get("content-length") || 0);
  if (declared > l.maxBytes + 256 * 1024) return fail(413, `That file is too large. The limit is ${Math.round(l.maxBytes / 1048576)} MB.`, { code: "too_large" });

  // per-IP rate limit
  const ip = req.headers.get("cf-connecting-ip") || "local";
  const now = Date.now();
  const mine = (state.hits.get(ip) || []).filter((t) => now - t < 86_400_000);
  const lastMinute = mine.filter((t) => now - t < 60_000);
  if (lastMinute.length >= l.perMinute) {
    const wait = Math.ceil((60_000 - (now - lastMinute[0])) / 1000);
    return fail(429, `Too many requests. Try again in ${wait}s.`, { code: "rate_limited", retryAfter: wait }, { "retry-after": String(wait) });
  }
  if (mine.length >= l.perDay) return fail(429, `Daily limit of ${l.perDay} transcriptions reached. It resets within 24 hours.`, { code: "daily_limit", retryAfter: 3600 }, { "retry-after": "3600" });

  // global daily audio budget (stops the app from burning the shared free quota)
  const today = new Date().toISOString().slice(0, 10);
  if (state.day !== today) { state.day = today; state.seconds = 0; }
  if (state.seconds >= l.dailySeconds) return fail(429, "The daily transcription budget for this site is used up. Please try again tomorrow.", { code: "budget", retryAfter: 3600 }, { "retry-after": "3600" });

  if (state.inflight >= l.concurrent) return fail(429, "The service is busy. Please retry in a few seconds.", { code: "busy", retryAfter: 5 }, { "retry-after": "5" });

  let form: FormData;
  try { form = await req.formData(); } catch { return fail(400, "Send the audio as multipart form data.", { code: "bad_request" }); }
  const file = form.get("file");
  if (!(file instanceof File)) return fail(400, "No audio file was attached.", { code: "no_file" });
  if (file.size < 1024) return fail(400, "That audio is empty or too short.", { code: "too_small" });
  if (file.size > l.maxBytes) return fail(413, `That file is too large. The limit is ${Math.round(l.maxBytes / 1048576)} MB.`, { code: "too_large" });

  const language = String(form.get("language") || "auto");
  if (!(LANGUAGES as readonly string[]).includes(language)) return fail(400, "Language must be auto, en, hi or ne.", { code: "bad_language" });

  const bytes = await file.arrayBuffer();
  const kind = sniff(new Uint8Array(bytes, 0, Math.min(bytes.byteLength, 16)));
  if (!kind) return fail(415, "That doesn't look like a supported audio file. Use WAV, MP3, M4A, OGG, FLAC or WebM.", { code: "bad_type" });

  // identical audio + language: reuse the earlier result, no quota spent
  const key = `${await sha256(bytes)}:${language}`;
  const hit = state.cache.get(key);
  if (hit && now - hit.at < CACHE_TTL) return json({ ...(hit.body as object), cached: true });

  state.hits.set(ip, [...mine, now]);
  state.inflight++;
  try {
    const out = new FormData();
    out.set("file", new File([bytes], `audio.${kind}`, { type: MIME[kind] }));
    out.set("model", GROQ_MODEL);
    out.set("response_format", "verbose_json");
    out.set("temperature", "0");
    if (language !== "auto") out.set("language", language);

    let r: Response;
    try {
      r = await fetch(GROQ_URL, { method: "POST", headers: { authorization: `Bearer ${env.GROQ_API_KEY}` }, body: out, signal: AbortSignal.timeout(60_000) });
    } catch {
      return fail(504, "The speech provider didn't answer in time. Please try again.", { code: "provider_timeout" });
    }

    const quota: Record<string, string> = {};
    r.headers.forEach((v, k) => { if (k.startsWith("x-ratelimit-") || k === "retry-after") quota[k] = v; });

    if (!r.ok) {
      const detail = await r.json().then((j: any) => String(j?.error?.message || "")).catch(() => "");
      console.warn("groq error", r.status, detail.slice(0, 200));
      if (r.status === 429) {
        const wait = Number(quota["retry-after"]) || 60;
        return fail(429, `The free speech-to-text quota (Groq) is exhausted or throttled. Try again in about ${wait}s. Nothing was charged and no other provider was used.`,
          { code: "provider_quota", retryAfter: wait, quota }, { "retry-after": String(wait) });
      }
      if (r.status === 413) return fail(413, "The provider rejected the file as too large.", { code: "too_large" });
      if (r.status === 401 || r.status === 403) return fail(502, "The server's speech provider key was rejected. The site owner needs to check it.", { code: "provider_auth" });
      if (r.status === 400) return fail(400, "The provider couldn't read that audio. Try another file or format.", { code: "provider_rejected" });
      return fail(502, "The speech provider had a problem. Please try again shortly.", { code: "provider_error" });
    }

    const data: any = await r.json();
    const duration = Number(data.duration) || 0;
    state.seconds += duration;
    const detected = NAME_TO_CODE[String(data.language || "").toLowerCase()] || String(data.language || "") || null;
    const body = {
      text: String(data.text || "").trim(),
      language: language !== "auto" ? language : detected,
      detected,
      supported: language !== "auto" || (detected !== null && detected in { en: 1, hi: 1, ne: 1 }),
      duration, cached: false, quota,
    };
    state.cache.set(key, { at: now, body });
    if (state.cache.size > CACHE_MAX) state.cache.delete(state.cache.keys().next().value as string);
    return json(body);
  } finally {
    state.inflight--;
  }
}
