(function () {
  "use strict";

  if (typeof window.startLvl2Review !== "function") {
    window.startLvl2Review = function () {
      console.log("startLvl2Review called");
    };
  }

  window.startLvl2Game = async function () {
    const stage = document.getElementById("stage");
    if (!stage) return;

    const old = document.getElementById("lvl2-game");
    if (old) old.remove();

    const res = await fetch("data/lvl2_config.json");
    const cfg = await res.json();

    let rafId = null;

    const root = document.createElement("div");
    root.id = "lvl2-game";
    root.innerHTML = `
      <div class="g2-top">
        <div class="g2-portraits">
          <img class="g2-portrait" id="g2-op-img" src="assets/chibi/operator_neutral.png" alt="Operator" />
          <img class="g2-portrait" id="g2-dog-img" src="assets/chibi/dog_proud.png" alt="Dog" />
          <div class="g2-speech" id="g2-speech">Let's boil the kettle! Pick the best heating coil.</div>
        </div>
        <div class="g2-round-badge" id="g2-round">ROUND 1 / 3</div>
      </div>
      <div class="g2-stage-card" id="g2-card"></div>
    `;
    stage.appendChild(root);

    const speechEl = root.querySelector("#g2-speech");
    const roundEl = root.querySelector("#g2-round");
    const cardEl = root.querySelector("#g2-card");
    const opImg = root.querySelector("#g2-op-img");
    const dogImg = root.querySelector("#g2-dog-img");

    function showWin() {
      cancelAnimationFrame(rafId);
      if (typeof window.saveLevelStars === "function") {
        window.saveLevelStars("lvl2", 1);
      }
      const win = document.createElement("div");
      win.className = "g2-win-overlay";
      win.innerHTML = `
        <h2 class="g2-win-title">WORKSHOP MASTER!</h2>
        <div style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center;">
          <button type="button" class="g2-btn" id="g2-review-btn">REVIEW FLASHCARDS</button>
          <button type="button" class="g2-btn secondary" id="g2-replay-btn">REPLAY</button>
          <button type="button" class="g2-btn secondary" id="g2-map-btn">LEVEL MAP</button>
        </div>
      `;
      root.appendChild(win);
      win.querySelector("#g2-review-btn").addEventListener("click", () => window.startLvl2Review());
      win.querySelector("#g2-replay-btn").addEventListener("click", () => window.startLvl2Game());
      win.querySelector("#g2-map-btn").addEventListener("click", () => {
        root.remove();
        if (typeof window.showLevelMap === "function") window.showLevelMap();
      });
    }

    // ---------------- ROUND 1: BOIL THE KETTLE ----------------
    function startRound1() {
      roundEl.textContent = "ROUND 1 / 3";
      speechEl.textContent = "Boil the kettle to 100°C! Choose material & wire shape, then turn POWER ON.";

      let material = "copper";
      let shape = "thick";
      let powerOn = false;
      let temp = cfg.round1.startTemp;
      let done = false;

      cardEl.innerHTML = `
        <svg class="g2-svg" viewBox="0 0 640 280" aria-label="Electric Kettle">
          <!-- Kettle Body -->
          <rect x="200" y="40" width="200" height="200" rx="22" fill="#e0f2fe" stroke="#111827" stroke-width="4"/>
          <!-- Water -->
          <rect x="204" y="100" width="192" height="136" rx="16" fill="#38bdf8" opacity="0.65"/>
          <!-- Target 100°C line -->
          <line x1="420" y1="60" x2="478" y2="60" stroke="#FFD600" stroke-width="3" stroke-dasharray="5 3"/>
          <rect x="480" y="44" width="66" height="28" rx="10" fill="#0F172A" stroke="#111827" stroke-width="2"/>
          <text x="513" y="63" text-anchor="middle" font-size="14" font-weight="900" fill="#FFD600">100°C</text>
          <!-- Immersion Coil -->
          <path id="r1-coil" d="M 240 210 C 255 180, 275 180, 290 210 C 305 235, 325 235, 340 210 C 355 180, 365 180, 370 210"
                fill="none" stroke="#d97706" stroke-width="10" stroke-linecap="round"/>
          <!-- Bubbles -->
          <g id="r1-bubbles" opacity="0">
            <circle cx="260" cy="170" r="6" fill="#ffffff"/>
            <circle cx="300" cy="145" r="8" fill="#ffffff"/>
            <circle cx="340" cy="165" r="5" fill="#ffffff"/>
          </g>
          <!-- Thermometer -->
          <rect x="440" y="40" width="22" height="180" rx="11" fill="#f1f5f9" stroke="#111827" stroke-width="3"/>
          <rect id="r1-therm" x="445" y="180" width="12" height="34" rx="5" fill="#ef4444"/>
          <rect x="415" y="226" width="72" height="28" rx="10" fill="#0F172A" stroke="#111827" stroke-width="2"/>
          <text id="r1-temp" x="451" y="245" text-anchor="middle" font-size="16" font-weight="900" fill="#FFFFFF">25°C</text>
        </svg>
        <div class="g2-controls">
          <div>
            <button type="button" class="g2-btn secondary active" id="r1-copper">COPPER</button>
            <button type="button" class="g2-btn secondary" id="r1-nichrome">NICHROME</button>
          </div>
          <div>
            <button type="button" class="g2-btn secondary active" id="r1-thick">THICK & SHORT</button>
            <button type="button" class="g2-btn secondary" id="r1-thin">THIN & LONG</button>
          </div>
          <button type="button" class="g2-btn" id="r1-power">POWER: OFF</button>
        </div>
      `;

      const coil = cardEl.querySelector("#r1-coil");
      const bubbles = cardEl.querySelector("#r1-bubbles");
      const therm = cardEl.querySelector("#r1-therm");
      const tempTxt = cardEl.querySelector("#r1-temp");
      const powerBtn = cardEl.querySelector("#r1-power");
      const bCopper = cardEl.querySelector("#r1-copper");
      const bNichrome = cardEl.querySelector("#r1-nichrome");
      const bThick = cardEl.querySelector("#r1-thick");
      const bThin = cardEl.querySelector("#r1-thin");

      bCopper.addEventListener("click", () => {
        material = "copper";
        bCopper.classList.add("active");
        bNichrome.classList.remove("active");
      });
      bNichrome.addEventListener("click", () => {
        material = "nichrome";
        bNichrome.classList.add("active");
        bCopper.classList.remove("active");
      });
      bThick.addEventListener("click", () => {
        shape = "thick";
        bThick.classList.add("active");
        bThin.classList.remove("active");
      });
      bThin.addEventListener("click", () => {
        shape = "thin";
        bThin.classList.add("active");
        bThick.classList.remove("active");
      });
      powerBtn.addEventListener("click", () => {
        powerOn = !powerOn;
        powerBtn.textContent = powerOn ? "POWER: ON" : "POWER: OFF";
        if (powerOn) {
          if (material === "copper") {
            dogImg.src = "assets/chibi/dog_confused.png";
            speechEl.textContent = "Still cold! Copper lets current slide right through!";
          } else if (shape === "thick") {
            opImg.src = "assets/chibi/operator_explain.png";
            speechEl.textContent = "Try a thinner, longer wire for more resistance!";
          } else {
            speechEl.textContent = "Heating up! Watch the thermometer climb to 100°C!";
          }
        }
      });

      let last = performance.now();
      function tickR1(now) {
        if (done) return;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;

        let maxT = 25;
        if (powerOn) {
          if (material === "copper") maxT = 32;
          else if (shape === "thick") maxT = 65;
          else maxT = 104;
        }
        temp += (maxT - temp) * Math.min(1, dt * 1.4);

        const pct = Math.max(0, Math.min(1, (temp - 25) / 75));
        const h = 14 + pct * 155;
        therm.setAttribute("y", (214 - h).toFixed(1));
        therm.setAttribute("height", h.toFixed(1));
        tempTxt.textContent = `${Math.round(temp)}°C`;

        coil.setAttribute("stroke-width", shape === "thin" ? "6" : "12");
        coil.setAttribute("stroke", powerOn && material === "nichrome" && shape === "thin" ? "#f97316" : "#d97706");
        bubbles.setAttribute("opacity", temp > 75 ? "1" : "0");

        if (temp >= 99.5 && material === "nichrome" && shape === "thin" && powerOn) {
          done = true;
          tempTxt.textContent = "100°C";
          dogImg.src = "assets/chibi/dog_wow.png";
          speechEl.textContent = "BOILED! ✓ Moving to Round 2...";
          setTimeout(startRound2, 1100);
          return;
        }
        rafId = requestAnimationFrame(tickR1);
      }
      rafId = requestAnimationFrame(tickR1);
    }

    // ---------------- ROUND 2: MELT THE SCRAP STEEL ----------------
    function startRound2() {
      cancelAnimationFrame(rafId);
      roundEl.textContent = "ROUND 2 / 3";
      speechEl.textContent = "Melt the scrap steel (1200°C–1500°C for 3s) without overheating the supply plug!";

      let amps = 0;
      let powerOn = false;
      let tripped = false;
      let furnaceTemp = 25;
      let plugHeat = 0;
      let holdTime = 0;
      let done = false;

      cardEl.innerHTML = `
        <svg class="g2-svg" viewBox="0 0 640 280" aria-label="Electric Furnace">
          <!-- Furnace -->
          <rect x="140" y="30" width="260" height="210" rx="18" fill="#334155" stroke="#111827" stroke-width="5"/>
          <rect x="170" y="70" width="200" height="140" rx="10" fill="#0f172a"/>
          <image href="assets/scrap/iron_bolt.png" x="185" y="135" width="52" height="52"/>
          <image href="assets/scrap/steel_gear.png" x="245" y="130" width="58" height="58"/>
          <image href="assets/scrap/steel_plate.png" x="305" y="132" width="56" height="56"/>
          <rect id="r2-molten" x="170" y="150" width="200" height="60" rx="8" fill="#f97316" opacity="0"/>
          <text id="r2-ftemp" x="270" y="58" text-anchor="middle" font-size="18" font-weight="900" fill="#fde047">25°C (Target: 1200°C+)</text>
          <rect x="170" y="244" width="200" height="28" rx="10" fill="#0F172A" stroke="#111827" stroke-width="2"/>
          <text id="r2-hold" x="270" y="263" text-anchor="middle" font-size="15" font-weight="900" fill="#FFD600">Melt Hold: 0.0 / 3.0s</text>

          <!-- Supply Plug Heat Meter -->
          <rect x="460" y="50" width="130" height="170" rx="12" fill="#f1f5f9" stroke="#111827" stroke-width="3"/>
          <text x="525" y="76" text-anchor="middle" font-size="14" font-weight="900" fill="#111827">PLUG HEAT</text>
          <rect x="505" y="90" width="40" height="100" rx="8" fill="#cbd5e1" stroke="#111827" stroke-width="2"/>
          <rect id="r2-plug-fill" x="507" y="188" width="36" height="0" rx="6" fill="#22c55e"/>
          <text id="r2-plug-pct" x="525" y="210" text-anchor="middle" font-size="15" font-weight="900" fill="#111827">0%</text>
        </svg>
        <div class="g2-controls">
          <div style="flex:1;display:flex;align-items:center;gap:12px;">
            <strong>CURRENT</strong>
            <input type="range" class="l2-slider" id="r2-slider" min="0" max="15" step="1" value="0" />
            <span class="l2-amps" id="r2-amps">0 A</span>
          </div>
          <button type="button" class="g2-btn" id="r2-power">POWER: OFF</button>
          <button type="button" class="g2-btn danger" id="r2-reset" hidden>RESET MCB</button>
        </div>
      `;

      const ftempTxt = cardEl.querySelector("#r2-ftemp");
      const holdTxt = cardEl.querySelector("#r2-hold");
      const molten = cardEl.querySelector("#r2-molten");
      const plugFill = cardEl.querySelector("#r2-plug-fill");
      const plugPct = cardEl.querySelector("#r2-plug-pct");
      const slider = cardEl.querySelector("#r2-slider");
      const ampsTxt = cardEl.querySelector("#r2-amps");
      const powerBtn = cardEl.querySelector("#r2-power");
      const resetBtn = cardEl.querySelector("#r2-reset");

      slider.addEventListener("input", () => {
        amps = Number(slider.value);
        ampsTxt.textContent = `${amps} A`;
      });

      powerBtn.addEventListener("click", () => {
        if (tripped) return;
        powerOn = !powerOn;
        powerBtn.textContent = powerOn ? "POWER: ON" : "POWER: OFF";
      });

      resetBtn.addEventListener("click", () => {
        tripped = false;
        powerOn = false;
        plugHeat = 0;
        powerBtn.textContent = "POWER: OFF";
        resetBtn.hidden = true;
        speechEl.textContent = "MCB Reset! Use a safe current (around 8–11 A).";
      });

      let last = performance.now();
      function tickR2(now) {
        if (done) return;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;

        const targetF = powerOn && !tripped ? 25 + amps * amps * 13 : 25;
        furnaceTemp += (targetF - furnaceTemp) * Math.min(1, dt * 1.3);

        if (powerOn && !tripped && amps > cfg.round2.safeMaxAmps) {
          plugHeat = Math.min(100, plugHeat + (amps - 10) * 14 * dt);
        } else {
          plugHeat = Math.max(0, plugHeat - 18 * dt);
        }

        if (plugHeat >= 100 && !tripped) {
          tripped = true;
          powerOn = false;
          powerBtn.textContent = "TRIPPED!";
          resetBtn.hidden = false;
          dogImg.src = "assets/chibi/dog_confused.png";
          speechEl.textContent = "FUSE TRIPPED! Too much current overheated the cord! Reset MCB and use a safe current.";
        }

        if (furnaceTemp >= cfg.round2.meltMin && !tripped) {
          holdTime = Math.min(cfg.round2.holdSeconds, holdTime + dt);
          molten.setAttribute("opacity", "0.75");
        } else {
          holdTime = Math.max(0, holdTime - dt * 0.5);
          molten.setAttribute("opacity", "0");
        }

        ftempTxt.textContent = `${Math.round(furnaceTemp)}°C (Target: 1200°C+)`;
        holdTxt.textContent = `Melt Hold: ${holdTime.toFixed(1)} / 3.0s`;

        const ph = (plugHeat / 100) * 96;
        plugFill.setAttribute("y", (188 - ph).toFixed(1));
        plugFill.setAttribute("height", ph.toFixed(1));
        plugFill.setAttribute("fill", plugHeat > 75 ? "#ef4444" : plugHeat > 40 ? "#f59e0b" : "#22c55e");
        plugPct.textContent = `${Math.round(plugHeat)}%`;

        if (holdTime >= cfg.round2.holdSeconds) {
          done = true;
          opImg.src = "assets/chibi/operator_proud.png";
          speechEl.textContent = "SCRAP RECYCLED! ✓ Moving to Round 3...";
          setTimeout(startRound3, 1100);
          return;
        }
        rafId = requestAnimationFrame(tickR2);
      }
      rafId = requestAnimationFrame(tickR2);
    }

    // ---------------- ROUND 3: DON'T MELT THE SOCKET! ----------------
    function startRound3() {
      cancelAnimationFrame(rafId);
      roundEl.textContent = "ROUND 3 / 3";
      opImg.src = "assets/chibi/operator_explain.png";
      dogImg.src = "assets/chibi/dog_proud.png";
      speechEl.textContent = "Tap an appliance below, then tap Socket A or Socket B!";

      const apps = cfg.round3.appliances.map((a) => ({ ...a, socket: null }));
      let selectedId = null;
      let hintStep = 0;

      function renderR3() {
        const sumA = apps.filter((a) => a.socket === "A").reduce((s, a) => s + a.amps, 0);
        const sumB = apps.filter((a) => a.socket === "B").reduce((s, a) => s + a.amps, 0);
        const overA = sumA > cfg.round3.socketMaxAmps;
        const overB = sumB > cfg.round3.socketMaxAmps;
        const allPlugged = apps.every((a) => a.socket !== null);

        if (overA || overB) {
          dogImg.src = "assets/chibi/dog_confused.png";
          opImg.src = "assets/chibi/operator_explain.png";
          speechEl.textContent = "Too much current on one circuit! Excess amps cause dangerous wire heating (H = I²Rt) and trip the 15 A breaker — unplug an appliance and split the heavy heaters!";
        } else if (allPlugged) {
          dogImg.src = "assets/chibi/dog_wow.png";
          opImg.src = "assets/chibi/operator_proud.png";
          speechEl.textContent = "SAFE LOAD! ✓ Both sockets are within 15 A!";
        }

        const pillColor = (sum) => (sum > 15 ? "#ef4444" : sum >= 12 ? "#fbbf24" : "#22c55e");
        const trayApps = apps.filter((a) => a.socket === null);

        cardEl.innerHTML = `
          <div class="g2-briefing-wrap">
            <span class="g2-briefing-label">ELECTRICAL LOAD BALANCING · MAX 15 A PER SOCKET</span>
            <p class="g2-briefing-text">Match all 5 electrical appliances across the two columns (<strong>Socket A</strong> &amp; <strong>Socket B</strong>) without exceeding <strong>15 A</strong> on either circuit — too much current overheats the wires and trips the breaker!</p>
          </div>

          <div class="g2-sockets-row" style="padding:8px 22px;">
            <div class="g2-socket-box ${overA ? "overloaded" : allPlugged ? "safe" : ""}" id="r3-sock-a">
              <div style="display:flex;justify-content:space-between;align-items:center;font-weight:900;">
                <span>⚡ SOCKET A</span>
                <span class="g2-amp-pill" style="background:${pillColor(sumA)};">${sumA} A / 15 A MAX</span>
              </div>
              <div class="g2-amp-bar"><div class="g2-amp-fill" style="width:${Math.min(100, (sumA / 15) * 100)}%;background:${pillColor(sumA)};"></div></div>
              ${overA ? `<span style="color:#fca5a5;font-size:12px;font-weight:900;">⚠ OVERLOAD! (&gt; 15 A)</span>` : ""}
              <div class="g2-plugged-list">
                ${apps.filter((a) => a.socket === "A").length === 0
                  ? `<span style="color:#94a3b8;font-size:13px;">Click an appliance below, then click here to plug it in</span>`
                  : apps.filter((a) => a.socket === "A").map((a) => `<button type="button" class="g2-app-chip" data-unplug="${a.id}">${a.icon} ${a.name} (${a.amps}A) ×</button>`).join("")}
              </div>
              ${overA ? `<button type="button" class="g2-btn danger" id="r3-reset-a">RESET MCB</button>` : ""}
            </div>

            <div class="g2-socket-box ${overB ? "overloaded" : allPlugged ? "safe" : ""}" id="r3-sock-b">
              <div style="display:flex;justify-content:space-between;align-items:center;font-weight:900;">
                <span>⚡ SOCKET B</span>
                <span class="g2-amp-pill" style="background:${pillColor(sumB)};">${sumB} A / 15 A MAX</span>
              </div>
              <div class="g2-amp-bar"><div class="g2-amp-fill" style="width:${Math.min(100, (sumB / 15) * 100)}%;background:${pillColor(sumB)};"></div></div>
              ${overB ? `<span style="color:#fca5a5;font-size:12px;font-weight:900;">⚠ OVERLOAD! (&gt; 15 A)</span>` : ""}
              <div class="g2-plugged-list">
                ${apps.filter((a) => a.socket === "B").length === 0
                  ? `<span style="color:#94a3b8;font-size:13px;">Click an appliance below, then click here to plug it in</span>`
                  : apps.filter((a) => a.socket === "B").map((a) => `<button type="button" class="g2-app-chip" data-unplug="${a.id}">${a.icon} ${a.name} (${a.amps}A) ×</button>`).join("")}
              </div>
              ${overB ? `<button type="button" class="g2-btn danger" id="r3-reset-b">RESET MCB</button>` : ""}
            </div>
          </div>

          <div class="g2-controls">
            <div class="g2-tray" style="flex:1;justify-content:flex-start;">
              ${trayApps.map((a) => `<button type="button" class="g2-app-chip ${selectedId === a.id ? "selected" : ""}" data-select="${a.id}">${a.icon} ${a.name} (${a.amps}A)</button>`).join("")}
            </div>
            <button type="button" class="g2-btn" id="r3-hint">HINT ?</button>
          </div>
        `;

        cardEl.querySelectorAll("[data-select]").forEach((btn) => {
          btn.addEventListener("click", () => {
            selectedId = btn.dataset.select;
            renderR3();
          });
        });

        cardEl.querySelectorAll("[data-unplug]").forEach((btn) => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const app = apps.find((a) => a.id === btn.dataset.unplug);
            if (app) app.socket = null;
            renderR3();
          });
        });

        cardEl.querySelector("#r3-sock-a").addEventListener("click", () => {
          if (!selectedId) return;
          const app = apps.find((a) => a.id === selectedId);
          if (app) app.socket = "A";
          selectedId = null;
          renderR3();
        });

        cardEl.querySelector("#r3-sock-b").addEventListener("click", () => {
          if (!selectedId) return;
          const app = apps.find((a) => a.id === selectedId);
          if (app) app.socket = "B";
          selectedId = null;
          renderR3();
        });

        const resetA = cardEl.querySelector("#r3-reset-a");
        if (resetA) resetA.addEventListener("click", (e) => { e.stopPropagation(); apps.forEach((a) => { if (a.socket === "A") a.socket = null; }); renderR3(); });
        const resetB = cardEl.querySelector("#r3-reset-b");
        if (resetB) resetB.addEventListener("click", (e) => { e.stopPropagation(); apps.forEach((a) => { if (a.socket === "B") a.socket = null; }); renderR3(); });

        cardEl.querySelector("#r3-hint").addEventListener("click", () => {
          hintStep += 1;
          if (hintStep % 2 === 1) {
            speechEl.textContent = "Look at the two heaviest loads — Room Heater (8 A) and Electric Kettle (7 A). Try splitting heavy heating appliances across both sockets so each column stays at or below 15 A!";
          } else {
            const target = overA ? cardEl.querySelector("#r3-sock-a") : overB ? cardEl.querySelector("#r3-sock-b") : cardEl.querySelector("[data-select]");
            if (target) {
              target.style.boxShadow = "0 0 0 4px #FFD600";
              setTimeout(() => { if (target) target.style.boxShadow = ""; }, 2000);
            }
          }
        });

        if (allPlugged && !overA && !overB) {
          setTimeout(showWin, 900);
        }
      }

      renderR3();
    }

    startRound1();
  };
})();
