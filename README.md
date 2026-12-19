<div align="center">

# Raj Kumar — Cinematic 3D & Kali Linux Portfolio

**AI/ML & Full-Stack Engineer** • B.Tech CSE @ Lovely Professional University (CGPA **7.98**)  
*Deep Learning • NLP & Grounded RAG • Cybersecurity ML • Interactive WebGL*

[![Live Site](https://img.shields.io/badge/Live-darkrazz1521.vercel.app-dc1424?style=flat-square&logo=vercel&logoColor=white)](https://darkrazz1521.vercel.app/)
[![GitHub](https://img.shields.io/badge/GitHub-@darkrazz1521-181717?style=flat-square&logo=github)](https://github.com/darkrazz1521)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-rajkumar1521-0A66C2?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/rajkumar1521/)
[![Email](https://img.shields.io/badge/Email-kumarazz1521%40gmail.com-367bf0?style=flat-square&logo=gmail&logoColor=white)](mailto:kumarazz1521@gmail.com)

[![Three.js](https://img.shields.io/badge/Three.js-0.187-000000?style=flat-square&logo=threedotjs)](https://threejs.org/)
[![GSAP](https://img.shields.io/badge/GSAP-3.15-88CE02?style=flat-square&logo=greensock&logoColor=white)](https://gsap.com/)
[![Vite](https://img.shields.io/badge/Vite-8.4-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Web Audio](https://img.shields.io/badge/Audio-Procedural_Web_Audio_API-00d2ff?style=flat-square)](src/audio.js)

*Auto-launches the cinematic intro with zero click gate, persists the Kali Linux OS across refreshes, and supports direct shareable deep links (`#resume`, `#projects/mathvision`, `#ctf`, etc.).*

</div>

---

## Cinematic Sequence

An end-to-end interactive story that launches automatically after preload and lands inside a fully usable Kali Linux desktop running directly inside a desk monitor.

```mermaid
flowchart LR
    A["Preloader<br/>(Auto-Launch / Skip)"] --> B["Scene 1<br/>Comic Montage"]
    B --> C["Scene 2<br/>Monitor Warp Dive"]
    C --> D["Scene 3<br/>3D Gallery Corridor<br/>→ [RAJ] KUMAR"]
    D --> E["Scene 4<br/>GLSL Chroma-Key<br/>Walk-Across Wipe"]
    E --> F["Reverse Roll-Back<br/>(scale 9.2 → 1.0)"]
    F --> G["Scene 5<br/>Kali Linux XFCE<br/>Inside monitor.webp"]
```

| Stage | Highlight |
| :--- | :--- |
| **Auto-Launch Preloader** | Progress bar fetches WebP assets, then fades smoothly into Scene 1 with zero mandatory click gate (`Skip Intro — Open Resume & Projects →` bypass stays available). |
| **Scene 1 — Comic Montage** | Fast-cut comic panels with screen shake, halftone overlays, callout SFX (`FOCUS.`, `LOCK IN!`, `CLACK!`), and gesture-safe Web Audio synthesis. |
| **Scene 2 — Monitor Warp Dive** | Exponential zoom straight into the glowing desk monitor screen with radiating speed lines and rising synth energy. |
| **Scene 3 — 3D Corridor → `[RAJ] KUMAR`** | Dual-scene Three.js pipeline with matte-crimson gallery walls, aspect-locked 16:9 framed project displays, optical `WebGLRenderTarget` cross-dissolve, hollow 3D white-framed `RAJ` cutout, and Marvel crimson (`#dc1424`) lock-in with mouse parallax. |
| **Scene 4 — Walk-Across Text Wipe** | Custom GLSL green-screen chroma-key & despill shader rendering `/assets/walk.mp4` over `#dc1424`, syncing CSS `clip-path` wipes directly to playback progress (`KUMAR` → `AI / ML & FULL-STACK ENGINEER`) and freezing cleanly for `1.0s` on the standing pose. |
| **Reverse Monitor Roll-Back** | Seamless zoom-out (`scale: 9.2 → 1.0`) back to the seated developer at the desk with zero black flash. |
| **Scene 5 — Kali Linux XFCE Desktop** | Pixel-aligned inside `/assets/monitor.webp` with an alpha-masked foreground cutout of the seated developer with headphones sitting *in front* of the live screen. Includes a **`Focus Screen` / `Desk View`** toggle and automatic fullscreen focus mode on mobile. |

---

## Inside the Kali Linux OS

A dark **XFCE / Kali-Dark** desktop environment with draggable multi-window Chrome, taskbar tabs, workspace pills (`1`–`4`), `Applications` popover menu, live CPU sparkline meter, volume mute toggle, clock, minimize/maximize/restore/close, custom SVG icons, and subtle **zero-asset Web Audio micro-sounds** (`windowOpen`, `windowClose`, `rofiOpen`, `terminalKey` throttled at 40ms, `ctfUnlock` 3-note chime, `copyClick` double-tick).

### Apps & Power Features
- **`Introduction.md` (Mousepad)** — Bio, LPU CGPA **7.98**, NPTEL Cloud Computing **Top 1% (94%)**, and **70+ DSA** highlights with quick launchers.
- **`Ask_Raj_AI` (Recruiter Assistant)** — Zero-latency client-side knowledge-retrieval chat grounded in Raj's verified CV, live demos, and metrics, with streaming responses, quick-prompt chips, and inline action buttons.
- **`Projects` (Thunar — `/home/raj/Projects`)** — 8 projects with bottom-aligned **`Case Study`**, **`View in GitHub`**, and auto-rendered **`Live Demo ↗`** buttons. Clicking any card opens an in-OS **Case-Study & Architecture** view with impact metric cards, engineering highlights, tech stack pills, `Copy Link`, and `Esc` return.
- **`GitHub` (Firefox ESR Browser)** — Custom in-OS GitHub Dark browser (bypassing `X-Frame-Options`) with Back/Forward/Reload history, live URL bar, `api.github.com` live fetch + offline fallback, and inline repo previews.
- **`Resume_CV.pdf` (Atril Document Viewer)** — Single-page formatted CV sheet mirroring [public/assets/CV.pdf](public/assets/CV.pdf) with **`Copy Link`** and **`⬇ Download CV.pdf`**.
- **`Tech_Stack` (Task Manager / `tech_stack.json`)** — Interactive bar metrics and syntax-highlighted JSON view across Languages, Libraries, Frameworks, Tools/Platforms, and Soft Skills.
- **`Contact.sh`** — Email (`kumarazz1521@gmail.com`) and Phone (`+91-9693451773`) with one-click **Copy**, LinkedIn, in-OS GitHub link, and a Kali-Dark **Send a Direct Message** form (Web3Forms API via `VITE_WEB3FORMS_KEY`, with automatic `mailto:` fallback).
- **Right-Click Context Menu & Live Wallpaper Switcher** — Right-click the desktop background for `Open Terminal Here`, `Change Wallpaper ▸` (`Kali Blue`, `Marvel Crimson`, `Matrix Dark`, `Midnight Obsidian`, persisted in `localStorage` as `raj_kali_wallpaper`), `Ask Raj AI`, `Toggle Focus Screen`, and `Download Resume (CV.pdf)`.
- **Rofi / Spotlight Quick Launcher (`Ctrl + K` / `Cmd + K`)** — Top-bar `Search ⌘K` pill and keyboard-driven palette with fuzzy/substring filtering across apps, projects, quick actions (`Start Kali CTF Challenge`, `Run neofetch`, `sudo hire-raj`, `Download Resume`), and wallpapers.
- **`htop` System Monitor & DevOps Telemetry** — Live top-panel **`FPS • CPU%`** pill, Rofi/Applications entry, and `htop` terminal command opening `#win-htop` with real `rAF`-measured FPS, uptime, ASCII CPU/GPU/RAM bars scaled by open windows & Matrix Rain load, DevOps/AI daemon table (`pytorch-mathvision-worker`, `onnx-isl-inference`, `sentinelnet-tgnn-ids`, `dockerd / k8s-kubelet`, etc.), and `F1` / `F5` / `F10 (Esc)` controls.
- **`Neural_Map` (Interactive Skill & Project Graph)** — Obsidian-style zero-dependency 60 FPS force-directed canvas (`#win-neural-map`, `/#graph`) mapping `Raj Kumar`, 8 projects, 8 core skills, and achievements with hover dimming, drag-and-drop nodes, category filter pills, `Reset Layout`, bottom Inspector Bar (project `Open Case Study →` / `Live Demo ↗` and skill connected-project chips), and `prefers-reduced-motion` static settling.
- **`PromptGuard` (Adversarial AI Shield Sandbox)** — Interactive 3-layer defense sandbox (`#win-promptguard`, `/#promptguard`) featuring 5 one-click attack presets (`Direct Override`, `Unicode Smuggling`, `Base64 Payload`, `PII Exfiltration`, `Benign Query`), live Block Threshold slider (`0.30`–`0.90`), **Unicode X-Ray Inspector**, adversarial risk scorer (`0.00`–`0.99` with animated meter), Base64 payload decoding, and `[REDACTED]` PII scrubbing.
- **`GitHub_Pulse` (Live Activity & Heatmap)** — Real-time telemetry window (`#win-github-pulse`, `/#pulse`) fetching `@darkrazz1521`'s `events/public` and recently updated repos with 10-minute `sessionStorage` caching (`raj_gh_pulse_cache`), `Refresh` button, offline/403 fallback snapshot, `● LIVE · GitHub API` / `● SNAPSHOT · Cached` status pill, stats strip, horizontally scrollable 16-week emerald-cyan heatmap, live commit feed, and repo cards.
- **Guided Recruiter Auto-Tour (`▶ Tour`)** — Lazy-loaded 5-stop auto-pilot walkthrough ([src/features/autoTour.js](src/features/autoTour.js), ~35s total) cycling through `Introduction.md`, `MathVision` Case Study, `Neural_Map`, `PromptGuard`, and `Resume_CV.pdf` with a floating Tour HUD pill (`Prev`, `Pause / Resume`, `Next`, `Exit (Esc)`).
- **Clean Recruiter Mode (`☀ Simple View` / `/#clean`)** — Lazy-loaded Apple/Notion-style light-mode portfolio overlay ([src/features/cleanMode.js](src/features/cleanMode.js)) featuring sticky minimal navigation, verified CV highlights, 2-column projects grid (with `Live Demo ↗`, `GitHub ↗`, and `Case Study in OS →`), grouped skills matrix, experience/education timeline, and direct contact footer.
- **Interactive Desk Hotspots (Desk View Only)** — Lazy-loaded ambient overlay ([src/features/deskHotspots.js](src/features/deskHotspots.js)) with 3 pulsing pins outside the monitor bezel: **Quick Pitch** sticky note (`Copy Email` + `Open Resume →`), **Lo-Fi Synth** (zero-asset Web Audio API ambient pad respecting global mute), and **Room Lighting** (`Studio Default` / `Midnight Cyber` / `Warm Amber`). Hidden automatically in Focus Screen and mobile (`<= 768px`).
- **Retro CRT & Display Visual Modes** — Lazy-loaded pure-CSS display filters ([src/features/crtMode.js](src/features/crtMode.js)) persisted in `localStorage` (`raj_os_display_mode`): **`Normal HD`**, **`Retro CRT`** (`pointer-events: none` scanlines, phosphor vignette, bloom, reduced-motion safe flicker), and **`High-Contrast`** (crisp borders, reduced blur). Switch via Rofi (`Ctrl + K`), Right-Click Desktop menu, or `crt` / `display` terminal commands.
- **Gamified Visitor Achievements (`🏆 0/7`)** — Lazy-loaded trophy system ([src/features/achievements.js](src/features/achievements.js)) persisted in `localStorage` (`raj_os_achievements`) with 7 unlockable badges (`OS Explorer`, `Talent Scout`, `Red Teamer`, `Neural Navigator`, `Terminal Native`, `Retro Enthusiast`, `Pulse Watcher`), slide-in unlock toasts, progress bar panel, `Reset Progress`, and a glowing **7/7 `[ROOT ACCESS GRANTED — 100% EXPLORER]`** easter egg.
- **`JD_Matcher` (Recruiter Role-Fit Analyzer)** — Lazy-loaded client-side matcher ([src/features/jdMatcher.js](src/features/jdMatcher.js), `/#match`) with 4 one-click role presets (`AI / ML Engineer`, `Full-Stack Developer`, `DevOps / Cloud Intern`, `AI Security / Cyber`), custom JD alias matching (`k8s`, `ml`, `js`, `postgres`, `llm`/`genai`), animated match score gauge, matched vs transferable skill pills, ranked Top 3 projects with `Inspect Case Study →`, and copyable 3-line *"Why Raj Fits This Role"* pitch.
- **Workspace Tiling Presets (Hyprland-Style)** — Lazy-loaded window tiler ([src/features/workspaceLayouts.js](src/features/workspaceLayouts.js)) snapping apps into crisp non-overlapping splits (`Recruiter Split`: CV + Projects, `AI Security Lab`: PromptGuard + Neural_Map, `Hacker Deck`: Terminal + GitHub_Pulse + Ask_Raj_AI, `Reset`) via Rofi (`Ctrl + K`), Right-Click Desktop menu, or `layout` / `tile` terminal commands (graceful single-app fallback on mobile `<= 768px`).
- **Downloadable Recruiter Card (`Recruiter_Card.png`)** — Zero-dependency HTML5 Canvas 2D exporter ([src/features/dossierCard.js](src/features/dossierCard.js)) rendering a crisp `1200×675` HD developer dossier card in **`Kali Dark`** or **`Clean Light`** theme with one-click **`⬇ Download PNG`** (`Raj_Kumar_Developer_Card.png`) and **`Copy Image`** (with URL fallback). Open via Applications menu, Rofi (`Ctrl + K`), or `card` / `dossier` terminal commands.
- **Personalized Recruiter Links (`/#for/<Company>`)** — Lazy-loaded VIP welcome banner ([src/features/recruiterWelcome.js](src/features/recruiterWelcome.js)) using strict XSS-safe `textContent` sanitization. Boots directly into Focus Screen without fetching `vendor-three`, shows **`👋 Welcome, <Company> Team`** with 1-click **`▶ 35s Tour`**, **`🎯 Match JD`**, **`📄 Resume PDF`**, and **`☀ Simple View`**, and supports `invite <company>` in Terminal to generate & copy custom links.
- **`Git_Timeline` (Git-Graph Career & Learning Timeline)** — Lazy-loaded interactive `git log --graph` panel ([src/features/gitTimeline.js](src/features/gitTimeline.js), `/#timeline`) with SVG branch lanes (`main`, `ai-ml`, `devops`, `cybersec`), filter pills, clickable commit nodes, and side-by-side Git Diff breakdown panel (with `Inspect Project →` & `Open Resume →`).
- **OS Accent & Theme Engine (`theme`)** — Lazy-loaded live palette switcher ([src/features/themeEngine.js](src/features/themeEngine.js)) persisted in `localStorage` (`raj_os_theme`) with 5 themes: **`Kali Cyber Cyan`**, **`Matrix Emerald`**, **`Dracula Purple`**, **`Amber Retro`**, and **`Sakura Pearl`** (light frosted rose with dark ink text). Switch via Rofi (`Ctrl + K`), Right-Click Desktop menu, or `theme <name|picker>` in Terminal.
- **Hacker Typing Speed Challenge (`wpm` / `type`)** — Zero-dependency lazy-loaded 30s code typing test ([src/features/typingTest.js](src/features/typingTest.js)) with 4 dev snippet categories (`Python / AI`, `Kali / Bash`, `JS / React`, `DevOps / K8s`), live WPM/Accuracy/Best WPM (`raj_os_wpm_best`), character-by-character emerald/rose/cyan highlighting, mobile touch support, and `Restart` / `Next Snippet`.
- **Native Chess Arena (`Chess_Arena` / `/#chess` / `chess`)** — Zero-dependency lazy-loaded legal chess engine ([src/features/chessGame.js](src/features/chessGame.js)) inside a draggable Kali OS window supporting **Check / Checkmate / Stalemate**, **Castling**, **En Passant**, inline **Pawn Promotion**, **Undo**, **Flip Side**, **`2-Player (Local)`**, and **`Vs Robot (AI)`** (`Easy` / `Medium` / `Hard` alpha-beta minimax with piece-square tables & move ordering), themed cleanly for Kali Dark and Sakura Pearl.
- **`Games` Folder (`/home/raj/Games/` / `games`)** — Desktop `Games` icon (with column-wrap layout), Applications menu entry, Rofi shortcut, and `games` terminal command opening `#win-games` with launcher cards for **`Chess_Arena`** and **`Typing_Test (WPM)`** (both kept strictly lazy-loaded).
- **Voice-Controlled Kali OS (Web Speech API)** — Zero-cost top-panel mic button (`#os-voice-btn`), pulsing listening indicator, floating Voice HUD toast (`#os-voice-toast`), Rofi `Voice Command Mode (Mic)` action, and `voice` terminal command. Speak commands like `"Open Resume"`, `"Show MathVision"`, `"Start Matrix"`, `"Crimson"`, `"Open Neural Map"`, or `"Mute"` (with clean unsupported/permission fallbacks).
- **`Terminal` (`raj㉿kali`)** — Interactive shell with command history (`↑`/`↓`), authentic two-line Kali prompt, and an unlockable **Mini Kali CTF** that activates a 60 FPS **Matrix Rain** wallpaper canvas + persistent **`CTF ✓`** top-panel toggle (`raj_kali_ctf_solved`).

### Shareable Deep Links

Bypass the preloader/intro and land directly inside any OS view via URL hash (live `hashchange` supported):

| Route | Opens |
| :--- | :--- |
| `/#os` | Default Kali Linux Desktop (`Introduction.md`) |
| `/#resume` or `/#cv` | Focus Screen + `Resume_CV.pdf` |
| `/#projects` | `/home/raj/Projects` gallery |
| `/#projects/<id>` | Direct Project Case Study (e.g., `/#projects/mathvision`, `/#projects/cadence`) |
| `/#contact` | `Contact.sh` |
| `/#ai` | `Ask_Raj_AI` |
| `/#github` | In-OS Firefox ESR GitHub Browser |
| `/#terminal` | `raj@kali` Terminal |
| `/#ctf` | `raj@kali` Terminal + auto-runs `ctf` briefing |
| `/#graph` | Focus Screen + `Neural_Map` Skill & Project Graph |
| `/#promptguard` | Focus Screen + `PromptGuard` Adversarial AI Shield Sandbox |
| `/#pulse` | Focus Screen + `GitHub_Pulse` Live Activity & Heatmap |
| `/#clean` or `/#simple` | Clean Recruiter Mode (light-mode Apple/Notion-style portfolio) |
| `/#match` or `/#jd` | Focus Screen + `JD_Matcher` Recruiter Role-Fit Analyzer |
| `/#for/<Company>` | Focus Screen + Personalized VIP Welcome Banner (e.g., `/#for/Motorola`) |
| `/#timeline` or `/#gitlog` | Focus Screen + Interactive Git-Graph Career Timeline |
| `/#chess` | Focus Screen + Native `Chess_Arena` (vs Robot AI / 2-Player) |

### Terminal Commands

| Command | Action |
| :--- | :--- |
| `neofetch` | Displays cyan/blue Kali ASCII art side-by-side with live specs |
| `htop` | Opens the live System Monitor & DevOps Telemetry window (`#win-htop`) |
| `graph` / `neural-map` | Opens the interactive Obsidian-style `Neural_Map` Skill & Project Graph |
| `promptguard` / `guard` | Opens the `PromptGuard` Adversarial AI Shield Sandbox |
| `pulse` / `commits` | Opens `GitHub_Pulse` live activity feed & 16-week contribution heatmap |
| `tour` | Launches the lazy-loaded 5-stop Guided Recruiter Auto-Tour (~35s) |
| `clean` / `simple` | Switches to Clean Recruiter Mode (light-mode portfolio overlay) |
| `crt` / `display [hd\|crt\|contrast]` | Cycles or sets display visual mode (`localStorage`-persisted) |
| `achievements` / `badges` | Prints CV achievements & opens Visitor Achievements trophy panel |
| `match` / `jd` | Opens the lazy-loaded Recruiter JD-to-Raj Matcher (`#os-jd-panel`) |
| `layout` / `tile [recruiter\|ai\|hacker\|reset]` | Snaps windows into Hyprland-style tiling presets |
| `card` / `dossier` | Opens the `1200×675` HD PNG Recruiter Card exporter |
| `invite <company>` | Generates & copies a personalized `/#for/<Company>` VIP link |
| `gitlog` / `timeline` | Opens the interactive Git-Graph Career & Learning Timeline |
| `theme [kali\|matrix\|dracula\|amber\|sakura\|picker]` | Lists, switches, or opens the OS Accent & Theme Engine picker |
| `wpm` / `type` | Launches the 30s Hacker Typing Speed Challenge |
| `voice` | Toggles Voice Command Mode (zero-cost Web Speech API) |
| `raj-ai` | Launches `Ask_Raj_AI` recruiter assistant |
| `sudo hire-raj` | Grants access and opens `Resume_CV.pdf` & `Contact.sh` side-by-side |
| `ctf` / `nmap raj.local` / `ls -a` / `decode` / `submit` | Play the 3-step Mini Kali CTF to unlock Root Matrix Rain Mode |
| `matrix [on\|off\|toggle]` | Toggles the 60 FPS Matrix Rain canvas on the desktop |
| `wallpaper <kali\|crimson\|matrix\|obsidian>` | Switches desktop wallpaper theme & saves to `localStorage` |
| `projects` / `skills` / `education` / `certs` / `achievements` | Prints verified CV sections |
| `github` / `resume` / `contact` | Launches OS apps or prints contact info |
| `whoami` / `ls` / `cat intro.txt` / `clear` / `replay` | Standard shell utilities & intro replay (clears `#os` hash) |

---

## Featured Projects & Live Demos

- **MathVision: Scientific HMER Web IDE** *(Nov 2026)* — [Live Demo ↗](https://mathvision1521.netlify.app/) — 60 FPS Bezier canvas + Mobile QR camera sync in FastAPI with USCV (>50% fewer decoding steps) & SymPy validation; 6.6M-param PyTorch DenseNet + 2D Coverage Transformer trained on 247.8k images (**57.8%–67.4% ExpRate, 0.85 AUROC**); React/TypeScript Web IDE with KaTeX.
- **Customer Review Intelligence Platform (ReviewSense)** *(May 2026)* — NLP sentiment, semantic themes, aspect detection, and feature-request pipelines; grounded RAG Q&A with hybrid retrieval & vector search; Streamlit analytics dashboard.
- **AI Network Intrusion Detection System (SentinelNet)** *(Mar 2026)* — Ensemble & deep models (RF, XGBoost, LightGBM, DNN, LSTM, autoencoder) reaching **0.999858 binary ROC-AUC**; SHAP explainability; FastAPI + React SOC UI handling **504k+ records at 546+ rows/sec**.
- **FlowForge** — Distributed workflow & job orchestration engine (TypeScript, NestJS, BullMQ, PostgreSQL).
- **PhantomSwarm** — [Live Demo ↗](https://phantom-swarm-one.vercel.app/) — 16-agent autonomous passive reconnaissance OS with live Neural Brain telemetry.
- **ISL-Voice** — Real-time Indian Sign Language translator (INT8 ONNX Bi-LSTM + quantized T5, **136.7 ms CPU latency**).
- **Cadence** — [Live Demo ↗](https://cadence-lake-eight.vercel.app/) — Full-stack productivity & time-blocking PWA (Brain Dump Inbox, recurring tasks, routine templates, stopwatch Flow mode).
- **Devyntra** — [Live Demo ↗](https://devyntra.netlify.app/) — Live deployed web application on Netlify.

---

## Achievements & Credentials
- **Top 1% among 46,098 candidates (94% score)** — NPTEL Cloud Computing, IIT Kharagpur *(Oct 2026)*
- **70+ DSA problems** solved across LeetCode and coding platforms *(Aug 2026)*
- **Oracle Data Platform 2025 Certified Foundations Associate** — Oracle University *(Aug 2026)*
- **Infosys Springboard Virtual Intern** *(Apr 2026)* • **AI Engineer Launchpad (LLMs & Agentic AI)**, LPU *(Jul 2026)*

---

## Accessibility, PWA & SEO

- **PWA Installable** — Ships `public/manifest.webmanifest` (`name`: `"Raj Kumar — AI/ML & Full-Stack Portfolio"`, `short_name`: `"Raj OS"`, `start_url`: `"/#os"`, `display`: `"standalone"`), `192×192` & `512×512` RK PNG app icons, and `apple-touch-icon`.
- **`prefers-reduced-motion` Support** — Automatically bypasses the preloader and 3D intro straight into the Kali Linux Desktop OS, tones down non-essential CSS animations/transitions, and pauses Matrix Rain auto-start on CTF solve unless explicitly enabled via `CTF ✓` or `matrix on`.
- **SEO & Accessibility** — Includes `public/robots.txt`, canonical URL (`https://darkrazz1521.vercel.app/`), Open Graph / Twitter preview card (`1200×630`), and `aria-label` attributes across icon-only top-bar and window controls.

---

## Project Structure

```text
├── index.html                   # Stage markup, Kali XFCE shell, favicon, SEO & OG meta tags
├── package.json                 # Dependencies (three, gsap, @vercel/analytics, vite)
├── public/
│   ├── manifest.webmanifest     # Standalone PWA manifest (start_url: /#os)
│   ├── robots.txt               # Allows all crawlers
│   ├── og-preview.png           # 1200×630 social share preview card
│   ├── icons/
│   │   ├── icon-192.png         # 192×192 PWA / apple-touch-icon
│   │   └── icon-512.png         # 512×512 PWA icon
│   └── assets/
│       ├── CV.pdf               # Downloadable resume PDF
│       ├── monitor.webp         # Desk monitor backdrop (2720×1530 WebP)
│       ├── monitor-person.webp  # Alpha-masked lossless WebP developer cutout
│       ├── walk.mp4 / hands.mp4 # H.264 FFmpeg-optimized videos (+faststart, muted autoplay)
│       ├── helvetiker_bold.typeface.json
│       └── corridor/wall-1..6.webp
└── src/
    ├── main.js                  # Auto-launch, gesture-safe audio unlock, deep links & Analytics
    ├── audio.js                 # Procedural Web Audio API SFX + subtle OS micro-sounds
    ├── style.css                # Cinematic stage + Kali-Dark XFCE theme
    └── scenes/
        ├── comicMontage.js      # Scene 1
        ├── monitorDive.js       # Scene 2 + Reverse Monitor Roll-Back
        ├── corridor3D.js        # Scene 3 (Three.js dual-scene corridor → reveal)
        ├── walkOverlay.js       # Scene 4 (WebGL GLSL chroma-key + synced wipe)
        └── monitorOS.js         # Scene 5 (Kali OS, Rofi, CTF, Matrix Rain, Ask Raj AI, GitHub)
```

---

## Local Development & Deployment

```bash
# Install dependencies
npm install

# Start Vite dev server
npm run dev

# Build production bundle (outputs to dist/)
npm run build

# Preview production build locally
npm run preview
```

Deploy directly on **Vercel** or **Netlify**:
- **Build command:** `npm run build`
- **Publish directory:** `dist`
- **Optional env var:** `VITE_WEB3FORMS_KEY` — enables direct Web3Forms submission inside `Contact.sh` (falls back automatically to `mailto:` when unset).

*(All images are optimized as WebP — lossless alpha for `monitor-person.webp` — and videos are compressed with FFmpeg `libx264 -crf 26 -preset fast -an -movflags +faststart` for instant streaming.)*

---

<div align="center">

**Raj Kumar** • [kumarazz1521@gmail.com](mailto:kumarazz1521@gmail.com) • +91-9693451773 • [GitHub](https://github.com/darkrazz1521) • [LinkedIn](https://www.linkedin.com/in/rajkumar1521/)

</div>
