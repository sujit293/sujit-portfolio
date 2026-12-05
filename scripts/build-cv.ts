// Manual run: `bun run cv` regenerates public/Sujit_Pangeni_CV.pdf from src/data/profile.ts.
import path from "node:path";
import { writeCv } from "../src/cv/generate";
import { profile } from "../src/data/profile";

await writeCv(profile, path.resolve(import.meta.dirname, ".."));
