# FitTrack — Live Fitness Dashboard with Real GPS Walk Tracking

A polished, animated fitness dashboard built with vanilla JavaScript — featuring real GPS-based walk tracking, live step counting, accurate calorie calculation, animated activity rings, and a celebration system, all wrapped in a warm, energetic UI with GSAP-powered motion.

> **Live demo:** _add your deployed Vercel URL here_
> **Repo:** _add your GitHub URL here_

---

## What is this project?

FitTrack is a fitness dashboard that goes beyond a static UI mockup with mock numbers. It uses the browser's **real Geolocation API** to track your actual movement, calculates **real distance, speed, steps, and calories burned** using the same mathematical formulas real fitness trackers use, and persists your most recent walk so your dashboard reflects genuine activity — not placeholder data.

It was built as a portfolio project to demonstrate:
- Real browser API usage (Geolocation, `watchPosition`, permission handling)
- Applied mathematics in a practical UI context (Haversine distance formula, MET-based calorie science, stride-length biomechanics)
- Client-side state management and persistence (`localStorage`)
- Motion and interaction design (GSAP-driven progress rings, staggered entrances, celebratory confetti)
- A cohesive, intentional visual design system distinct from generic dashboard templates

## Why build this?

Most beginner fitness-app projects display invented numbers that never change. FitTrack was intentionally scoped further — every core stat (steps, distance, speed, calories) is derived from your actual GPS movement in real time, using formulas grounded in real exercise science, so the app behaves like a genuine (if simplified) fitness tracker rather than an animated shell.

## How it works (architecture overview)

1. On first use, the app asks for your **weight (kg)** and **height (cm)** once, via a profile modal. This is saved to `localStorage` and reused for every future walk — you're never asked twice.
2. When you tap **Start**, the app requests location permission and begins calling the browser's `navigator.geolocation.watchPosition()`, which continuously reports your device's real coordinates as they change.
3. Each time a new coordinate arrives, the app calculates the distance from your last position using the **Haversine formula** — the standard formula for computing distance between two latitude/longitude points on Earth's curved surface.
4. Small GPS "jitter" (tiny inaccuracies registering as movement while standing still) is filtered out, so steps and distance genuinely only accumulate while you're actually moving — and accumulate faster when you walk faster.
5. **Steps** are derived from distance ÷ your personal stride length, which is calculated from your height using a standard gait-based formula (`stride ≈ height × 0.415`) — so step count is personalized to you, not a flat estimate.
6. **Calories** are calculated using the real **MET (Metabolic Equivalent of Task)** formula — `calories = MET × weight(kg) × time(hours)` — with the MET value dynamically selected based on your actual average walking speed during the session (a light stroll and a brisk power-walk return different, accurate calorie rates).
7. On **Stop**, the full walk summary is saved to `localStorage`. Starting a new walk **overwrites the previous one** — the dashboard always reflects your most recent walk, by design.
8. The hero activity rings and stat cards read directly from this saved walk data and animate to match it every time the app loads.

No backend, no database — everything runs client-side, which keeps the project deployable as a pure static site.

## Which free API is used?

**None required.** FitTrack intentionally uses only the browser's **built-in Geolocation API** (`navigator.geolocation`), which is a native web platform feature — no external service, no API key, and no registration needed.

**Requirement to know:** Geolocation only works over **HTTPS** or on `localhost`. Local development (`localhost:5173`) qualifies automatically, and so does a Vercel deployment, since Vercel serves everything over HTTPS by default.

**Honest limitation:** GPS accuracy depends heavily on the device and environment — it's significantly better outdoors on a phone (real GPS hardware) than indoors on a laptop (WiFi-based approximation). This is a constraint of the Geolocation API itself, not a bug in the app.

## UI/UX focus

The interface was designed around an **energetic, approachable fitness aesthetic** rather than generic dashboard defaults:

- **Color system:** A warm cream/off-white base (instead of the common dark "gym app" cliché), with a coral-orange primary accent and a deep teal secondary — evoking energy and progress rather than intensity/aggression.
- **Typography:** `Sora` (geometric, rounded, friendly) for headings and numbers, `Inter` for body text — chosen to feel modern and motivating rather than clinical.
- **Signature element:** Large concentric activity rings in the hero section — a direct, purposeful reference to Apple Watch-style activity tracking, animated to fill in on load using SVG `stroke-dashoffset` manipulation.
- **Motion:** Staggered card entrance animations, rings filling in with eased timing, a continuously pulsing flame icon for the streak counter, bouncy `back.out` easing on the weekly bar chart and workout checkmarks, and a two-stage confetti burst on goal completion.
- **Feedback-first interactions:** Live stats update and gently pop/scale with each meaningful change (new GPS point, step increment) so the UI visibly reflects real-time progress rather than sitting static.
- **Responsive:** Fully adapted layout across desktop, tablet, and mobile — stat grids reflow, the hero stacks vertically, and all modals remain usable on small screens.

## Tech stack, libraries & tools needed

| Tool / Library | Purpose | Version used |
|---|---|---|
| [Node.js](https://nodejs.org) | JavaScript runtime for local dev tooling | v24.x (LTS) |
| [Vite](https://vitejs.dev) | Dev server & build tool | ^8.1.x |
| Vanilla JavaScript (ES6+) | Core application logic | — |
| HTML5 / CSS3 | Structure & styling (custom properties, Grid, Flexbox) | — |
| [GSAP](https://gsap.com) | Animation engine (ring fills, counters, entrance transitions, pulsing flame) | ^3.12.5 |
| [canvas-confetti](https://www.npmjs.com/package/canvas-confetti) | Goal-completion celebration effect | latest |
| Geolocation API (native browser) | Real-time location tracking for the GPS walk tracker | — |
| Google Fonts | Sora, Inter | — |
| Git & GitHub | Version control & hosting the repo | — |
| Vercel (or Netlify) | Deployment/hosting | — |

No React, no state-management library, no CSS framework — the UI, animation, geolocation logic, and calorie/step calculations are all hand-built to demonstrate fundamentals.

## How to run this project locally

**1. Prerequisites** — install once:
```bash
node -v   # confirm Node v24.x or later is installed
npm -v
git --version
```

**2. Clone and install:**
```bash
git clone https://github.com/<your-username>/fittrack.git
cd fittrack
npm install
```

**3. Run the dev server:**
```bash
npm run dev
```
Open the local URL shown in your terminal (typically `http://localhost:5173`).

**No API key or `.env` file is needed** — the app uses only the browser's built-in Geolocation API.

**4. Testing the GPS tracker locally:** Location tracking is best tested on a phone outdoors. To test on your phone against your local dev server, run:
```bash
npm run dev -- --host
```
Then open the LAN URL it prints on your phone (same WiFi network).

**5. Build for production:**
```bash
npm run build
```
Output is generated in the `dist/` folder.

## End-to-end feature list

### Onboarding & profile
- One-time weight (kg) and height (cm) input modal, shown automatically the first time you try to start a walk
- Input validation (realistic weight/height ranges) with inline error messages
- Profile saved permanently via `localStorage` — never asked again unless manually edited
- "Edit weight & height" link to update your profile anytime

### Live GPS walk tracker
- Real-time location tracking using the native browser Geolocation API
- Live GPS accuracy readout (in meters) shown while tracking
- Real distance calculation using the Haversine formula (accounts for Earth's curvature)
- GPS jitter filtering — tiny/false movement while stationary is ignored, so stats only change when you're actually moving
- Personalized step counting — derived from real distance and your individual stride length (calculated from your height)
- Live average walking/running speed (km/h)
- Live elapsed duration, tracked independently of pauses
- Real calorie calculation using the MET formula, with the MET value dynamically chosen based on your actual average speed during the session
- Start / Pause / Resume / Stop controls with correct state handling (GPS watch is properly stopped and restarted on pause/resume)
- Pulsing "● LIVE" badge while actively tracking
- Live-updating numbers with a subtle scale animation on each update
- Friendly status messages throughout (acquiring signal, tracking with accuracy, permission denied, walk complete summary)

### Walk persistence
- Completed walk (steps, distance, duration, average speed, calories, timestamp) saved to `localStorage`
- Starting a new walk **overwrites** the previous saved walk — the dashboard always reflects only your most recent session, by design
- Data survives page refreshes and browser restarts

### Hero activity rings
- Three concentric animated SVG progress rings (Steps, Calories, Active Minutes) styled after Apple Watch-style activity rings
- Rings fill in with staggered, eased animation on page load, reflecting your last saved walk against daily goals
- Rings re-animate live immediately after finishing a new walk, without requiring a page refresh

### Stat cards
- Three stat cards (Steps, Calories, Active Minutes) with icon, animated count-up number, and goal context
- Staggered entrance animation
- Re-animates to new values immediately after a walk completes

### Streak tracker
- Animated streak-day counter that counts up on load
- Continuously pulsing flame icon for visual energy

### Weekly activity chart
- Seven animated bars (Mon–Sun) representing relative daily activity
- Bars grow from the baseline with a bouncy overshoot easing, staggered left to right

### Workout checklist & celebration
- Static daily workout list (Morning Run, Strength Training, Evening Stretch) with icons and metadata
- Tappable circular checkmarks with a pop/bounce animation
- Completing all three workouts automatically triggers a two-stage confetti burst and a celebratory modal

### Theme & UI polish
- Full dark/light theme toggle affecting every component and color token
- Fully responsive layout across desktop, tablet, and mobile
- Custom SVG favicon matching the app's activity-ring visual identity
- Respects standard accessibility and input validation practices throughout

---

## Known limitations

- GPS accuracy varies by device and environment — real GPS hardware (mobile, outdoors) performs significantly better than WiFi-based positioning (laptops, indoors).
- Only the most recent walk is stored — there is no historical walk log or multi-day history (intentional scope decision for this version).
- Weight and height are self-reported and not verified against any external health data source.
- The weekly activity chart and workout checklist currently use illustrative static data, separate from the live-tracked walk data.

## License

This project is open for personal/portfolio use.
