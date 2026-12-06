// Local dev server for the Worker, run under Bun (wrangler itself needs Node, which this machine doesn't have).
// It runs the exact same worker/index.ts, with vars from wrangler.jsonc and secrets from .dev.vars.
// Deploying still uses wrangler (see README).
import fs from "node:fs";
import worker from "../worker/index";
import type { Env } from "../worker/asr";

const strip = (s: string) => s.replace(/^\s*\/\/.*$/gm, "");
const vars = JSON.parse(strip(fs.readFileSync("wrangler.jsonc", "utf8"))).vars ?? {};
const secrets: Record<string, string> = {};
if (fs.existsSync(".dev.vars"))
  for (const line of fs.readFileSync(".dev.vars", "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && m[2]) secrets[m[1]] = m[2];
  }

const env: Env = { ...vars, ...secrets, ASSETS: { fetch: async () => new Response("Static files are served by Vite in dev.", { status: 404 }) } };
const port = Number(process.env.PORT) || 8787;
(globalThis as any).Bun.serve({ port, fetch: (req: Request) => worker.fetch(req, env) });
console.log(`Worker dev server on http://localhost:${port}  (GROQ_API_KEY ${env.GROQ_API_KEY ? "loaded" : "MISSING: add it to .dev.vars"})`);
