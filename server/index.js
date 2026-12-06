import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildChunks, retrieve, extractiveAnswer, generate, pickLang } from "./rag.js";
// Single source of truth shared with the website and the CV. Bun runs TypeScript directly.
import { profile } from "../src/data/profile.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
const messagesFile = path.join(here, "messages.json");
const dist = path.join(here, "..", "dist");

const app = express();
app.use(express.json({ limit: "20kb" }));

app.get("/api/profile", (_req, res) => res.json(profile));

// Simple per-IP rate limit: 5 messages / 10 min
const hits = new Map();
app.post("/api/contact", (req, res) => {
  const now = Date.now();
  const recent = (hits.get(req.ip) || []).filter((t) => now - t < 600_000);
  if (recent.length >= 5) return res.status(429).json({ error: "Too many messages, try later." });

  const { name, email, message } = req.body || {};
  const ok = (s, max) => typeof s === "string" && s.trim().length > 0 && s.length <= max;
  if (!ok(name, 100) || !ok(message, 2000) || !ok(email, 200) || !/^\S+@\S+\.\S+$/.test(email))
    return res.status(400).json({ error: "Please fill in name, a valid email and a message." });

  hits.set(req.ip, [...recent, now]);
  let all = [];
  try { all = JSON.parse(fs.readFileSync(messagesFile, "utf8")); } catch {}
  all.push({ name: name.trim(), email: email.trim(), message: message.trim(), at: new Date().toISOString() });
  fs.writeFileSync(messagesFile, JSON.stringify(all, null, 2));
  res.json({ ok: true });
});

// ---- Chatbot (RAG) ----
const ragIndex = buildChunks(profile);
const chatHits = new Map();
app.post("/api/chat", async (req, res) => {
  const now = Date.now();
  const recent = (chatHits.get(req.ip) || []).filter((t) => now - t < 60_000);
  if (recent.length >= 12) return res.status(429).json({ error: "Slow down a little, please." });
  chatHits.set(req.ip, [...recent, now]);

  const query = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!query || query.length > 300) return res.status(400).json({ error: "Please ask a short question (max 300 characters)." });

  // keep only a few well-formed prior turns
  const history = (Array.isArray(req.body.history) ? req.body.history : [])
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-4).map((m) => ({ role: m.role, content: m.content.slice(0, 500) }));
  while (history.length && history[0].role !== "user") history.shift();

  const lang = pickLang(req.body?.lang, query);
  const hits = retrieve(ragIndex, query, 3);
  const sources = [...new Map(hits.map((h) => [h.section, { section: h.section, title: h.title }])).values()];
  let answer, mode = "retrieval";
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (apiKey && hits.length) {
    try { answer = await generate({ apiKey, query, history, hits, lang }); mode = "llm"; }
    catch (e) { console.error("LLM failed, using fallback:", e.message); }
  }
  res.json({ answer: answer || extractiveAnswer(hits, query, lang), sources, mode });
});

if (fs.existsSync(dist)) {
  app.use(express.static(dist, {
    setHeaders(res, file) { if (file.endsWith(".pdf")) res.setHeader("Cache-Control", "public, max-age=0, must-revalidate"); },
  }));
  app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));
}

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
