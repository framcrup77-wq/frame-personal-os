# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary user:** Frame (เฟรม / ศุภกร กองสมบูรณ์), a Year 1 Accounting student at UTCC (มหาวิทยาลัยหอการค้าไทย) who also runs a clothing resale business and builds personal productivity/data tools.
- **Usage pattern:** Single-user personal operating system designed for fast, frictionless daily use by Frame alone (not a multi-user SaaS product).
- **Devices:** Used across **iPad (Safari)** as the primary daily device, **mobile phone** for quick checks during the day, and **desktop/laptop** for deeper study or data management.

## Product Purpose

FRAME // PERSONAL OS is a single-user personal command center focused primarily on **managing Frame's daily life and clothing store business**—especially tracking separate **Personal** vs. **Clothing Store** cash flow from LINE OA bank slips—while keeping **English Introductory Accounting exam prep** and personal learning/notes seamlessly available as a structured secondary companion.

Success means Frame can open the app on iPad Safari or phone and immediately understand their business & personal money flow, log or review daily priorities with minimal taps, and jump into focused accounting drills without hunting through technical menus.

## Positioning

Unlike generic note-taking apps, spreadsheets, or exam quiz sites, FRAME // PERSONAL OS combines automated Thai bank-slip capture via LINE OA + Gemini Vision + Google Sheets (`PERSONAL` vs. `CLOTHING` wallets with learned counterparty rules) with Frame's own UTCC Year 1 English Introductory Accounting drill engine and spaced-repetition learning tracker in one zero-login, Thai-first personal workspace.

## Operating Context

- **Hosting & data:** Static React + Vite web app hosted on GitHub Pages (`framcrup77-wq/frame-personal-os`). Personal learning/quiz/profile state persists in browser `localStorage` (`frame_personal_os_v4`) with JSON Export/Import/Reset.
- **Finance automation pipeline:** Frame forwards bank transfer slips to their LINE OA (`@320yvnuk`) → Google Apps Script (`gas/LineBot.gs`) reads slips via Gemini Vision (`gemini-3.5-flash-lite`), deduplicates by `refNo`, auto-classifies via Google Sheets `Rules` tab or slip `memo`, or sends 1-tap LINE Quick Reply buttons → writes to Google Sheets `Transactions` tab → fetched live by the web app (including Safari-compatible JSONP fallback).
- **Daily rituals:** Quick financial & business check-in on iPad/phone, reviewing due learning items, quick-capturing notes/rules, and short English accounting practice sessions (10 questions/day + mistake drills).

## Capabilities and Constraints

- **Primary focus:** Life & clothing-store business management (`05 การเงิน` live Personal vs. Clothing wallets, transaction filters, pending slip status; quick notes; personal learning & skill tracking).
- **Secondary focus (Strict Accounting Scope):**
  - **Allowed introductory accounting topics ONLY (6 topics):** `Fundamentals`, `Debit & Credit`, `General Journal`, `Adjusting Entries`, `Financial Statements`, `Closing Entries`.
  - **Hard bans (never include anywhere):** **Bank Reconciliation (งบพิสูจน์ยอดเงินฝากธนาคาร)**, intermediate accounting, bonds, complex taxes, cash flow statements, and **Focus Timer / Pomodoro**.
  - **Quiz language rule:** Quiz question stems and A–D choices must remain 100% exam-standard English; answers, explanations, and surrounding app UI copy must be clear, natural Thai.
- **Usability constraint:** Must feel effortless and scannable in Thai—avoid overly technical jargon or dense developer telemetry that slows down daily personal use.

## Brand Commitments

- **Name:** `FRAME // PERSONAL OS` (Frame / เฟรม).
- **Voice & language:** Clear, friendly Thai-first UI copy across navigation, headings, buttons, and explanations; natural exam-standard English strictly for accounting quiz stems, options, and accounting terms.
- **Binding visual reference:** User explicitly pointed to a frosted rounded-glass desktop widget aesthetic (`photo-1.jpg` reference shared in session) with warm gold/emerald accents and intuitive visual widgets; full visual system capture belongs in `DESIGN.md` when documented or redesigned.

## Evidence on Hand

- **Real profile & proof of work (`src/data/initialState.js`):** UTCC Year 1 Accounting student, ex-staff @ COM7 (BaNANA), 90-Q Applied Marketing Quiz Web App, Excel 365 eFootball Store Dashboard (XLOOKUP/SUMIFS/FILTER/LET), Google Apps Script + Sheets customer web app, Netlify/GitHub deployments, interests (Pokémon TCG, Board Games, eFootball, AI Tools).
- **Verified study content:** 30 English introductory accounting questions (`src/data/accountingQuiz.js`, 5 per topic), 24 English–Thai flashcards (`src/data/flashcards.js`, 4 per topic), 3-tab accounting cheat sheet (`src/data/cheatSheet.js`).
- **Live finance backend (`gas/LineBot.gs`):** Deployed LINE OA + Gemini Vision + Google Sheets (`Transactions`, `Rules`) integration.
- **Absences not to fabricate:** No multi-user accounts, no fabricated business revenue metrics (finance widgets display live Google Sheets data or empty/disconnected state until synced).

## Product Principles

1. **Life & clothing business first, accounting study one tap away:** Surface daily cash flow (Personal vs. Clothing), pending actions, and quick capture prominently without burying them behind study telemetry.
2. **Thai-first clarity, zero friction:** Every label, button, and status must make immediate sense in plain Thai on an iPad or phone screen—reserve English strictly for accounting exam stems, options, and standard terms.
3. **1-tap workflows across devices:** Favor direct touch targets and single-tap actions (sync slips, confirm review, launch drill, open cheat sheet) optimized for iPad Safari, mobile touch, and desktop alike.
4. **Strict accounting scope integrity:** Maintain 100% accuracy strictly within the 6 introductory accounting topics—never leak forbidden topics or unneeded timers into any module.

## Accessibility & Inclusion

- Primary daily use is touch-based on **iPad Safari** and **mobile phones** (comfortable tap targets, no hover-only critical controls, safe cross-origin sync behavior under Safari ITP).
- High-contrast readable Thai and English typography across dark surfaces.
