# portfolio

Interactive cinematic 3D & Kali Linux XFCE portfolio for **Raj Kumar** — AI/ML & Full-Stack Engineer.

## Features
- **Scene 1 — Comic Montage:** Fast-cut comic panels with Web Audio API procedural SFX.
- **Scene 2 — Monitor Warp Dive:** Smooth acceleration dive into the desk monitor.
- **Scene 3 — 3D Gallery Corridor → `[RAJ] KUMAR`:** Three.js dual-scene corridor with framed 16:9 project displays, optical cross-dissolve, tilted hollow `[RAJ]` reveal, and solid Marvel crimson (`#dc1424`) lock-in with mouse parallax.
- **Scene 4 — Synced Walk-Across Text Wipe:** GLSL chroma-key walk video with frame-synced `clip-path` typography wipe.
- **Reverse Monitor Roll-Back → Kali Linux XFCE Desktop:** Zooms back out to `/assets/monitor.png` with the seated developer cutout composited in front of a live Kali-Dark XFCE desktop featuring:
  - **Apps:** `Introduction.md`, `Projects` (Thunar file manager), `GitHub` (in-OS Firefox ESR browser with live GitHub API + offline fallback), `Resume_CV.pdf` (Atril viewer), `Tech_Stack` (Task Manager + JSON), `Terminal` (`neofetch`, `sudo hire-raj`, `projects`, `skills`, `education`, `certs`, `achievements`, `github`, `contact`), and `Contact`.
  - **Controls:** Draggable/resizable-style multi-window manager, Focus Screen / Desk View toggle, and mobile auto-focus layout.
  - **Recruiter Bypass:** `Skip Intro — Open Resume & Projects →` on the preloader.

## Tech Stack
- Vite + Vanilla ES Modules
- Three.js (`FontLoader`, `TextGeometry`, `ExtrudeGeometry`, custom GLSL shaders)
- GSAP
- Procedural Web Audio API (`src/audio.js`)

## Local Development
```bash
npm install
npm run dev
npm run build
```

## Notes Before Deploying
- Place your PDF resume at `public/assets/CV.pdf` so the **Download CV.pdf** button serves the file.
- Compressed videos (`public/assets/walk_opt.mp4` and `public/assets/hands_opt.mp4`) are included alongside the originals if you want to swap them in for faster initial loads.
