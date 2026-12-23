(function () {
  "use strict";

  window.startGame = async function () {
    const stage = document.getElementById("stage");
    if (!stage) return;

    const existing = document.getElementById("claw-game");
    if (existing) existing.remove();

    const res = await fetch("data/config.json");
    const config = await res.json();
    const cfg = config.clawGame;
    const groundY = cfg.floorY;

    let trolleyX = 640;
    let cableLen = 90;
    let amps = 5;
    let powerOn = false;
    let direction = 1;
    let heldItem = null;
    let score = 0;
    let explainedNonMag = false;
    let lastHeavyWarn = 0;
    let lastNonMagWarn = 0;
    let promptedDrop = false;
    let rafId = null;

    const keys = { left: false, right: false, up: false, down: false };

    const root = document.createElement("div");
    root.id = "claw-game";
    root.innerHTML = `
      <div class="claw-hud-top">
        <div class="claw-portraits">
          <div class="claw-portrait-box"><img id="claw-op-img" src="assets/chibi/operator_neutral.png" alt="Operator" /></div>
          <div class="claw-portrait-box"><img id="claw-dog-img" src="assets/chibi/dog_proud.png" alt="Dog" /></div>
          <div class="claw-speech" id="claw-speech">Use the controls to sort the 3 magnetic items into the DROP ZONE!</div>
        </div>
        <div class="claw-score-badge" id="claw-score">0 / 3</div>
      </div>

      <div class="claw-rail"></div>
      <div class="claw-trolley" id="claw-trolley"></div>
      <div class="claw-cable" id="claw-cable"></div>
      <div class="claw-magnet" id="claw-magnet">
        <img id="claw-magnet-img" src="${config.assets.electromagnetOff}" alt="Electromagnet" />
        <div class="claw-poles" id="claw-poles" hidden>
          <span class="claw-pole-n" id="claw-pole-l">N</span>
          <span class="claw-pole-s" id="claw-pole-r">S</span>
        </div>
      </div>

      <div class="claw-floor"></div>
      <div class="claw-drop-zone" id="claw-drop-zone" style="left:${cfg.dropZone.x}px; top:${cfg.dropZone.y}px; width:${cfg.dropZone.w}px; height:${cfg.dropZone.h}px;">DROP ZONE</div>

      <div class="claw-controls">
        <div class="claw-btn-group">
          <button type="button" class="claw-btn" id="btn-left">LEFT</button>
          <button type="button" class="claw-btn" id="btn-right">RIGHT</button>
          <button type="button" class="claw-btn" id="btn-down">DOWN</button>
          <button type="button" class="claw-btn" id="btn-up">UP</button>
        </div>

        <div class="claw-slider-wrap">
          <span>CURRENT</span>
          <input type="range" class="claw-slider" id="claw-slider" min="0" max="10" step="1" value="${amps}" />
          <span class="claw-amps" id="claw-amps">${amps} A</span>
        </div>

        <div class="claw-btn-group">
          <button type="button" class="claw-btn claw-btn-power" id="btn-power">POWER: OFF (Tap to turn ON)</button>
          <button type="button" class="claw-btn claw-btn-reverse" id="btn-reverse">REVERSE</button>
        </div>
      </div>
    `;
    stage.appendChild(root);

    const trolleyEl = root.querySelector("#claw-trolley");
    const cableEl = root.querySelector("#claw-cable");
    const magnetEl = root.querySelector("#claw-magnet");
    const magnetImg = root.querySelector("#claw-magnet-img");
    const polesEl = root.querySelector("#claw-poles");
    const poleL = root.querySelector("#claw-pole-l");
    const poleR = root.querySelector("#claw-pole-r");
    const speechEl = root.querySelector("#claw-speech");
    const scoreEl = root.querySelector("#claw-score");
    const dropZoneEl = root.querySelector("#claw-drop-zone");
    const opImg = root.querySelector("#claw-op-img");
    const dogImg = root.querySelector("#claw-dog-img");

    const slider = root.querySelector("#claw-slider");
    const ampsEl = root.querySelector("#claw-amps");
    const powerBtn = root.querySelector("#btn-power");
    const reverseBtn = root.querySelector("#btn-reverse");

    const items = cfg.items.map((item) => {
      const el = document.createElement("div");
      el.className = "claw-scrap-item";
      el.style.width = `${item.size}px`;
      el.style.height = `${item.size}px`;
      el.innerHTML = `<img src="${item.path}" alt="${item.label}" />`;
      root.appendChild(el);
      const groundTop = groundY - item.size;
      return { ...item, y: Math.min(item.y, groundTop), el, vx: 0, vy: 0, collected: false };
    });

    function updatePowerButtonUI() {
      powerBtn.classList.toggle("on", powerOn);
      if (!powerOn) {
        powerBtn.textContent = "POWER: OFF (Tap to turn ON)";
        powerBtn.classList.remove("pulse-drop");
      } else if (heldItem) {
        powerBtn.textContent = "POWER: ON (Tap to DROP)";
      } else {
        powerBtn.textContent = "POWER: ON (Tap to turn OFF)";
        powerBtn.classList.remove("pulse-drop");
      }
    }

    function togglePower() {
      powerOn = !powerOn;
      magnetImg.src = powerOn ? config.assets.electromagnetOn : config.assets.electromagnetOff;
      polesEl.hidden = !powerOn;
      if (!powerOn && heldItem) {
        heldItem = null;
        promptedDrop = false;
      }
      updatePowerButtonUI();
    }

    function bindHold(btn, keyName) {
      const start = (e) => { e.preventDefault(); keys[keyName] = true; };
      const end = () => { keys[keyName] = false; };
      btn.addEventListener("pointerdown", start);
      btn.addEventListener("pointerup", end);
      btn.addEventListener("pointerleave", end);
      btn.addEventListener("pointercancel", end);
    }

    bindHold(root.querySelector("#btn-left"), "left");
    bindHold(root.querySelector("#btn-right"), "right");
    bindHold(root.querySelector("#btn-down"), "down");
    bindHold(root.querySelector("#btn-up"), "up");

    function onKeyDown(e) {
      if (e.key === "ArrowLeft") keys.left = true;
      if (e.key === "ArrowRight") keys.right = true;
      if (e.key === "ArrowDown") keys.down = true;
      if (e.key === "ArrowUp") keys.up = true;
      if (e.code === "Space") {
        e.preventDefault();
        togglePower();
      }
    }
    function onKeyUp(e) {
      if (e.key === "ArrowLeft") keys.left = false;
      if (e.key === "ArrowRight") keys.right = false;
      if (e.key === "ArrowDown") keys.down = false;
      if (e.key === "ArrowUp") keys.up = false;
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    slider.addEventListener("input", () => {
      amps = Number(slider.value);
      ampsEl.textContent = `${amps} A`;
      if (amps === 0 && heldItem) {
        heldItem = null;
        promptedDrop = false;
        updatePowerButtonUI();
      }
    });

    powerBtn.addEventListener("click", togglePower);

    reverseBtn.addEventListener("click", () => {
      direction *= -1;
      poleL.textContent = direction === 1 ? "N" : "S";
      poleL.className = direction === 1 ? "claw-pole-n" : "claw-pole-s";
      poleR.textContent = direction === 1 ? "S" : "N";
      poleR.className = direction === 1 ? "claw-pole-s" : "claw-pole-n";
    });

    function showWin() {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      if (typeof window.saveLevelStars === "function") {
        window.saveLevelStars("lvl1", 1);
      }

      const win = document.createElement("div");
      win.className = "claw-win-overlay";
      win.innerHTML = `
        <h2 class="claw-win-title">MISSION COMPLETE!</h2>
        <div class="claw-btn-group">
          <button type="button" class="claw-replay-btn" id="claw-review-btn">REVIEW FLASHCARDS</button>
          <button type="button" class="claw-btn" id="claw-replay-btn">REPLAY</button>
          <button type="button" class="claw-btn" id="claw-map-btn">LEVEL MAP</button>
        </div>
      `;
      root.appendChild(win);
      win.querySelector("#claw-review-btn").addEventListener("click", () => {
        if (typeof window.startReview === "function") {
          window.startReview();
        }
      });
      win.querySelector("#claw-replay-btn").addEventListener("click", () => {
        window.startGame();
      });
      win.querySelector("#claw-map-btn").addEventListener("click", () => {
        root.remove();
        if (typeof window.showLevelMap === "function") {
          window.showLevelMap();
        }
      });
    }

    let lastTime = performance.now();
    function tick(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (keys.left) trolleyX -= cfg.trolleySpeed * dt;
      if (keys.right) trolleyX += cfg.trolleySpeed * dt;
      if (keys.down) cableLen += cfg.cableSpeed * dt;
      if (keys.up) cableLen -= cfg.cableSpeed * dt;

      const maxCable = heldItem
        ? Math.min(cfg.maxCableLen, groundY - 182 - heldItem.size)
        : cfg.maxCableLen;

      trolleyX = Math.max(cfg.minTrolleyX, Math.min(cfg.maxTrolleyX, trolleyX));
      cableLen = Math.max(cfg.minCableLen, Math.min(maxCable, cableLen));

      const magX = trolleyX;
      const magY = 114 + cableLen + 42;

      trolleyEl.style.left = `${trolleyX}px`;
      cableEl.style.left = `${trolleyX}px`;
      cableEl.style.height = `${cableLen}px`;
      magnetEl.style.left = `${magX}px`;
      magnetEl.style.top = `${114 + cableLen}px`;

      for (const item of items) {
        if (item.collected) continue;

        if (heldItem === item) {
          item.x = magX - item.size / 2;
          item.y = Math.min(groundY - item.size, magY + 26);
          item.vy = 0;

          const dz = cfg.dropZone;
          const icx = item.x + item.size / 2;
          if (icx >= dz.x && icx <= dz.x + dz.w) {
            if (!promptedDrop) {
              promptedDrop = true;
              speechEl.textContent = "Over the DROP ZONE! Turn POWER OFF to drop!";
              powerBtn.classList.add("pulse-drop");
            }
          } else if (promptedDrop) {
            promptedDrop = false;
            powerBtn.classList.remove("pulse-drop");
          }
        } else {
          const cx = item.x + item.size / 2;
          const cy = item.y + item.size / 2;
          const dist = Math.hypot(cx - magX, cy - (magY + 20));

          if (powerOn && !heldItem && dist <= cfg.pickupRadius && amps > 0) {
            const liftForce = amps * cfg.forcePerAmp * Math.max(0.2, 1 - dist / (cfg.pickupRadius * 1.4));
            if (item.magnetic) {
              if (liftForce >= item.mass) {
                heldItem = item;
                promptedDrop = false;
                speechEl.textContent = "Got it! Move it over the DROP ZONE!";
                updatePowerButtonUI();
              } else if (now - lastHeavyWarn > 1400) {
                lastHeavyWarn = now;
                speechEl.textContent = "TOO HEAVY! Turn up the current!";
                item.el.classList.remove("wiggle");
                void item.el.offsetWidth;
                item.el.classList.add("wiggle");
              }
            } else if (now - lastNonMagWarn > 1800) {
              lastNonMagWarn = now;
              dogImg.src = "assets/chibi/dog_confused.png";
              if (!explainedNonMag) {
                explainedNonMag = true;
                opImg.src = "assets/chibi/operator_explain.png";
                speechEl.textContent = "Nothing happened?! Plastic, aluminium, and copper aren't magnetic—only iron and steel stick!";
              } else {
                speechEl.textContent = "Nothing happened?!";
              }
            }
          }

          const groundTop = groundY - item.size;
          if (item.y < groundTop) {
            item.vy += cfg.gravity * dt;
            item.y += item.vy * dt;
            if (item.y >= groundTop) {
              item.y = groundTop;
              if (item.vy > 120) {
                item.vy = -item.vy * 0.25;
              } else {
                item.vy = 0;
              }
            }
          }

          const dz = cfg.dropZone;
          const icx = item.x + item.size / 2;
          const icy = item.y + item.size / 2;
          if (item.magnetic && item.y >= groundTop - 8 && icx >= dz.x && icx <= dz.x + dz.w && icy >= dz.y) {
            item.collected = true;
            item.el.style.display = "none";
            score += 1;
            scoreEl.textContent = `${score} / 3`;
            dropZoneEl.classList.add("pop");
            setTimeout(() => dropZoneEl.classList.remove("pop"), 240);
            opImg.src = "assets/chibi/operator_proud.png";
            dogImg.src = "assets/chibi/dog_wow.png";
            speechEl.textContent = `Nice! Collected ${item.label} (${score}/3)!`;
            if (score >= 3) {
              showWin();
              return;
            }
          }
        }

        item.el.style.left = `${item.x}px`;
        item.el.style.top = `${item.y}px`;
      }

      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
  };
})();
