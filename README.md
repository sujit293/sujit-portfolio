# Sujit Pangeni — Personal Portfolio

A futuristic, illustrated personal portfolio for **Sujit Pangeni** (Butwal, Nepal), an AI Engineer working on Speech AI, multilingual ASR, TTS, continual learning and Mamba / state-space models. It has a RAG chatbot that answers questions about him in English or Nepali, by typing or by voice.

## Design

An editorial look rather than a template: warm paper and ink colours, one vermilion accent, a large serif display face (Instrument Serif) set against Inter Tight and JetBrains Mono, a 12-column guide grid, numbered sections and asymmetric layouts. Light and dark themes are both supported, and Aims and Contact stay dark in either theme.

## Features

- **Hero**: oversized name with a masked word reveal, a parallax portrait, a live Nepal time stamp, a quiet waveform strip and a marquee of focus areas and tools.
- **Sections**: About (words darken as you scroll), Aims, Work (filterable, expandable project index), Journey (a timeline line that draws as you scroll), Skills and Contact.
- **Motion**: Framer Motion for the entrance curtain, scroll reveals, parallax, layout transitions and the mobile menu. CSS smooth scrolling. All of it respects `prefers-reduced-motion`.
- **RAG chatbot** (bottom-right): answers about the portfolio in English or Nepali, types or speaks (Web Speech API, `ne-NP` / `en-US`), can read answers aloud, and links to the section it drew from. Works without an API key; an Anthropic key adds generated answers.
- **Contact form** with validation and rate limiting. Messages are saved to `server/messages.json`.
- **Accessibility and SEO**: semantic landmarks, skip link, focus styles, keyboard-usable menu and chat, meta and Open Graph tags, JSON-LD `Person` data.
- **Responsive** from 360px up, with no horizontal overflow.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 18, TypeScript, Vite 5, Tailwind CSS 3, Framer Motion, Lucide icons |
| CV | pdf-lib (generation), pdf.js (in-page viewer) |
| Backend | Express 4 (ES modules) |
| Runtime | Bun 1.3.x (Node is not required) |
| RAG | BM25 retrieval over profile chunks, Nepali stemming and keyword mapping |
| Voice | Web Speech API |

## Project structure

```
Website/
|-- index.html            Meta tags, JSON-LD, fonts, pre-paint theme script
|-- vite.config.ts        React + CV plugin, proxies /api to localhost:3001
|-- tailwind.config.js    Colour tokens, fonts
|-- public/
|   |-- portrait.jpg, photo.jpg
|   |-- _headers          Cloudflare Pages cache rules (CV always revalidated)
|   `-- Sujit_Pangeni_CV.pdf   GENERATED on every build (git-ignored)
|-- scripts/
|   |-- cv-plugin.ts      Vite plugin: regenerates the PDF on build and when profile.ts is saved
|   `-- build-cv.ts       `bun run cv`: regenerate the PDF by hand
|-- server/
|   |-- index.js          Express app and API routes, serves dist/
|   `-- rag.js            Chunking, BM25 retrieval, optional Claude generation
|-- src/
|   |-- data/
|   |   |-- profile.ts    SINGLE SOURCE OF TRUTH for site, chatbot and CV
|   |   |-- types.ts, format.ts
|   |   `-- cv-meta.json  Content hash + "last updated" date (maintained automatically)
|   |-- cv/
|   |   |-- pdf.ts        PDF renderer (pdf-lib, pure JS, Workers-safe)
|   |   |-- generate.ts   Build-time writer: hash, timestamp, file output
|   |   `-- cv.ts         Browser helpers: version stamp, download
|   |-- hooks/            useTheme
|   `-- components/       Nav, Intro, Hero, About, Experience, Work, Research, Aims, Journey, Skills, Contact, Chatbot, CvViewer, ui
`-- legacy-v1/            The previous illustrated design (not built; safe to delete)
```

## CV system

`src/data/profile.ts` holds everything: summary, experience, education, publications, projects, skill groups, achievements, certifications and links. The website sections, the chatbot's knowledge and the CV are all generated from it, so there is nothing else to edit.

- **View CV** (nav, hero, contact) opens a full-screen A4 viewer with page navigation, zoom (buttons, `+` / `-` keys) and a Download button. It renders the real PDF, so what you see is what downloads.
- **Download CV** saves `Sujit_Pangeni_CV.pdf` straight from the site (no redirect).
- **The PDF** is a single-column, text-based, ATS-friendly document with clickable email, GitHub and LinkedIn links and a footer showing page number and last-updated date.
- **Automatic updates**: the PDF is regenerated at the start of every `bun run build`, and while `bun run dev` is running it is regenerated each time you save `profile.ts`. `cv-meta.json` stores a hash of the CV content; when the content changes, the "last updated" date moves to today.

Adding a publication, changing the job title, adding a project or adding a skill group item all work the same way: edit `profile.ts`, rebuild, done.

### Cloudflare

- `bun run build` produces a static `dist/` (including the PDF) that Cloudflare Pages can serve as is. Set the build command to `bun run build` and the output directory to `dist`.
- `public/_headers` makes the CV revalidate on every request. Each Pages deploy replaces the file and purges its cache, so visitors get the latest CV after a deploy with no manual invalidation.
- The PDF renderer uses only `pdf-lib` (pure JavaScript), so it would also run inside a Worker if you later want on-demand generation, but a build-time PDF is simpler and faster to serve, so no R2 bucket or extra infrastructure is used.
- The chatbot and contact form need the Express API (`server/`). Cloudflare Pages serves only static files, so those two features need either a separate Node/Bun host or a port to a Worker.

## Running the project

Install Bun, then in the project folder:

```powershell
# Windows PowerShell: make bun available in this window if needed
$env:PATH = "$env:USERPROFILE\.bun\bin;$env:PATH"

bun install
```

**Production-style (one server):**

```powershell
bun run check             # optional: TypeScript type check
bun run cv                # optional: regenerate the CV PDF by hand (build does this too)
bun run build
bun server/index.js        # open http://localhost:3001
```

**Development (hot reload, two terminals):**

```powershell
bun server/index.js        # terminal 1: API on :3001 (needs Bun: it reads src/data/profile.ts directly)
bun run dev                # terminal 2: Vite dev server (proxies /api)
```

If port 3001 is already in use, stop the old server first. Restart the server after editing `src/data/profile.ts` (the website and CV pick it up on rebuild).

### Windows note

Windows Application Control can block Rollup's native binary. `package.json` therefore replaces Rollup with `@rollup/wasm-node` through `overrides` and `resolutions`. Leave those entries in place.

## Editing content

Edit [src/data/profile.ts](src/data/profile.ts). Things that are intentionally blank because they are not verified yet: the portfolio URL (`website`), and the paper's authors, year, DOI and link (`publications`). Fill them in and they appear on the site and the CV automatically.

Contact details currently in use:

- Email: pSujit2022@gmail.com
- GitHub: https://github.com/sujit293
- LinkedIn: https://www.linkedin.com/in/sujit-pangeni-a662a724a/

To change the portrait, replace `public/portrait.jpg` (4:5, about 960×1200) and rebuild.

## API

| Method | Route | Description |
| --- | --- | --- |
| GET | `/api/profile` | Returns the profile JSON |
| POST | `/api/contact` | Validates and saves a message to `server/messages.json` (5 per 10 minutes per client) |
| POST | `/api/chat` | RAG chatbot, body `{ message, lang }` (12 per minute per client) |

## Chatbot (RAG)

1. The profile and About/contact text are split into chunks.
2. A query is tokenised, with Nepali suffix stripping and a Nepali-to-English keyword map. Section names such as "aims" or "projects" boost matching chunks.
3. BM25 ranks the chunks and the top ones become the answer, in extractive mode.
4. If `ANTHROPIC_API_KEY` is set, the retrieved chunks are sent to Claude (`claude-haiku-5-5`, 20-second timeout) to write a natural answer. On any failure it falls back to the extractive answer.

```powershell
$env:ANTHROPIC_API_KEY = "your-key"
bun server/index.js
```

Voice features need a browser with Web Speech support (Chrome or Edge work best). Nepali speech output uses a Nepali voice if installed, otherwise a Hindi voice.

## Known limitations

- The contact form only saves messages to a local file. It does not send email.
- Voice recognition and synthesis depend on the browser and the voices installed.
- The Claude-generated chatbot path has not been tested without an API key.
- Parallax scrolling and frame rate were checked visually, not measured.

## Possible next steps

- Add a Research section (for example the "Mamba Meets U-Net" paper and research interests).
- Send contact-form messages by email.
- Deploy the site.


## Voice questions (speech to text in "Ask me")

The chat accepts typed or spoken questions in English, Hindi and Nepali. The mic records up to 30 s and sends the clip to the Worker (`worker/`), which calls Groq Whisper Large V3 Turbo with a secret key the browser never sees. The transcript is then asked as a normal question. Audio is not stored. If the Worker or key isn't available, the mic falls back to the browser's built-in recognizer (Chrome/Edge).

Run locally (no Node needed; the shim runs the same Worker code under Bun):

```powershell
# .dev.vars  ->  GROQ_API_KEY=your_free_key
bun run worker:dev     # speech API on :8787
bun run dev            # website on :5173
bun test worker        # backend tests
```

Deploying uses `wrangler`, which requires Node.js (it refuses to run under Bun). Either install Node LTS and run `npx wrangler secret put GROQ_API_KEY` then `bun run build && npx wrangler deploy`, or connect the repo to Cloudflare Workers Builds, which has Node. Set `name` in `wrangler.jsonc` to your existing Worker first. Limits live in `wrangler.jsonc` `vars`.
