import path from "node:path";
import type { Plugin } from "vite";
import { writeCv } from "../src/cv/generate";
import type { Profile } from "../src/data/types";

const PROFILE = "/src/data/profile.ts";

/**
 * Keeps public/Sujit_Pangeni_CV.pdf in step with src/data/profile.ts:
 * regenerated at the start of every build, and again whenever the profile is saved in dev.
 */
export default function cvPlugin(): Plugin {
  let root = process.cwd();
  return {
    name: "cv-pdf",
    configResolved(cfg) { root = cfg.root; },

    async buildStart() {
      if (this.meta.watchMode) return;              // dev server handles its own regeneration
      const mod = await import(path.join(root, "src/data/profile.ts"));
      await writeCv(mod.profile as Profile, root);
    },

    async configureServer(server) {
      const run = async () => {
        try {
          const mod = await server.ssrLoadModule(PROFILE);
          await writeCv(mod.profile as Profile, root);
        } catch (e) { server.config.logger.error(`[cv] ${(e as Error).message}`); }
      };
      await run();
      server.watcher.on("change", (file) => {
        if (file.replace(/\\/g, "/").endsWith(PROFILE)) { server.moduleGraph.invalidateAll(); run().then(() => server.ws.send({ type: "full-reload" })); }
      });
    },
  };
}
