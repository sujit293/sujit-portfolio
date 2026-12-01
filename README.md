# Sujit Pangeni — Personal Portfolio

A futuristic, illustrated personal portfolio for **Sujit Pangeni** (Butwal, Nepal), an AI Engineer working on Speech AI, multilingual ASR, TTS, continual learning and Mamba / state-space models. It has a RAG chatbot that answers questions about him in English or Nepali, by typing or by voice.

## Features

- **Banner-style hero**: dark indigo background, "AI Engineer" headline, skill chips, Himalaya and temple skyline, animated waveform, portrait, laptop and brain artwork.
- **Sections**: Hero, About, Aims, Work (9 projects), Journey (6 steps), Skills and Contact. Each has its own immersive background.
- **Immersive backgrounds**: built only from CSS gradients and inline SVG, with no external images. They include glowing orbs, neural networks, circuit patterns, waveforms, a perspective grid floor, light beams, particles, 3D tumbling shapes and a mountain ridge.
- **Alternating light and dark bands** with parallax on scroll and pointer movement. Parallax and animations are switched off for `prefers-reduced-motion`.
- **Light and dark theme** toggle. It is remembered in `localStorage`, and `?theme=light|dark` forces one.
- **RAG chatbot** (bottom-right):
  - Answers from the portfolio content only, in English or Nepali (Devanagari).
  - Voice input in Nepali or English (`ne-NP` / `en-US`) and spoken answers, using the browser's Web Speech API.
  - Works with no API key (retrieval-only answers). Setting an Anthropic key adds generated answers.
- **Contact form** that validates input, rate-limits requests and stores messages locally, plus email, GitHub and LinkedIn links.
- **Responsive** layout, checked at desktop and 500px mobile widths.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 18, Vite 5, plain CSS |
| Backend | Express 4 server (ES modules) |
| Runtime | Bun 1.3.x (Node is not required) |
| RAG | BM25 retrieval over profile chunks, Nepali stemming and keyword mapping |
| Voice | Web Speech API (SpeechRecognition and speechSynthesis) |

## Project structure

```
Website/
├── index.html              Vite entry (Google Fonts: Caveat, Fraunces, Inter)
├── vite.config.js          React plugin, proxies /api to localhost:3001
├── package.json
├── public/
│   ├── photo.jpg           About-section portrait (square crop)
│   └── hero-person.jpg     Hero portrait
├── server/
│   ├── index.js            Express app and API routes, serves dist/
│   ├── rag.js              Chunking, BM25 retrieval, extractive answers, optional Claude generation
│   ├── profile.json        All site content (the single source of truth)
│   └── messages.json       Created at runtime: saved contact messages
└── src/
    ├── main.jsx            Entry (imports index.css and backgrounds.css)
    ├── App.jsx             Page layout and section bands
    ├── index.css           Base, hero, chat and form styles
    ├── backgrounds.css     Section backgrounds, bands, nav and footer styles
    ├── hooks/              useTheme, useProfile, useReveal, useParallax
    └── components/         Nav, Hero, About, Aims, Work, CardArt, Journey, Skills, Contact, Chatbot, Backdrop
```

## Running the project

Install Bun, then in the project folder:

```powershell
# Windows PowerShell: make bun available in this window if needed
$env:PATH = "$env:USERPROFILE\.bun\bin;$env:PATH"

bun install
```

**Production-style (one server):**

```powershell
bun run build
bun server/index.js        # open http://localhost:3001
```

**Development (hot reload, two terminals):**

```powershell
bun server/index.js        # terminal 1: API on :3001
bun run dev                # terminal 2: Vite dev server (proxies /api)
```

If port 3001 is already in use, stop the old server first. Restart the server after editing `server/profile.json`.

### Windows note

Windows Application Control can block Rollup's native binary. `package.json` therefore replaces Rollup with `@rollup/wasm-node` through `overrides` and `resolutions`. Leave those entries in place.

## Editing content

Everything shown on the site and used by the chatbot comes from [server/profile.json](server/profile.json): name, location, headline, focus areas, tools, email, GitHub, LinkedIn, aims, projects, journey and skills. Edit it, then restart the server. The chatbot picks up the changes automatically.

Current public contact details:

- Email: pSujit2022@gmail.com
- GitHub: https://github.com/sujit293
- LinkedIn: https://www.linkedin.com/in/sujit-pangeni-a662a724a/

To change the portrait, replace `public/photo.jpg` (square, about 800×800 works well) and rebuild.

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
- Use a higher-resolution hero photo.
- Deploy the site.
