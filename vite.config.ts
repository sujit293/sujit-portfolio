import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import cv from "./scripts/cv-plugin";

export default defineConfig({
  plugins: [react(), cv()],
  build: { target: "es2022" },
  server: { proxy: { "/api": "http://localhost:3001" } },
});
