# `knitin` — Architecture & Product Specification (v1)

## 1. Overview

`knitin` is a personal, offline-first **iOS Progressive Web App (PWA)** for tracking knitting and crochet rows, linked pattern repeats, and colorwork charts—specifically designed for **couch use while watching TV**.

**Design Principles**

- **Zero backend, zero AI, \$0/month:** Static frontend hosted on GitHub Pages, deterministic in-browser CV for colorwork chart extraction, local-first IndexedDB storage, and direct Cloudflare R2 silent backup.
- **Zero-friction couch UX:** Dim-room dark mode, Screen Wake Lock, giant tap-anywhere `+1` targets, unmistakable visual tap confirmation, and silent Bluetooth clicker support.
- **Craft-accurate:** Respects real knitting/crochet conventions (bottom-to-top charts, flat RS/WS reading direction flips, "No Stitch" cells, linked repeat counters, and easy "frogging" undo).

---

## 2. Architecture & Tech Stack

### High-Level Topology (3 Layers)

1. **PWA Frontend & Web Workers (100% In-Browser)**
   - **UI Framework:** **SolidJS v2** (`solid-js` + `@solidjs/web`) + TypeScript + Vite + **CSS Modules** (with CSS custom properties for the dim-room dark theme; no Tailwind).
     - Use Solid v2's native async `createMemo` for IndexedDB/R2 reads, `<Loading>` + `isPending()` for non-jarring sync/load states, `createStore` / `createOptimisticStore` (exported from `solid-js`) for fine-grained reactive WIP & grid updates, and two-argument `createEffect(compute, apply)` for imperative DOM/Wake Lock side effects.
   - **PDF Renderer:** `pdf.js` running in a Web Worker (reads Ravelry PDFs from iOS Files and renders 200–300 DPI page bitmaps).
   - **CV Chart Extractor:** Pure TypeScript 5-step deterministic CV pipeline over `ImageData` running in a Web Worker (zero WASM bloat for v1; OpenCV.js reserved for optional Phase 2 book-photo deskewing).
2. **State, Sync & Offline Layer (Local-First Mediator)**
   - **Service Worker & Cache Storage:** `vite-plugin-pwa` (Workbox) precaching the static app shell and `pdf.js` worker for instant offline boot from the iOS Home Screen.
   - **Project Store & R2 Sync:** Single persistence boundary (Solid v2 store + `idb` + `aws4fetch`). UI components _never_ touch IndexedDB or R2 directly—they dispatch mutations to this store, which writes immediately to IndexedDB and manages debounced background R2 sync.
3. **Persistent Storage (Device + Direct Cloud)**
   - **IndexedDB:** Primary local source of truth via **`idb`** (~1.2 KB Promise wrapper; stores WIPs, raw PDF blobs, extracted colorwork grids, custom yarn palettes, and live row/stitch cursors).
   - **Cloudflare R2 Bucket:** Direct browser-to-R2 backup via SigV4 signing (`aws4fetch`, ~3 KB) + bucket CORS + single-bucket scoped API token paired once per device.

---

## 3. Core Features & User Flows (v1 MVP)

### 3.1 iOS Home Screen Onboarding & R2 Pairing Gate

- Detect standalone installation via:
  - `window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true`
- **If opened in regular iOS Safari (not installed):** Show a clear banner prompting _"Tap Share → Add to Home Screen first so your projects stay saved offline"_ and **gate R2 pairing behind installed status** (prevents pairing credentials inside Safari's separate storage silo and avoids Safari's 7-day script-storage eviction).
- **One-time R2 Pairing (inside installed PWA):** Accept a single base64 "Setup String" (via paste button or QR scan) encoding `{ endpoint, bucket, accessKeyId, secretAccessKey }` using an R2 API token scoped **strictly to Object Read/Write on the single `knitin` bucket**. Store locally in IndexedDB (never committed to Git). Verify immediately with a test `HEAD`/`GET`.

### 3.2 Multi-WIP Project Shelf

- Manage multiple concurrent Works-in-Progress ("WIPs").
- Each WIP stores:
  - Title, craft type (`knitting` | `crochet`), construction (`flat` | `in_the_round`), start date, `updatedAt`.
  - Quick metadata: **needle/hook size**, **yarn brand / colorway / dye lot**, and freeform per-section notes.
  - Original Ravelry PDF blob (accessible anytime as a reference viewer).
  - One or more **Sections** (e.g., _Body, Left Sleeve, Yoke Chart_), each with its own counters and/or colorwork chart.

### 3.3 Zero-AI Colorwork Chart Extraction (PDF → Interactive Grid)

Runs in a Web Worker on the rendered PDF page bitmap (`ImageData`):

1. **Render:** `pdf.js` renders selected PDF page(s) at ~200–300 DPI.
2. **Grid Detection (1D Edge Projections):**
   - Compute grayscale luminance `L(x, y)` and 1D edge profiles `colScore[x]` and `rowScore[y]`.
   - Find peaks above threshold, compute dominant regular spacing `cellSize` (mode of inter-peak distances), and extract the longest contiguous evenly spaced grid lines `xs = [x0..xN]`, `ys = [y0..yM]`.
   - Yields exact bounding box and `rows × cols`.
3. **Cell Mode-Color Sampling:**
   - For each cell `(r, c)`, inset by **20–25%** on all four sides to exclude grid borders.
   - Quantize interior RGB pixels and take the **mode (most frequent color)**—not the mean—so black stitch symbols printed inside colored squares do not muddy the yarn color.
4. **Palette Clustering:**
   - Merge sampled RGB colors within a perceptual/RGB distance threshold (`Δ < 25`) into 2–6 discrete yarn swatches and assign each cell a swatch ID `0..K-1`.
5. **Knitting Row Flip:**
   - Reverse the row array vertically so **Row 1 is at the bottom** (matching knitting chart convention).

**Verification & Manual Fallback UI (2-Second Check):**

- Overlay detected grid lines on top of the PDF page with draggable corner handles + `rows × cols` tweak controls (and a simple manual crop-box fallback for multi-chart or borderless scanned pages).
- Show extracted color swatches so she can:
  - Rename a swatch (e.g., _"Navy"_, _"Cream"_) or recolor it to match her actual yarn.
  - Mark a swatch (e.g., grey placeholder squares) as **"No Stitch"** (automatically skipped by the stitch cursor).
  - Tap any individual cell in the preview to fix a misread color before saving.

### 3.4 Couch-Mode Row & Shaping Tracker

- **Dim-room dark theme** with high-contrast, glanceable typography.
- **Screen Wake Lock:** Acquire `navigator.wakeLock.request('screen')` while tracking is active, and re-acquire on `document.visibilitychange` when returning to the app.
- **Giant tap-anywhere `+1` zone:** Most of the screen increments the active counter; dedicated/swipe `-1` button for easy undo ("frogging") + direct row jump.
- **Visual pulse feedback:** Crisp border/counter flash on every tap (compensating for iOS Safari lacking `navigator.vibrate`).
- **Bluetooth clicker / keyboard support:** Bind `Space` / `ArrowRight` → advance (`+1`), `ArrowLeft` → undo (`-1`).
- **Linked counters:**
  - Primary row/round counter (shows **RS / WS** parity when working flat).
  - Optional linked repeat counter (e.g., `Row 2 of 8`, auto-wrapping `8 → 1` when primary advances).
  - Optional interval reminders (e.g., _"Decrease every 6th row, 5 times"_ — highlights a prominent alert banner on rows 6, 12, 18, 24, 30).

### 3.5 Colorwork Chart & Stitch/Block Tracker

- Displays the digitized grid with:
  - **Active row highlight** and **dimmed completed rows** (bottom-to-top).
  - **Automatic reading direction:** Always **right-to-left** when working in the round; alternates **right-to-left (odd/RS rows)** and **left-to-right (even/WS rows)** when working flat, with a clear directional arrow indicator.
  - **Two advance modes (1-tap toggle):**
    1. **Color-Block Mode (default):** Run-length encodes the active row in the current reading direction (e.g., `3 Navy → 2 Cream → 7 Navy → 1 Red`) and advances block-by-block.
    2. **Stitch-by-Stitch Mode:** Advances one stitch square at a time along the active row.
  - **Motif repeat looping:** Optional repeat count across a row (e.g., 12-stitch motif repeated 8× around a hat), looping the stitch cursor back to stitch 1 while incrementing the repeat counter.
  - **"No Stitch" skipping:** Automatically skips over cells marked as "No Stitch".

---

## 4. Storage & Local-First Sync Protocol

### Storage Roles

- **IndexedDB:** Primary offline store for all structured WIP state, digitized charts, R2 credentials, and raw PDF blobs.
- **Cache Storage (SW):** Static app shell and `pdf.js` worker assets (managed by `vite-plugin-pwa`).
- **Cloudflare R2 Bucket:** Two object shapes:
  - `state.json` (~50 KB): All WIPs, counters, charts, palettes, notes, and per-project `updatedAt` timestamps (excludes raw PDF binaries).
  - `pdfs/<project-id>.pdf`: Uploaded once on import (immutable; never re-uploaded on row taps).

### Sync Lifecycle (Owned Exclusively by `ProjectStore`)

1. **Local Commit First:** Every mutation writes immediately to IndexedDB, updates `project.updatedAt = Date.now()`, and sets `dirty = true`.
2. **Debounced Background Push:** Schedules an R2 `PUT state.json` ~5 seconds after the last mutation, or flushes immediately on `visibilitychange` (app backgrounded/phone locked). If offline, leaves `dirty = true` and retries automatically on `window.online` or next app launch.
3. **Startup Per-Project Merge:** On app open (when online), `GET state.json` from R2 and merge **per project ID** by comparing `updatedAt`:
   - Remote newer → update local IndexedDB & reactive UI.
   - Local newer (e.g., knitted offline) → keep local and push merged `state.json` back to R2.
   - Missing local PDF blob for a synced project → lazily `GET pdfs/<project-id>.pdf` when opened.

---

## 5. Code Boundaries & Testing Strategy

- **Pure Craft Logic Module (framework-free):** Isolate bottom-up row indexing, flat RS/WS direction flipping, run-length color-block encoding, "No Stitch" skipping, linked repeat wrap-around, and shaping interval evaluation in pure functions with thorough unit tests.
- **Web Worker Boundary:** Keep `pdf.js` rendering and CV grid extraction off the main UI thread.
- **Repository Boundary:** Keep all IndexedDB and R2 SigV4 calls inside `ProjectStore` so UI components stay clean and testable.

---

## 6. Explicit Non-Goals (v1)

- No custom backend server, Cloudflare Worker, or multi-user authentication.
- No AI / LLM integration in v1 (optional Phase 2: text-only LLM for multi-size written prose).
- No Ravelry API / OAuth sync (PDFs are downloaded from Ravelry and imported via iOS Files).
- No Apple Watch app or continuous voice control.
- No phone-camera book-photo perspective deskewing (optional Phase 2 with OpenCV.js).

---

## 7. Deployment (GitHub Pages + Cloudflare R2)

- **GitHub Pages URL:** `https://nkprasad12.github.io/knitin/`
  - Configure `base: '/knitin/'` in `vite.config.ts` and set `manifest.webmanifest` `start_url` and `scope` to `'/knitin/'` via `vite-plugin-pwa`.
  - Never commit R2 keys or account IDs into the repo.
- **R2 Bucket CORS Policy:**
  - `AllowedOrigins`: `["https://nkprasad12.github.io"]` (plus `http://localhost:<port>` for local dev)
  - `AllowedMethods`: `["GET", "PUT", "HEAD"]`
  - `AllowedHeaders`: `["*"]`
  - `ExposeHeaders`: `["ETag"]`
