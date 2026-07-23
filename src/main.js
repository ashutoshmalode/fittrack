import "./style.css";
import { gsap } from "gsap";
import confetti from "canvas-confetti";

/* ---------------- PROFILE (weight & height, asked once) ---------------- */
const PROFILE_KEY = "fittrack_profile";
let pendingWalkStart = false;

function loadProfile() {
  const raw = localStorage.getItem(PROFILE_KEY);
  return raw ? JSON.parse(raw) : null;
}
function saveProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

function openProfileModal() {
  const modal = document.getElementById("profileModal");
  const box = modal.querySelector(".profile-box");
  const existing = loadProfile();
  if (existing) {
    document.getElementById("profileWeight").value = existing.weightKg;
    document.getElementById("profileHeight").value = existing.heightCm;
  }
  document.getElementById("profileError").textContent = "";
  modal.classList.add("active");
  gsap.fromTo(
    box,
    { scale: 0.9, opacity: 0 },
    { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2)" },
  );
}

function closeProfileModal() {
  const modal = document.getElementById("profileModal");
  const box = modal.querySelector(".profile-box");
  gsap.to(box, {
    scale: 0.9,
    opacity: 0,
    duration: 0.2,
    onComplete: () => modal.classList.remove("active"),
  });
}

document
  .getElementById("profileEditLink")
  .addEventListener("click", openProfileModal);

document.getElementById("profileSaveBtn").addEventListener("click", () => {
  const weight = parseFloat(document.getElementById("profileWeight").value);
  const height = parseFloat(document.getElementById("profileHeight").value);
  const errorEl = document.getElementById("profileError");

  if (!weight || weight < 20 || weight > 300) {
    errorEl.textContent = "Enter a valid weight (20-300 kg).";
    return;
  }
  if (!height || height < 100 || height > 250) {
    errorEl.textContent = "Enter a valid height (100-250 cm).";
    return;
  }

  saveProfile({ weightKg: weight, heightCm: height });
  closeProfileModal();

  if (pendingWalkStart) {
    pendingWalkStart = false;
    beginGpsTracking();
  }
});

/* ---------------- LAST WALK STORAGE (overwritten each walk) ---------------- */
const WALK_KEY = "fittrack_last_walk";

function loadLastWalk() {
  const raw = localStorage.getItem(WALK_KEY);
  return raw ? JSON.parse(raw) : null;
}
function saveLastWalk(walk) {
  localStorage.setItem(WALK_KEY, JSON.stringify(walk));
}

/* ---------------- DAILY DATA (driven by last saved walk) ---------------- */
function getDailyCurrentData() {
  const lastWalk = loadLastWalk();
  if (!lastWalk) return { steps: 0, calories: 0, active: 0 };
  return {
    steps: lastWalk.steps,
    calories: Math.round(lastWalk.calories),
    active: Math.round(lastWalk.durationSeconds / 60),
  };
}

const initialData = getDailyCurrentData();
const dailyGoals = {
  steps: {
    current: initialData.steps,
    goal: 10000,
    color: "var(--primary)",
    label: "Steps",
    suffix: "",
  },
  calories: {
    current: initialData.calories,
    goal: 600,
    color: "var(--secondary)",
    label: "Calories",
    suffix: " kcal",
  },
  active: {
    current: initialData.active,
    goal: 60,
    color: "#F2B84B",
    label: "Active min",
    suffix: " min",
  },
};

/* ---------------- PROGRESS RINGS ---------------- */
const RING_RADIUS = { steps: 95, calories: 74, active: 53 };

function buildRings() {
  const wrap = document.getElementById("ringsWrap");
  const size = 220;
  const center = size / 2;

  let svgContent = `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">`;
  Object.keys(dailyGoals).forEach((key) => {
    const radius = RING_RADIUS[key];
    const circumference = 2 * Math.PI * radius;
    svgContent += `
      <circle cx="${center}" cy="${center}" r="${radius}" fill="none" stroke="var(--surface-alt)" stroke-width="14" />
      <circle
        id="ring-${key}"
        cx="${center}" cy="${center}" r="${radius}"
        fill="none" stroke="${dailyGoals[key].color}" stroke-width="14"
        stroke-linecap="round"
        stroke-dasharray="${circumference}"
        stroke-dashoffset="${circumference}"
        transform="rotate(-90 ${center} ${center})"
      />`;
  });
  svgContent += `</svg>`;
  wrap.innerHTML = svgContent;

  Object.keys(dailyGoals).forEach((key, i) => {
    const circle = document.getElementById(`ring-${key}`);
    const radius = RING_RADIUS[key];
    const circumference = 2 * Math.PI * radius;
    const pct = Math.min(dailyGoals[key].current / dailyGoals[key].goal, 1);
    gsap.to(circle, {
      strokeDashoffset: circumference * (1 - pct),
      duration: 1.6,
      delay: 0.3 + i * 0.2,
      ease: "power3.out",
    });
  });
}

buildRings();

gsap.to("#eyebrow", { opacity: 1, duration: 0.6, delay: 0.1 });
gsap.to("h1", { opacity: 1, duration: 0.7, delay: 0.25 });
gsap.to("#heroSub", { opacity: 1, duration: 0.7, delay: 0.4 });

/* ---------------- STAT CARDS ---------------- */
function buildStatCards() {
  const statsRow = document.getElementById("statsRow");
  const icons = { steps: "👣", calories: "🔥", active: "⏱️" };

  statsRow.innerHTML = Object.keys(dailyGoals)
    .map(
      (key) => `
    <div class="stat-card" data-stat-key="${key}">
      <div class="stat-icon">${icons[key]}</div>
      <div class="stat-value" id="stat-value-${key}">0${dailyGoals[key].suffix}</div>
      <div class="stat-label">${dailyGoals[key].label} · goal ${dailyGoals[key].goal}${dailyGoals[key].suffix}</div>
    </div>
  `,
    )
    .join("");

  document.querySelectorAll(".stat-card").forEach((card, i) => {
    gsap.to(card, {
      opacity: 1,
      y: 0,
      duration: 0.6,
      delay: 0.6 + i * 0.12,
      ease: "power3.out",
      onComplete: () => {
        const key = card.dataset.statKey;
        const valueEl = document.getElementById(`stat-value-${key}`);
        gsap.to(
          { v: 0 },
          {
            v: dailyGoals[key].current,
            duration: 1,
            ease: "power2.out",
            onUpdate: function () {
              valueEl.textContent =
                Math.round(this.targets()[0].v).toLocaleString() +
                dailyGoals[key].suffix;
            },
          },
        );
      },
    });
  });
}

buildStatCards();

// Re-animates rings + stat cards after a new walk is saved
function refreshDailyDisplays() {
  Object.keys(dailyGoals).forEach((key) => {
    const circle = document.getElementById(`ring-${key}`);
    const radius = RING_RADIUS[key];
    const circumference = 2 * Math.PI * radius;
    const pct = Math.min(dailyGoals[key].current / dailyGoals[key].goal, 1);
    gsap.to(circle, {
      strokeDashoffset: circumference * (1 - pct),
      duration: 1,
      ease: "power3.out",
    });

    const valueEl = document.getElementById(`stat-value-${key}`);
    if (valueEl) {
      const startVal =
        parseFloat(valueEl.textContent.replace(/[^0-9.]/g, "")) || 0;
      gsap.to(
        { v: startVal },
        {
          v: dailyGoals[key].current,
          duration: 1,
          ease: "power2.out",
          onUpdate: function () {
            valueEl.textContent =
              Math.round(this.targets()[0].v).toLocaleString() +
              dailyGoals[key].suffix;
          },
        },
      );
    }
  });
}

/* ---------------- STREAK COUNTER ---------------- */
const currentStreak = 12;

function buildStreak() {
  const streakEl = document.getElementById("streakCount");
  gsap.to(
    { v: 0 },
    {
      v: currentStreak,
      duration: 1.2,
      delay: 1,
      ease: "power2.out",
      onUpdate: function () {
        streakEl.textContent = Math.round(this.targets()[0].v) + " day streak";
      },
    },
  );

  const flame = document.getElementById("flameIcon");
  gsap.to(flame, {
    scale: 1.12,
    duration: 0.9,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
    transformOrigin: "center",
  });
}

buildStreak();

/* ---------------- WEEKLY BAR CHART ---------------- */
function buildWeekChart() {
  const weekData = [
    { day: "Mon", pct: 0.9 },
    { day: "Tue", pct: 0.65 },
    { day: "Wed", pct: 1.0 },
    { day: "Thu", pct: 0.4 },
    { day: "Fri", pct: 0.75 },
    { day: "Sat", pct: 0.55 },
    { day: "Sun", pct: 0.68 },
  ];

  const chart = document.getElementById("weekChart");
  chart.innerHTML = weekData
    .map(
      (d) => `
    <div class="day-bar-wrap">
      <div class="day-bar" id="bar-${d.day}"></div>
      <div class="day-label">${d.day}</div>
    </div>
  `,
    )
    .join("");

  weekData.forEach((d, i) => {
    const bar = document.getElementById(`bar-${d.day}`);
    gsap.to(bar, {
      height: `${d.pct * 100}%`,
      duration: 0.8,
      delay: 1.4 + i * 0.08,
      ease: "back.out(1.6)",
    });
  });
}

buildWeekChart();

/* ---------------- WORKOUT LIST ---------------- */
const workouts = [
  {
    id: "w1",
    icon: "🏃",
    name: "Morning Run",
    meta: "5.2 km · 28 min",
    done: false,
  },
  {
    id: "w2",
    icon: "🏋️",
    name: "Strength Training",
    meta: "Upper body · 40 min",
    done: false,
  },
  {
    id: "w3",
    icon: "🧘",
    name: "Evening Stretch",
    meta: "15 min · Recovery",
    done: false,
  },
];

function buildWorkoutList() {
  const list = document.getElementById("workoutList");
  list.innerHTML = workouts
    .map(
      (w) => `
    <div class="workout-item" data-id="${w.id}">
      <div class="workout-icon">${w.icon}</div>
      <div class="workout-info">
        <div class="workout-name">${w.name}</div>
        <div class="workout-meta">${w.meta}</div>
      </div>
      <div class="workout-check ${w.done ? "done" : ""}" data-id="${w.id}">✓</div>
    </div>
  `,
    )
    .join("");

  document.querySelectorAll(".workout-item").forEach((item, i) => {
    gsap.to(item, {
      opacity: 1,
      x: 0,
      duration: 0.5,
      delay: 2 + i * 0.1,
      ease: "power3.out",
    });
  });

  document.querySelectorAll(".workout-check").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const workout = workouts.find((w) => w.id === id);
      workout.done = !workout.done;
      btn.classList.toggle("done", workout.done);
      gsap.fromTo(
        btn,
        { scale: 1.3 },
        { scale: 1, duration: 0.35, ease: "back.out(3)" },
      );

      if (workouts.every((w) => w.done)) triggerCelebration();
    });
  });
}

buildWorkoutList();

/* ---------------- CELEBRATION MODAL + CONFETTI ---------------- */
function triggerCelebration() {
  const modal = document.getElementById("celebrationModal");
  const box = modal.querySelector(".celebration-box");

  modal.classList.add("active");
  gsap.fromTo(
    box,
    { scale: 0.85, opacity: 0 },
    { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(2)" },
  );

  confetti({
    particleCount: 120,
    spread: 80,
    origin: { y: 0.6 },
    colors: ["#FF6B4A", "#0E7C7B", "#F2B84B"],
  });
  setTimeout(() => {
    confetti({
      particleCount: 60,
      spread: 100,
      origin: { y: 0.5 },
      colors: ["#FF6B4A", "#0E7C7B", "#F2B84B"],
    });
  }, 200);
}

document.getElementById("celebrationClose").addEventListener("click", () => {
  const modal = document.getElementById("celebrationModal");
  const box = modal.querySelector(".celebration-box");
  gsap.to(box, {
    scale: 0.85,
    opacity: 0,
    duration: 0.25,
    onComplete: () => modal.classList.remove("active"),
  });
});

/* ---------------- THEME TOGGLE ---------------- */
document.getElementById("themeToggle").addEventListener("click", () => {
  const body = document.body;
  const isLight = body.getAttribute("data-theme") === "light";
  body.setAttribute("data-theme", isLight ? "dark" : "light");
  document.getElementById("themeToggle").textContent = isLight
    ? "Light mode"
    : "Dark mode";
});

/* ---------------- LIVE GPS WALK TRACKER ---------------- */
const AVG_STRIDE_RATIO = 0.415; // stride length (m) ≈ height(m) × 0.415 — standard walking-gait formula

let gpsState = "idle"; // idle | tracking | paused
let gpsWatchId = null;
let gpsLastPoint = null;
let gpsTotalDistanceKm = 0;
let gpsActiveSeconds = 0;
let gpsDurationInterval = null;

function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getStrideMeters(heightCm) {
  return (heightCm / 100) * AVG_STRIDE_RATIO;
}

// Real MET (Metabolic Equivalent) values by walking/running speed band
function getMetForSpeed(speedKmh) {
  if (speedKmh < 3.2) return 2.0;
  if (speedKmh < 4.8) return 2.8;
  if (speedKmh < 5.6) return 3.5;
  if (speedKmh < 6.4) return 4.3;
  if (speedKmh < 8.0) return 6.0;
  if (speedKmh < 9.7) return 8.3;
  return 9.8;
}

function formatDuration(totalSeconds) {
  const m = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const s = String(totalSeconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function updateGpsLiveDisplay() {
  const profile = loadProfile();
  const strideMeters = profile ? getStrideMeters(profile.heightCm) : 0.78;
  const steps = Math.round((gpsTotalDistanceKm * 1000) / strideMeters);
  const avgSpeedKmh =
    gpsActiveSeconds > 0 ? gpsTotalDistanceKm / (gpsActiveSeconds / 3600) : 0;
  const met = getMetForSpeed(avgSpeedKmh);
  const weightKg = profile ? profile.weightKg : 70;
  const calories = met * weightKg * (gpsActiveSeconds / 3600);

  document.getElementById("gpsStepDisplay").textContent =
    steps.toLocaleString();
  document.getElementById("gpsDistance").textContent =
    gpsTotalDistanceKm.toFixed(2);
  document.getElementById("gpsSpeed").textContent = avgSpeedKmh.toFixed(1);
  document.getElementById("gpsDuration").textContent =
    formatDuration(gpsActiveSeconds);
  document.getElementById("gpsCalories").textContent = Math.round(calories);
}

function requestStartWalk() {
  const profile = loadProfile();
  if (!profile) {
    pendingWalkStart = true;
    openProfileModal();
    return;
  }
  beginGpsTracking();
}

function beginGpsTracking() {
  if (!navigator.geolocation) {
    document.getElementById("gpsStatus").textContent =
      "Geolocation isn't supported on this device/browser.";
    return;
  }

  gpsState = "tracking";
  gpsLastPoint = null;
  gpsTotalDistanceKm = 0;
  gpsActiveSeconds = 0;
  updateGpsLiveDisplay();

  document.getElementById("gpsStatus").textContent = "Acquiring GPS signal…";
  document.getElementById("gpsLiveBadge").style.display = "inline";
  document.getElementById("gpsStartBtn").disabled = true;
  document.getElementById("gpsPauseBtn").disabled = false;
  document.getElementById("gpsPauseBtn").textContent = "Pause";
  document.getElementById("gpsStopBtn").disabled = false;

  startWatching();

  gpsDurationInterval = setInterval(() => {
    if (gpsState === "tracking") {
      gpsActiveSeconds++;
      updateGpsLiveDisplay();
    }
  }, 1000);
}

function startWatching() {
  gpsWatchId = navigator.geolocation.watchPosition(
    (position) => {
      const { latitude, longitude, accuracy } = position.coords;
      document.getElementById("gpsStatus").textContent =
        `Tracking · GPS accuracy ~${Math.round(accuracy)}m`;

      if (gpsLastPoint) {
        const segment = haversineDistance(
          gpsLastPoint.lat,
          gpsLastPoint.lng,
          latitude,
          longitude,
        );
        // Ignore GPS jitter while standing still — this is what makes steps stop counting when you stop moving
        if (segment > 0.003) {
          gpsTotalDistanceKm += segment;
          gsap.fromTo(
            "#gpsStepDisplay",
            { scale: 1.04 },
            { scale: 1, duration: 0.3, ease: "power2.out" },
          );
          updateGpsLiveDisplay();
        }
      }
      gpsLastPoint = { lat: latitude, lng: longitude };
    },
    () => {
      document.getElementById("gpsStatus").textContent =
        "Location permission denied or unavailable. Enable location access to track your walk.";
    },
    { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 },
  );
}

function pauseOrResumeGps() {
  const pauseBtn = document.getElementById("gpsPauseBtn");
  if (gpsState === "tracking") {
    gpsState = "paused";
    if (gpsWatchId !== null) navigator.geolocation.clearWatch(gpsWatchId);
    pauseBtn.textContent = "Resume";
    document.getElementById("gpsStatus").textContent =
      "Paused — tap Resume to continue tracking.";
  } else if (gpsState === "paused") {
    gpsState = "tracking";
    gpsLastPoint = null; // avoid counting distance "jump" from the pause spot
    startWatching();
    pauseBtn.textContent = "Pause";
    document.getElementById("gpsStatus").textContent = "Tracking…";
  }
}

function stopGpsTracking() {
  if (gpsWatchId !== null) navigator.geolocation.clearWatch(gpsWatchId);
  clearInterval(gpsDurationInterval);
  gpsState = "idle";

  const profile = loadProfile();
  const strideMeters = profile ? getStrideMeters(profile.heightCm) : 0.78;
  const steps = Math.round((gpsTotalDistanceKm * 1000) / strideMeters);
  const avgSpeedKmh =
    gpsActiveSeconds > 0 ? gpsTotalDistanceKm / (gpsActiveSeconds / 3600) : 0;
  const met = getMetForSpeed(avgSpeedKmh);
  const weightKg = profile ? profile.weightKg : 70;
  const calories = met * weightKg * (gpsActiveSeconds / 3600);

  const walkSummary = {
    steps,
    distanceKm: gpsTotalDistanceKm,
    durationSeconds: gpsActiveSeconds,
    avgSpeedKmh,
    calories,
    timestamp: Date.now(),
  };

  saveLastWalk(walkSummary); // overwrites the previous walk, by design

  dailyGoals.steps.current = walkSummary.steps;
  dailyGoals.calories.current = Math.round(walkSummary.calories);
  dailyGoals.active.current = Math.round(walkSummary.durationSeconds / 60);
  refreshDailyDisplays();

  document.getElementById("gpsLiveBadge").style.display = "none";
  document.getElementById("gpsStartBtn").disabled = false;
  document.getElementById("gpsPauseBtn").disabled = true;
  document.getElementById("gpsStopBtn").disabled = true;
  document.getElementById("gpsStatus").textContent =
    gpsTotalDistanceKm > 0
      ? `Walk saved — ${gpsTotalDistanceKm.toFixed(2)} km, ${steps.toLocaleString()} steps, ${Math.round(calories)} kcal.`
      : "Tap Start to begin tracking your walk in real time.";
}

document
  .getElementById("gpsStartBtn")
  .addEventListener("click", requestStartWalk);
document
  .getElementById("gpsPauseBtn")
  .addEventListener("click", pauseOrResumeGps);
document
  .getElementById("gpsStopBtn")
  .addEventListener("click", stopGpsTracking);
