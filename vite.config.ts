import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import cv from "./scripts/cv-plugin";

export default defineConfig({
  plugins: [react(), cv()],
  build: { target: "es2022" },
  // the speech Worker (wrangler dev, :8787) handles /api/asr; the Express server handles the rest
  server: { proxy: { "/api/asr": "http://localhost:8787", "/api": "http://localhost:3001" } },
});
