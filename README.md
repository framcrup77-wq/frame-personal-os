# FRAME // PERSONAL OS

Ultra-sleek **Glass Cockpit Robotic HUD** personal learning OS & English Introductory Accounting exam trainer built for UTCC Year 1 Accounting.

## Tech Stack
- **React 19** + **Vite 6** + **Tailwind CSS 3**
- **Chart.js** (`react-chartjs-2`) — 5-Domain Angular Radar Chart & Weakness Analytics Bar Chart
- **Lucide React** (`strokeWidth={1.5}`) + **Web Audio API** mechanical SFX
- **LocalStorage** persistence (`frame_personal_os_v4`) with Export / Import JSON & Reset controls

## Core Modules (4-Tab Cockpit)
1. **`01 // HOME`** — Action Dashboard, Circular HUD Core Ring, 3 KPI Cards (Accuracy, Top Weakness, Due Today), and max 3 Due Today review rows.
2. **`02 // EXAM`** — Deep Focus Amber Gold mode with `[DAILY 10]` Adaptive English Accounting Quiz (30 verified questions across 6 Introductory Accounting topics + Thai explanations), `[WEAKNESS]` Analytics & Mistake Bank (`[RETRY MISTAKES]`), and `[FLASHCARDS]` (24 English–Thai terms).
3. **`03 // STACK`** — Collapsible Telemetry (Radar Chart + 90-Day Crimson Activity Heatmap), 1-line Spaced Repetition Learning Stack (`1, 3, 7, 14, 30` days), and Slide-over Drawer with auto-saved notes & integrated YouTube player.
4. **`04 // VAULT`** — Terminal Quick Note log, Frame's Profile & Proof of Work, and JSON Data Backup/Restore.
- **Global `[CHEAT_SHEET]`** — Quick reference modal (`5 ACCOUNTS`, `ADJUSTING`, `CLOSING (REID)`).

## Local Development
```bash
npm install
npm run dev
```

## Deploy to Netlify
`netlify.toml` is preconfigured (`command = "npm run build"`, `publish = "dist"`). Connect this repository in Netlify to deploy automatically.
