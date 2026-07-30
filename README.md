# MedAR — *Anatomy in your hands*

**Author:** Kamy Uwambaye
**Course assignment:** Assignment 2
**Type:** Interactive web-app prototype (React)

An **AR-inspired anatomy learning app** for medical and nursing students in Africa, designed
for **low-end Android devices and unreliable internet**. Students point a phone camera at a
printed anatomy diagram (heart, lungs, skeleton) to trigger an interactive 3D organ model.

Because a browser prototype cannot access a real camera-based AR marker system, MedAR
**simulates** that experience: you "scan" a diagram by selecting it (as if the camera detected
it), then the interactive 3D-style organ view renders exactly as it would after a real scan.

---

## 1. Quick start — how to run it

You have **three** ways to open the app. **Option A needs nothing installed** — start there.

###  Option A — Just open it (no install, works offline)
1. Open the project folder.
2. **Double-click `MedAR-standalone.html`.**
3. It opens in your web browser and runs completely offline. Done.

> This single file has the entire app (code + styles) built into it, so it needs no internet
> and no setup — ideal for demoing on any laptop or a low-connectivity device.

### Option B — Run the development version (for editing the code)
Requires **Node.js 18+** installed (https://nodejs.org). In a terminal, inside the project folder:

```bash
npm install
npm run dev
```

Then open the address it prints — **http://localhost:5173** — in your browser.

> Do **not** double-click `index.html` in the `src`/project root and expect it to work —
> that file needs the dev server (`npm run dev`) to build the React code. For a no-server
> version, use **Option A** instead.

### Option C — Make a fresh standalone build yourself
```bash
npm install
npm run build
```
This regenerates `dist/index.html` — a single self-contained file identical to
`MedAR-standalone.html`. Rename/copy it anywhere and double-click to run.

### ⚡ Quick launcher (one command)

If you want one command that either starts the dev server (when Node/npm is installed)
or opens the prebuilt standalone file, use the provided `open-medar.sh` script in the
project root. From the project folder run:

```bash
# make executable once (optional)
chmod +x open-medar.sh
./open-medar.sh
```

The script will `npm install` and `npm run dev` when `npm` is available; otherwise it
will open `MedAR-standalone.html` in your default browser so you can demo and iterate.


---

## 2. How to use the platform (feature walkthrough)

The app opens on the **Scan** tab. Use the **bottom navigation bar** (Scan · Learn · Quiz ·
Profile) to move between sections.

### 🔍 Scan — the core AR interaction
1. On the Scan screen, **tap the dark "Tap to scan" viewfinder** (it simulates the camera
   pointing at the Heart chart), **or** tap any chart in the **"Or pick a chart to scan"** list
   (Heart, Lungs, Skeleton).
2. A **"Detecting diagram…"** animation plays (the simulated AR scan).
3. The **interactive organ** appears, anchored/centred on screen like an AR overlay.
4. In the organ viewer you can:
   - **Rotate** — drag the model with your finger/mouse, or use the ↺ / ↻ buttons.
   - **Zoom** — drag the **Zoom** slider (pinch-equivalent).
   - **Reset** — the ⟳ button returns to the default view.
   - **Tap a numbered point** — shows that part's **name + description** (Heart has 5:
     Aorta, Right/Left Atrium, Right/Left Ventricle).
   - **Play narration** — reads the description aloud (browser voice) with on-screen text.
   - **Scan another** — go back and scan a different chart.

### Learn — lessons by body system
1. Open the **Learn** tab. Pick a system (Cardiovascular, Respiratory, Skeletal, Nervous,
   Digestive).
2. Open the sample lesson **"The Heart: Chambers & Blood Flow."**
3. **Step through** the screens with **Next / Back**. Each step shows an embedded organ view
   with the relevant part highlighted, plus a short explanation.
4. On the **final step** the lesson is **marked complete automatically** (green banner), and it
   shows as ✓ Complete in the list.

### Quiz — test yourself
1. Open the **Quiz** tab → **Start quiz** (Heart Basics).
2. Answer the mix of question types:
   - **Multiple choice** — 4 options, tap one; correct/incorrect is shown instantly.
   - **Tap-the-label** — tap the correct part **on the 3D model**.
3. At the end, the **Results** screen shows your **score %**, a **per-question breakdown**
   (your answer vs. the correct one), and a **Retry** button.

### Offline downloads — Profile tab
1. Open the **Profile** tab and scroll to **Offline content**.
2. Each module shows **Downloaded** ✓ or a **Download** button, with its **file size**.
3. Tap **Download** on a "needs download" module to watch the **progress bar** fill and the
   module flip to Downloaded.

###  Instructor dashboard
1. In the **Profile** tab, tap **"Switch to Instructor dashboard."**
2. See the **student roster** with each student's **progress** and **quiz-average** bars,
   plus **class-wide completion** and **average quiz score** bars at the top.
3. Tap **Assign module** → choose a module → choose **a student or the whole class** →
   **Assign now.** A confirmation appears and the assignment shows as a tag on the student(s).
4. Tap **Student app** to return.

---

## 3. Requirements checklist (assignment coverage)

Every required feature from the brief is implemented:

| # | Required feature | Where / how |
|---|------------------|-------------|
| 1 | Home with 4 sections: Scan, Learn, Quiz, Profile | Bottom navigation bar |
| 2 | Scan flow: pick diagram → "detecting…" → organ renders, anchored/centred | **Scan** tab |
| 3 | Organ viewer: rotate (drag + buttons), zoom (slider), tap parts for name + description, play narration | Organ viewer after a scan |
| 4 | Lessons by system → open lesson → step through embedded organ views → auto-mark complete | **Learn** tab |
| 5 | Quiz: multiple-choice **and** tap-the-label questions → results % + per-question feedback → retry | **Quiz** tab |
| 6 | Offline/download indicator: downloaded vs needs-download per module, file size, mock progress bar | **Profile → Offline content** |
| 7 | Instructor dashboard: roster, per-student progress, class completion & quiz bars, assign module | **Profile → Instructor dashboard** |
| — | ≥1 fully working organ (Heart, 5 labelled parts), 1 sample lesson, 1 sample quiz (both question types) | ✔ Included |

**Design requirements met:** neutral palette (warm off-whites, soft grays, muted taupe/sand)
with a single restrained **muted teal-slate** accent; clean/clinical/calm feel; clear
typography; generous spacing; large tappable targets; **mobile-first** layout that scales up
on desktop.

**Technical requirements met:** single functional, hooks-based React component tree; simple
inline styles + one CSS token file (no heavy UI framework); organ models are **stylized SVG
with labelled hotspots** (no WebGL, no camera/image APIs); all data (organs, lessons, quiz,
students, downloads) is **hardcoded in local React state**; no backend.

---

## 4. Project structure

```
MedAR/
├─ MedAR-standalone.html   ← double-click to run (no install, offline)
├─ index.html              ← dev entry point (used by npm run dev)
├─ package.json            ← project + dependencies
├─ vite.config.js          ← build configuration
├─ README.md               ← this file
└─ src/
   ├─ main.jsx             ← React entry (mounts the app)
   ├─ App.jsx              ← the entire app: models, viewer, all screens
   └─ index.css            ← design tokens (colours, spacing) + animations
```

- **`src/App.jsx`** is the heart of the project: one exported `App` component plus small local
  presentational helpers (organ SVG models, the organ viewer, and each screen). All app data
  lives at the top of this file as plain constants.
- **`src/index.css`** holds the neutral colour palette as CSS variables and the animations.

---

## 5. Troubleshooting

| Problem | Fix |
|---------|-----|
| **Nothing happens when I tap the camera area** | Tap the dark **"Tap to scan"** viewfinder, or a chart card in the list. Both start a scan. |
| **The page is blank / broken** | You likely opened the wrong file. Use **`MedAR-standalone.html`** (Option A), or run `npm run dev` (Option B). Do not open `src/` files directly. |
| **`npm` not recognised** | Install **Node.js 18+** from https://nodejs.org, then reopen the terminal. |
| **Narration is silent** | Some browsers/devices have no speech voice installed; the on-screen text still shows. Try Chrome on desktop. |
| **Layout looks wide on desktop** | That's intended — it's a phone-first design shown inside a centred phone frame. |

---

## 6. Tech stack

- **React 18** (functional components + hooks)
- **Vite** (dev server + build) with **vite-plugin-singlefile** for the standalone build
- Plain **SVG + CSS** for the "3D-style" organ models and animations — no external assets,
  no camera APIs, no backend.
