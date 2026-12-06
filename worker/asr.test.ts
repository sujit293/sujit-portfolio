// bun test worker
import { beforeEach, expect, test } from "bun:test";
import { handleAsr, asrConfig, resetState, sniff, type Env } from "./asr";

const env: Env = { ASSETS: { fetch: async () => new Response("") }, GROQ_API_KEY: "k", MAX_AUDIO_MB: "1", RATE_PER_MINUTE: "3", RATE_PER_DAY: "5", MAX_CONCURRENT: "1", DAILY_AUDIO_SECONDS: "100" };
const wav = (n = 4000) => { const b = new Uint8Array(n); b.set([..."RIFF"].map((c) => c.charCodeAt(0)), 0); b.set([..."WAVE"].map((c) => c.charCodeAt(0)), 8); b[n - 1] = Math.random() * 255; return b; };
const req = (file: Uint8Array | null, extra: Record<string, string> = {}, headers: Record<string, string> = {}) => {
  const fd = new FormData();
  if (file) fd.set("file", new File([file], "x.wav"));
  for (const [k, v] of Object.entries(extra)) fd.set(k, v);
  return new Request("https://site.test/api/asr", { method: "POST", body: fd, headers: { "cf-connecting-ip": "1.1.1.1", ...headers } });
};
const groq = (status: number, body: unknown, headers: Record<string, string> = {}) => {
  const calls: { form: FormData; auth: string | null }[] = [];
  globalThis.fetch = (async (_u: unknown, init: any) => { calls.push({ form: init.body, auth: init.headers.authorization }); return new Response(JSON.stringify(body), { status, headers }); }) as any;
  return calls;
};
beforeEach(resetState);

test("sniff recognises containers and rejects others", () => {
  expect(sniff(wav())).toBe("wav");
  expect(sniff(new TextEncoder().encode("hello world, not audio"))).toBeNull();
});

test("success: forwards model + language, maps detected language, hides the key from the response", async () => {
  const calls = groq(200, { text: " नमस्ते ", language: "nepali", duration: 12 });
  const r = await handleAsr(req(wav(), { language: "auto" }), env);
  const j: any = await r.json();
  expect(r.status).toBe(200);
  expect(j).toMatchObject({ text: "नमस्ते", language: "ne", supported: true, duration: 12, cached: false });
  expect(calls[0].form.get("model")).toBe("whisper-large-v3-turbo");
  expect(calls[0].form.has("language")).toBe(false);
  expect(JSON.stringify(j)).not.toContain("Bearer");
});

test("explicit language is passed to the provider", async () => {
  const calls = groq(200, { text: "hi", language: "hindi", duration: 1 });
  await handleAsr(req(wav(), { language: "hi" }), env);
  expect(calls[0].form.get("language")).toBe("hi");
});

test("unsupported detected language is flagged", async () => {
  groq(200, { text: "bonjour", language: "french", duration: 1 });
  const j: any = await (await handleAsr(req(wav()), env)).json();
  expect(j.supported).toBe(false);
});

test("validation: missing file, tiny, huge, bad type, bad language", async () => {
  groq(200, {});
  expect((await handleAsr(req(null), env)).status).toBe(400);
  expect((await handleAsr(req(new Uint8Array(10)), env)).status).toBe(400);
  expect((await handleAsr(req(wav(1024 * 1024 + 10)), env)).status).toBe(413);
  expect((await handleAsr(req(new TextEncoder().encode("x".repeat(3000))), env)).status).toBe(415);
  expect((await handleAsr(req(wav(), { language: "fr" }), env)).status).toBe(400);
});

test("provider 429 becomes a clear 429 and never calls another provider", async () => {
  const calls = groq(429, { error: { message: "rate" } }, { "retry-after": "42" });
  const r = await handleAsr(req(wav()), env);
  const j: any = await r.json();
  expect(r.status).toBe(429);
  expect(j.code).toBe("provider_quota");
  expect(j.retryAfter).toBe(42);
  expect(calls.length).toBe(1);
});

test("provider auth failure is reported as a server problem", async () => {
  groq(401, { error: { message: "bad key" } });
  expect((await handleAsr(req(wav()), env)).status).toBe(502);
});

test("per-minute rate limit", async () => {
  groq(200, { text: "a", language: "english", duration: 1 });
  for (let i = 0; i < 3; i++) expect((await handleAsr(req(wav()), env)).status).toBe(200);
  const r = await handleAsr(req(wav()), env);
  expect(r.status).toBe(429);
  expect(r.headers.get("retry-after")).toBeTruthy();
});

test("identical audio is served from cache without a provider call", async () => {
  const calls = groq(200, { text: "a", language: "english", duration: 1 });
  const f = wav();
  await handleAsr(req(f), env);
  const j: any = await (await handleAsr(req(f), env)).json();
  expect(j.cached).toBe(true);
  expect(calls.length).toBe(1);
});

test("daily audio budget stops further calls", async () => {
  groq(200, { text: "a", language: "english", duration: 150 });
  expect((await handleAsr(req(wav()), env)).status).toBe(200);
  expect(((await (await handleAsr(req(wav()), env)).json()) as any).code).toBe("budget");
});

test("concurrency cap", async () => {
  let release!: () => void;
  globalThis.fetch = (async () => { await new Promise<void>((r) => (release = r)); return new Response(JSON.stringify({ text: "a", language: "english", duration: 1 })); }) as any;
  const first = handleAsr(req(wav()), env);
  await new Promise((r) => setTimeout(r, 20));
  expect(((await (await handleAsr(req(wav()), env)).json()) as any).code).toBe("busy");
  release(); await first;
});

test("access code and origin checks", async () => {
  groq(200, { text: "a", language: "english", duration: 1 });
  const locked = { ...env, ASR_ACCESS_CODE: "sesame" };
  expect((await handleAsr(req(wav()), locked)).status).toBe(401);
  expect((await handleAsr(req(wav(), {}, { "x-access-code": "sesame" }), locked)).status).toBe(200);
  expect((await handleAsr(req(wav(), {}, { origin: "https://evil.test" }), env)).status).toBe(403);
});

test("not configured without a key; config never leaks secrets", async () => {
  expect((await handleAsr(req(wav()), { ...env, GROQ_API_KEY: undefined })).status).toBe(503);
  const c = JSON.stringify(await asrConfig({ ...env, ASR_ACCESS_CODE: "sesame" }).json());
  expect(c).not.toContain("sesame");
  expect(c).not.toContain('"k"');
});
