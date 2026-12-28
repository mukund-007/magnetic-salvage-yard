(function () {
  "use strict";

  const DEV_UNLOCK_LVL2 = true; // Set to false for final demo
  const DEV_UNLOCK_LVL3 = true; // Set to false for final demo
  const STORAGE_KEY = "msy_progress_v1";

  window.getLevelProgress = function () {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  };

  window.saveLevelStars = function (levelId, stars) {
    try {
      const progress = window.getLevelProgress();
      const prev = Number(progress[levelId] || 0);
      progress[levelId] = Math.max(prev, Math.min(3, Number(stars) || 0));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage errors
    }
  };

  function getIslandSvg(unlocked) {
    const topFill = unlocked ? "#4ade80" : "#94a3b8";
    const rockMain = unlocked ? "#d97706" : "#64748b";
    const rockDark = unlocked ? "#92400e" : "#475569";
    return `
      <svg class="map-island-svg" viewBox="0 0 250 145" aria-hidden="true">
        <polygon points="25,60 225,60 190,132 125,142 60,128" fill="${rockMain}" stroke="#111827" stroke-width="4" stroke-linejoin="round"/>
        <polygon points="125,142 190,132 225,60 140,60" fill="${rockDark}" stroke="#111827" stroke-width="3" stroke-linejoin="round"/>
        <ellipse cx="125" cy="56" rx="108" ry="26" fill="${topFill}" stroke="#111827" stroke-width="4"/>
      </svg>
    `;
  }

  function getPadlockSvg() {
    return `
      <svg class="map-padlock" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M15 21 V15 A9 9 0 0 1 33 15 V21" fill="none" stroke="#111827" stroke-width="5" stroke-linecap="round"/>
        <rect x="10" y="21" width="28" height="22" rx="5" fill="#FFD600" stroke="#111827" stroke-width="3.5"/>
        <circle cx="24" cy="31" r="3" fill="#111827"/>
      </svg>
    `;
  }

  window.showLevelMap = async function () {
    const stage = document.getElementById("stage");
    if (!stage) return;

    if (typeof window.preloadImages === "function") {
      window.preloadImages([
        "assets/map_bg.webp",
        "assets/optimized/floating_island.png",
        "assets/portal.gif",
        "assets/2nd_image.webp"
      ]);
    }

    const world = document.getElementById("world");
    const speech = document.getElementById("speech-layer");
    if (world) world.style.display = "none";
    if (speech) speech.style.display = "none";

    const existing = document.getElementById("level-map-screen");
    if (existing) existing.remove();

    const res = await fetch("data/levels.json");
    const levels = await res.json();
    const progress = window.getLevelProgress();
    const totalStars = levels.reduce((sum, lvl) => sum + Number(progress[lvl.id] || 0), 0);

    const positions = [
      { left: 160, top: 340 },
      { left: 500, top: 325 },
      { left: 840, top: 340 }
    ];

    const root = document.createElement("div");
    root.id = "level-map-screen";
    root.innerHTML = `
      <div class="map-bg"></div>
      <div class="map-hud">
        <div class="map-banner">CHAPTER 4: ELECTRICITY</div>
        <div class="map-stars-total">★ ${totalStars} / 9</div>
      </div>
      <div class="map-portal-wrap">
        <div class="map-portal-shadow"></div>
        <img class="map-portal-gif" src="assets/portal.gif" alt="" aria-hidden="true" />
      </div>
    `;

    let activeTooltip = null;
    function closeTooltip() {
      if (activeTooltip) {
        activeTooltip.remove();
        activeTooltip = null;
      }
    }

    root.addEventListener("click", (e) => {
      if (activeTooltip && !activeTooltip.contains(e.target) && !e.target.closest(".map-island")) {
        closeTooltip();
      }
    });

    const lvl1Stars = Number(progress["lvl1"] || 0);
    const lvl2Stars = Number(progress["lvl2"] || 0);
    const lvl3Stars = Number(progress["lvl3"] || 0);
    const hasUnlockParam = new URLSearchParams(window.location.search).get("unlock") === "1";
    const forceUnlockLvl2 = DEV_UNLOCK_LVL2 || hasUnlockParam;
    const forceUnlockLvl3 = DEV_UNLOCK_LVL3 || hasUnlockParam;
    const activeFrontierId = lvl1Stars < 1 ? "lvl1" : lvl2Stars < 1 ? "lvl2" : lvl3Stars < 1 ? "lvl3" : null;

    levels.forEach((lvl, idx) => {
      const pos = positions[idx] || positions[0];
      const unlocked =
        lvl.id === "lvl1" ||
        (lvl.id === "lvl2" && (lvl1Stars >= 1 || forceUnlockLvl2)) ||
        (lvl.id === "lvl3" && (lvl2Stars >= 1 || forceUnlockLvl3));
      const earned = Number(progress[lvl.id] || 0);
      const completed = earned >= 1;
      const isFrontier = lvl.id === activeFrontierId;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `map-island ${unlocked ? "unlocked" : "locked"}`;
      btn.style.left = `${pos.left}px`;
      btn.style.top = `${pos.top}px`;

      const starsHtml = [1, 2, 3]
        .map((n) => `<span class="map-star ${n <= earned ? "earned" : ""}">★</span>`)
        .join("");

      const avatarHtml = isFrontier
        ? `<div class="map-avatar-pin"><img src="assets/chibi/operator_proud.png" alt="Operator" /></div>`
        : "";
      const actionHtml = !unlocked
        ? getPadlockSvg()
        : completed
        ? `<span class="map-review-ribbon">REVIEW</span>`
        : `<span class="map-play-ribbon">PLAY</span>`;

      btn.innerHTML = `
        <img class="map-island-img" src="assets/optimized/floating_island.png" alt="${lvl.title}" />
        <span class="map-island-badge">${lvl.number}</span>
        ${avatarHtml}
        ${actionHtml}
        <span class="map-island-title">${lvl.title}</span>
        <div class="map-stars-row">${starsHtml}</div>
      `;

      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        closeTooltip();
        if (unlocked) {
          root.style.display = "none";
          root.remove();
          const launch = () => {
            if (lvl.id === "lvl3") {
              if (typeof window.startLvl3Intro === "function") {
                window.startLvl3Intro();
              } else if (typeof window.startLvl3Game === "function") {
                window.startLvl3Game();
              }
            } else if (lvl.id === "lvl2" && typeof window.startLvl2Intro === "function") {
              window.startLvl2Intro();
            } else if (typeof window.startIntroFlow === "function") {
              if (world) world.style.display = "";
              if (speech) speech.style.display = "";
              window.startIntroFlow();
            }
          };
          const levelAssets = lvl.id === "lvl3"
            ? ["assets/camp_bg.webp", "assets/battery_pic.webp", "assets/2nd_image.webp", "assets/optimized/character.webp", "assets/optimized/dog.webp"]
            : lvl.id === "lvl2"
            ? ["assets/workshop_bg.webp", "assets/breaker_pic.webp", "assets/2nd_image.webp", "assets/optimized/character.webp", "assets/optimized/dog.webp"]
            : ["assets/optimized/background.jpeg", "assets/optimized/on_pic.webp", "assets/2nd_image.webp", "assets/optimized/character.webp", "assets/optimized/dog.webp"];

          if (typeof window.showLoadingScreen === "function") {
            window.showLoadingScreen(launch, levelAssets);
          } else {
            launch();
          }
        } else {
          btn.classList.remove("shake");
          void btn.offsetWidth;
          btn.classList.add("shake");

          const tip = document.createElement("div");
          tip.className = "map-tooltip";
          tip.style.left = `${Math.min(950, pos.left)}px`;
          tip.style.top = `${Math.max(85, pos.top - 125)}px`;
          const teaserText = lvl.id === "lvl2" ? "Complete Level 1 to unlock!" : (lvl.teaser || "");
          tip.innerHTML = `
            <span class="map-tooltip-tag">LOCKED — COMING SOON!</span>
            <h3 class="map-tooltip-title">${lvl.title}</h3>
            <p class="map-tooltip-teaser">${teaserText}</p>
            <button type="button" class="map-tooltip-ok">OK</button>
          `;
          tip.querySelector(".map-tooltip-ok").addEventListener("click", closeTooltip);
          root.appendChild(tip);
          activeTooltip = tip;
        }
      });

      root.appendChild(btn);
    });

    stage.appendChild(root);
  };
})();
