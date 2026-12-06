import { asrConfig, handleAsr, type Env } from "./asr";

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(req.url);

    if (pathname === "/api/asr/config" && req.method === "GET") return asrConfig(env);
    if (pathname === "/api/asr") {
      if (req.method !== "POST") return new Response(JSON.stringify({ error: "Use POST." }), { status: 405, headers: { allow: "POST", "content-type": "application/json" } });
      return handleAsr(req, env);
    }
    // the portfolio chatbot and contact form still run on the Express server (see README)
    if (pathname.startsWith("/api/"))
      return new Response(JSON.stringify({ error: "This endpoint isn't available on the Worker deployment yet." }), { status: 501, headers: { "content-type": "application/json" } });

    return env.ASSETS.fetch(req);
  },
};
