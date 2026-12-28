(function () {
  "use strict";

  if (typeof window.startLvl3Review !== "function") {
    window.startLvl3Review = function () {
      console.log("startLvl3Review called");
    };
  }

  window.startLvl3Game = async function () {
    const stage = document.getElementById("stage");
    if (!stage) return;

    const old = document.getElementById("lvl3-game");
    if (old) old.remove();

    const res = await fetch("data/lvl3_config.json");
    const cfg = await res.json();

    const root = document.createElement("div");
    root.id = "lvl3-game";
    root.innerHTML = `
      <div class="g3-top">
        <div class="g3-portraits">
          <img class="g3-portrait" id="g3-op-img" src="assets/chibi/operator_neutral.png" alt="Operator" />
          <img class="g3-portrait" id="g3-dog-img" src="assets/chibi/dog_proud.png" alt="Dog" />
          <div class="g3-speech" id="g3-speech">Welcome to DC Power Engineer! Let's build a galvanic cell stack.</div>
        </div>
        <div class="g3-round-badge" id="g3-round">ROUND 1 / 3</div>
      </div>
      <div class="g3-monitor" id="g3-monitor"></div>
    `;
    stage.appendChild(root);

    const speechEl = root.querySelector("#g3-speech");
    const roundEl = root.querySelector("#g3-round");
    const monitorEl = root.querySelector("#g3-monitor");
    const opImg = root.querySelector("#g3-op-img");
    const dogImg = root.querySelector("#g3-dog-img");

    function showWin() {
      if (typeof window.saveLevelStars === "function") {
        window.saveLevelStars("lvl3", 1);
      }
      const win = document.createElement("div");
      win.className = "g3-win-overlay";
      win.innerHTML = `
        <h2 class="g3-win-title">DC POWER ENGINEER!</h2>
        <div style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center;">
          <button type="button" class="g3-btn" id="g3-review-btn">REVIEW FLASHCARDS</button>
          <button type="button" class="g3-btn secondary" id="g3-replay-btn">REPLAY</button>
          <button type="button" class="g3-btn secondary" id="g3-map-btn">LEVEL MAP</button>
        </div>
      `;
      root.appendChild(win);
      win.querySelector("#g3-review-btn").addEventListener("click", () => window.startLvl3Review());
      win.querySelector("#g3-replay-btn").addEventListener("click", () => window.startLvl3Game());
      win.querySelector("#g3-map-btn").addEventListener("click", () => {
        root.remove();
        if (typeof window.showLevelMap === "function") window.showLevelMap();
      });
    }

    // ---------------- ROUND 1: GALVANIC CELL STACK ----------------
    function startRound1() {
      roundEl.textContent = "ROUND 1 / 3";
      speechEl.textContent = "Power the 2.0 V Red Signal LED! Pick electrolyte, electrodes, cell count & LED polarity.";

      let elecId = "lemon";
      let eA = "cu";
      let eB = "fe";
      let cells = 2;
      let ledForward = false;

      function calcVoltage() {
        const elObj = cfg.round1.electrolytes.find((e) => e.id === elecId);
        const aObj = cfg.round1.electrodes.find((e) => e.id === eA);
        const bObj = cfg.round1.electrodes.find((e) => e.id === eB);
        if (!elObj.active || aObj.potential === null || bObj.potential === null || eA === eB) {
          return 0;
        }
        return Math.abs(aObj.potential - bObj.potential) * cells;
      }

      function renderR1() {
        const aObj = cfg.round1.electrodes.find((e) => e.id === eA);
        const bObj = cfg.round1.electrodes.find((e) => e.id === eB);
        const totalV = calcVoltage();

        const beakers = Array.from({ length: cells }, (_, i) => `
          <g transform="translate(${40 + i * 95}, 60)">
            <rect x="0" y="0" width="76" height="100" rx="8" fill="#e0f2fe" fill-opacity="0.35" stroke="#ffffff" stroke-width="3"/>
            <rect x="4" y="30" width="68" height="66" rx="4" fill="${elecId === "distilled" ? "#bae6fd" : elecId === "lemon" ? "#fde047" : "#7dd3fc"}" opacity="0.7"/>
            <image href="${aObj.path}" x="6" y="-10" width="28" height="58"/>
            <image href="${bObj.path}" x="42" y="-10" width="28" height="58"/>
          </g>
        `).join("");

        monitorEl.innerHTML = `
          <div class="g3-playfield">
            <svg width="680" height="240" viewBox="0 0 680 240">
              ${beakers}
              <!-- Voltmeter -->
              <rect x="440" y="25" width="120" height="64" rx="10" fill="#0F172A" stroke="#111827" stroke-width="3"/>
              <text x="500" y="65" text-anchor="middle" font-size="24" font-weight="900" fill="#FFD600">${totalV.toFixed(2)} V</text>
              <!-- Red Signal LED -->
              <g transform="translate(595, 110)">
                <circle id="r1-led-glow" cx="0" cy="0" r="24" fill="#ef4444" opacity="0.2" stroke="#111827" stroke-width="3"/>
                <line x1="-10" y1="24" x2="-10" y2="${ledForward ? 64 : 46}" stroke="#cbd5e1" stroke-width="4"/>
                <line x1="10" y1="24" x2="10" y2="${ledForward ? 46 : 64}" stroke="#cbd5e1" stroke-width="4"/>
                <text x="-10" y="${ledForward ? 80 : 62}" text-anchor="middle" font-size="12" font-weight="900" fill="#FFFFFF">${ledForward ? "+" : "-"}</text>
                <text x="10" y="${ledForward ? 62 : 80}" text-anchor="middle" font-size="12" font-weight="900" fill="#FFFFFF">${ledForward ? "-" : "+"}</text>
              </g>
            </svg>
          </div>
          <div class="g3-dock">
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${cfg.round1.electrolytes.map((e) => `<button type="button" class="g3-btn secondary ${elecId === e.id ? "active" : ""}" data-elec="${e.id}">${e.name}</button>`).join("")}
            </div>
            <div style="display:flex;gap:6px;align-items:center;">
              <span>A:</span>
              <select id="r1-sel-a" class="g3-btn secondary">${cfg.round1.electrodes.map((e) => `<option value="${e.id}" ${eA === e.id ? "selected" : ""}>${e.name}</option>`).join("")}</select>
              <span>B:</span>
              <select id="r1-sel-b" class="g3-btn secondary">${cfg.round1.electrodes.map((e) => `<option value="${e.id}" ${eB === e.id ? "selected" : ""}>${e.name}</option>`).join("")}</select>
              <button type="button" class="g3-btn secondary" id="r1-cells-dec">-</button>
              <span class="g3-pill">${cells} Cells</span>
              <button type="button" class="g3-btn secondary" id="r1-cells-inc">+</button>
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="g3-btn secondary" id="r1-flip-led">FLIP LED</button>
              <button type="button" class="g3-btn" id="r1-test">TEST CIRCUIT</button>
            </div>
          </div>
        `;

        monitorEl.querySelectorAll("[data-elec]").forEach((b) => {
          b.addEventListener("click", () => { elecId = b.dataset.elec; renderR1(); });
        });
        monitorEl.querySelector("#r1-sel-a").addEventListener("change", (e) => { eA = e.target.value; renderR1(); });
        monitorEl.querySelector("#r1-sel-b").addEventListener("change", (e) => { eB = e.target.value; renderR1(); });
        monitorEl.querySelector("#r1-cells-dec").addEventListener("click", () => { cells = Math.max(1, cells - 1); renderR1(); });
        monitorEl.querySelector("#r1-cells-inc").addEventListener("click", () => { cells = Math.min(4, cells + 1); renderR1(); });
        monitorEl.querySelector("#r1-flip-led").addEventListener("click", () => { ledForward = !ledForward; renderR1(); });
        monitorEl.querySelector("#r1-test").addEventListener("click", () => {
          const v = calcVoltage();
          if (eA === "pl" || eB === "pl") {
            dogImg.src = "assets/chibi/dog_confused.png";
            speechEl.textContent = "Plastic is an electrical insulator—no free electrons can transfer at the electrode.";
          } else if (eA === eB) {
            dogImg.src = "assets/chibi/dog_confused.png";
            speechEl.textContent = "Identical metals have zero potential difference between them.";
          } else if (elecId === "distilled") {
            opImg.src = "assets/chibi/operator_explain.png";
            speechEl.textContent = "Pure water lacks dissolved ions to complete internal charge transport.";
          } else if (v < cfg.round1.ledThresholdV) {
            opImg.src = "assets/chibi/operator_explain.png";
            speechEl.textContent = `${v.toFixed(2)} V is below the LED's 2.0 V forward threshold—add another cell in series or choose a pair with a larger potential difference (like Cu + Al)!`;
          } else if (!ledForward) {
            dogImg.src = "assets/chibi/dog_confused.png";
            speechEl.textContent = "Reverse-biased! Match the LED's long leg (+) to the Copper (+) cathode.";
          } else {
            monitorEl.querySelector("#r1-led-glow").setAttribute("opacity", "1");
            dogImg.src = "assets/chibi/dog_wow.png";
            opImg.src = "assets/chibi/operator_proud.png";
            speechEl.textContent = "SIGNAL LED POWERED! ✓ Moving to Round 2...";
            setTimeout(startRound2, 1100);
          }
        });
      }
      renderR1();
    }

    // ---------------- ROUND 2: 3.0 V DC TEST BENCH ----------------
    function startRound2() {
      roundEl.textContent = "ROUND 2 / 3";
      dogImg.src = "assets/chibi/dog_confused.png";
      speechEl.textContent = "0.0 V! The two dry cells are pushing against each other — click Cell 2 to flip it so (+) meets (-)!";

      let cell1Aligned = true;
      let cell2Aligned = false;
      let hintTileIdx = -1;
      let hintTimer = null;

      // 4x3 PCB: 10 active path tiles + 1 empty + 1 fixed vertical bus
      // Ports: N=0, E=1, S=2, W=3
      const layout = [
        // Row 0
        { kind: "wire", shape: "H", rot: 0, basePorts: [1, 3] },
        { kind: "wire", shape: "LD", rot: 90, basePorts: [2, 3] },
        { kind: "wire", shape: "DR", rot: 180, basePorts: [1, 2] },
        { kind: "wire", shape: "H", rot: 90, basePorts: [1, 3] },
        // Row 1
        { kind: "empty" },
        { kind: "wire", shape: "UR", rot: 90, basePorts: [0, 1] },
        { kind: "wire", shape: "LU", rot: 0, basePorts: [0, 3] },
        { kind: "bus" },
        // Row 2
        { kind: "wire", shape: "H", rot: 90, basePorts: [1, 3] },
        { kind: "wire", shape: "H", rot: 0, basePorts: [1, 3] },
        { kind: "wire", shape: "H", rot: 90, basePorts: [1, 3] },
        { kind: "wire", shape: "H", rot: 0, basePorts: [1, 3] }
      ];

      function getPorts(tile) {
        if (tile.kind !== "wire") return [];
        const steps = (tile.rot / 90) % 4;
        return tile.basePorts.map((p) => (p + steps) % 4);
      }

      function traceContinuity(netV) {
        const lit = new Set();
        if (netV < 3.0) return lit;
        // Start from (0,0) W port (3)
        const start = layout[0];
        if (!getPorts(start).includes(3)) return lit;

        const queue = [0];
        lit.add(0);
        const dirs = [
          { dr: -1, dc: 0, opp: 2 }, // N
          { dr: 0, dc: 1, opp: 3 },  // E
          { dr: 1, dc: 0, opp: 0 },  // S
          { dr: 0, dc: -1, opp: 1 }  // W
        ];

        while (queue.length > 0) {
          const idx = queue.shift();
          const r = Math.floor(idx / 4);
          const c = idx % 4;
          const ports = getPorts(layout[idx]);
          for (const p of ports) {
            const nr = r + dirs[p].dr;
            const nc = c + dirs[p].dc;
            if (nr < 0 || nr >= 3 || nc < 0 || nc >= 4) continue;
            const nIdx = nr * 4 + nc;
            if (lit.has(nIdx)) continue;
            const nTile = layout[nIdx];
            if (nTile.kind === "wire" && getPorts(nTile).includes(dirs[p].opp)) {
              lit.add(nIdx);
              queue.push(nIdx);
            }
          }
          // Bridge across right-side loads: (0,3)-E -> (2,3)-E via Electromagnet & Nichrome
          if (idx === 3 && ports.includes(1) && !lit.has(11)) {
            const t11 = layout[11];
            if (getPorts(t11).includes(1)) {
              lit.add(11);
              queue.push(11);
            }
          }
        }
        return lit;
      }

      function renderCellSvg(aligned, label) {
        return `
          <svg width="64" height="92" viewBox="0 0 64 92">
            ${aligned
              ? `<rect x="22" y="4" width="20" height="8" rx="2" fill="#fbbf24" stroke="#111827" stroke-width="2"/>
                 <rect x="12" y="12" width="40" height="72" rx="6" fill="#0284c7" stroke="#111827" stroke-width="3"/>
                 <rect x="12" y="12" width="40" height="22" rx="4" fill="#FF7A00" stroke="#111827" stroke-width="2"/>
                 <text x="32" y="28" text-anchor="middle" font-size="14" font-weight="900" fill="#FFFFFF">+</text>
                 <text x="32" y="76" text-anchor="middle" font-size="14" font-weight="900" fill="#FFFFFF">-</text>`
              : `<rect x="12" y="8" width="40" height="72" rx="6" fill="#0284c7" stroke="#111827" stroke-width="3"/>
                 <rect x="12" y="58" width="40" height="22" rx="4" fill="#FF7A00" stroke="#111827" stroke-width="2"/>
                 <rect x="22" y="80" width="20" height="8" rx="2" fill="#fbbf24" stroke="#111827" stroke-width="2"/>
                 <text x="32" y="26" text-anchor="middle" font-size="14" font-weight="900" fill="#FFFFFF">-</text>
                 <text x="32" y="74" text-anchor="middle" font-size="14" font-weight="900" fill="#FFFFFF">+</text>`}
            <text x="32" y="50" text-anchor="middle" font-size="10" font-weight="900" fill="#FFFFFF">${label}</text>
          </svg>
        `;
      }

      function renderTileSvg(tile, isLit, isFlowing) {
        if (tile.kind === "empty") return "";
        if (tile.kind === "bus") {
          return `<svg width="64" height="64" viewBox="0 0 64 64">
            <line x1="32" y1="0" x2="32" y2="64" stroke="#64748b" stroke-width="4" stroke-dasharray="4 4"/>
            <text x="32" y="36" text-anchor="middle" font-size="9" font-weight="900" fill="#94a3b8">BUS</text>
          </svg>`;
        }
        const stroke = isLit ? "#FFD600" : "#38bdf8";
        const cls = isFlowing ? "l3-wire-flow" : "";
        let path = "";
        if (tile.shape === "H") path = `<line x1="0" y1="32" x2="64" y2="32" stroke="${stroke}" stroke-width="7" class="${cls}"/>`;
        if (tile.shape === "LD") path = `<path d="M 0 32 L 32 32 L 32 64" fill="none" stroke="${stroke}" stroke-width="7" stroke-linejoin="round" class="${cls}"/>`;
        if (tile.shape === "DR") path = `<path d="M 32 64 L 32 32 L 64 32" fill="none" stroke="${stroke}" stroke-width="7" stroke-linejoin="round" class="${cls}"/>`;
        if (tile.shape === "UR") path = `<path d="M 32 0 L 32 32 L 64 32" fill="none" stroke="${stroke}" stroke-width="7" stroke-linejoin="round" class="${cls}"/>`;
        if (tile.shape === "LU") path = `<path d="M 0 32 L 32 32 L 32 0" fill="none" stroke="${stroke}" stroke-width="7" stroke-linejoin="round" class="${cls}"/>`;
        return `
          <svg width="64" height="64" viewBox="0 0 64 64" style="transform:rotate(${tile.rot}deg)">
            ${path}
            <circle cx="32" cy="32" r="5" fill="${stroke}"/>
          </svg>
        `;
      }

      function renderR2() {
        const netV = cell1Aligned === cell2Aligned ? 3.0 : 0.0;
        const litSet = traceContinuity(netV);
        const closedLoop = netV === 3.0 && litSet.has(8) && getPorts(layout[8]).includes(3);

        if (netV === 3.0 && !closedLoop) {
          opImg.src = "assets/chibi/operator_explain.png";
          speechEl.textContent = "3.0 V ready! Follow the glowing gold wire and click rotated tiles to close the loop to the Electromagnet and Nichrome coil!";
        }

        monitorEl.innerHTML = `
          <div style="display:flex;justify-content:center;padding:8px 20px 0;">
            <div class="l3-steps-bar">
              <span class="l3-step-pill ${netV === 3.0 ? "done" : "active"}">${netV === 3.0 ? "✓ " : ""}1. Align Dry Cells (+ to -)</span>
              <span class="l3-step-pill ${closedLoop ? "done" : netV === 3.0 ? "active" : ""}">${closedLoop ? "✓ " : ""}2. Close the Wire Loop</span>
            </div>
          </div>
          <div class="g3-playfield">
            <div class="g3-r2-wrap">
              <!-- Left: 2-Cell Series Battery Holder -->
              <div style="display:flex;flex-direction:column;gap:6px;align-items:center;">
                <div class="g3-pill">${netV.toFixed(1)} V (${netV === 3 ? "Series Aiding" : "Series Opposing"})</div>
                <div style="display:flex;flex-direction:column;align-items:center;background:#1e293b;padding:8px;border:3px solid #111827;border-radius:12px;">
                  <button type="button" class="g3-r2-cell-btn" id="r2-c1">${renderCellSvg(cell1Aligned, "1.5V")}</button>
                  <button type="button" class="g3-r2-cell-btn ${netV === 0 ? "guide-pulse" : ""}" id="r2-c2">${renderCellSvg(cell2Aligned, "1.5V")}</button>
                </div>
              </div>

              <!-- Middle: 4x3 PCB Grid -->
              <div class="g3-grid">
                ${layout.map((t, i) => `
                  <button type="button" class="g3-tile ${t.kind === "empty" ? "pcb-empty" : t.kind === "bus" ? "pcb-bus" : ""} ${hintTileIdx === i ? "guide-pulse" : ""}" data-tile="${i}" ${t.kind !== "wire" ? "disabled" : ""}>
                    ${renderTileSvg(t, litSet.has(i), closedLoop)}
                  </button>
                `).join("")}
              </div>

              <!-- Right: Real Drawn Chapter 4 Loads -->
              <div style="display:flex;flex-direction:column;gap:10px;align-items:center;">
                <div style="background:#0F172A;padding:10px 14px;border:3px solid #111827;border-radius:12px;text-align:center;">
                  <div style="font-size:11px;font-weight:900;color:#94a3b8;">ELECTROMAGNET + COMPASS</div>
                  <svg width="90" height="64" viewBox="0 0 90 64">
                    <rect x="8" y="18" width="32" height="28" rx="4" fill="#b45309" stroke="#FFD600" stroke-width="2"/>
                    <circle cx="66" cy="32" r="20" fill="#fef3c7" stroke="#111827" stroke-width="2"/>
                    <g transform="translate(66,32) rotate(${closedLoop ? 45 : 0})">
                      <polygon points="0,-14 4,0 -4,0" fill="#ef4444"/>
                      <polygon points="0,14 4,0 -4,0" fill="#FFFFFF"/>
                    </g>
                  </svg>
                  <div style="font-size:12px;font-weight:900;color:#FFD600;">${closedLoop ? "45° DEFLECTED!" : "0°"}</div>
                </div>
                <div style="background:#0F172A;padding:10px 14px;border:3px solid #111827;border-radius:12px;text-align:center;">
                  <div style="font-size:11px;font-weight:900;color:#94a3b8;">NICHROME FILAMENT</div>
                  <svg width="90" height="36" viewBox="0 0 90 36">
                    <path d="M 10 18 C 20 4, 30 4, 40 18 C 50 32, 60 32, 70 18 L 82 18" fill="none" stroke="${closedLoop ? "#f97316" : "#64748b"}" stroke-width="6" stroke-linecap="round"/>
                  </svg>
                  <div style="font-size:12px;font-weight:900;color:${closedLoop ? "#f97316" : "#cbd5e1"};">${closedLoop ? "HOT!" : "COOL"}</div>
                </div>
              </div>
            </div>
          </div>
          <div class="g3-dock">
            <span class="g3-pill">Click cells to flip polarity • Click wire tiles to rotate 90°</span>
            <button type="button" class="g3-btn" id="r2-hint">💡 HINT</button>
          </div>
        `;

        monitorEl.querySelector("#r2-c1").addEventListener("click", () => { cell1Aligned = !cell1Aligned; renderR2(); });
        monitorEl.querySelector("#r2-c2").addEventListener("click", () => { cell2Aligned = !cell2Aligned; renderR2(); });
        monitorEl.querySelectorAll("[data-tile]").forEach((b) => {
          b.addEventListener("click", () => {
            const idx = Number(b.dataset.tile);
            if (layout[idx].kind !== "wire") return;
            layout[idx].rot = (layout[idx].rot + 90) % 360;
            hintTileIdx = -1;
            renderR2();
          });
        });
        monitorEl.querySelector("#r2-hint").addEventListener("click", () => {
          const badIdx = layout.findIndex((t) => t.kind === "wire" && (t.shape === "H" ? t.rot % 180 !== 0 : t.rot % 360 !== 0));
          hintTileIdx = badIdx;
          clearTimeout(hintTimer);
          hintTimer = setTimeout(() => { hintTileIdx = -1; renderR2(); }, 3000);
          renderR2();
        });

        if (closedLoop) {
          dogImg.src = "assets/chibi/dog_wow.png";
          opImg.src = "assets/chibi/operator_proud.png";
          speechEl.textContent = "3.0 V TEST BENCH ACTIVE! ✓ Moving to Round 3...";
          setTimeout(startRound3, 1200);
        }
      }
      renderR2();
    }

    // ---------------- ROUND 3: FIELD POWER MANAGEMENT ----------------
    function startRound3() {
      roundEl.textContent = "ROUND 3 / 3";
      opImg.src = "assets/chibi/operator_explain.png";
      dogImg.src = "assets/chibi/dog_proud.png";
      speechEl.textContent = "Select any power source and click any tool to test its live Terminal Voltage!";

      const SOURCES = {
        lemon: { name: "Galvanic Lemon Stack", E: 2.7, r: 150, badge: "Max ~2 mA" },
        dry: { name: "Primary Dry Cell Pack", E: 3.0, r: 1.5, badge: "Single-Use" },
        liion: { name: "Rechargeable Li-ion Pack", E: 3.7, r: 0.05, badge: "Rechargeable" }
      };
      const DEVICES = {
        led: { name: "1. Red LED Indicator", minV: 2.0, loadMa: 2 },
        sensor: { name: "2. Digital Sensor", minV: 2.8, loadMa: 20 },
        drill: { name: "3. Cordless Drill", minV: 3.5, loadMa: 1500 }
      };

      let phase = 1; // 1 = Blackout Bench, 2 = Recovery & Safety
      let selectedSource = null;
      let plugged = { led: null, sensor: null, drill: null };
      let dryPct = 100;
      let liionPct = 100;
      let dryRecycled = false;
      let drillCycle2Done = false;
      let busy = false;
      let hintSrc = null;
      let hintTgt = null;
      let hintTimer = null;

      function calcVTerm(srcId, devId) {
        if (!srcId) return 0;
        if (srcId === "lemon" && devId === "led") return 2.40;
        if (srcId === "lemon" && devId === "sensor") return 0.15;
        if (srcId === "lemon" && devId === "drill") return 0.02;
        const s = SOURCES[srcId];
        const I = DEVICES[devId].loadMa / 1000;
        return Math.max(0.02, s.E - I * s.r);
      }

      function isUsed(srcId) {
        return Object.values(plugged).includes(srcId);
      }

      function flashRed(elId) {
        const el = monitorEl.querySelector(elId);
        if (!el) return;
        el.classList.remove("flash-red");
        void el.offsetWidth;
        el.classList.add("flash-red");
      }

      function renderR3() {
        const allDone = phase === 2 && drillCycle2Done && dryRecycled;
        const briefTitle = phase === 1 ? "PHASE 1 OF 2 — BLACKOUT BENCH" : "PHASE 2 OF 2 — RECOVERY & SAFETY";
        const briefText = phase === 1
          ? "All 3 workshop tools must run at the same time, and you only have 3 power sources. Wire each source to a tool and watch the live Terminal Voltage — click a connected tool to unplug and rebalance if anything sags!"
          : "Shift 1 drained two batteries, and we need one more Cordless Drill run. Restore power for Drill Cycle 2 and handle any dead hardware safely.";

        const devStatus = (devId) => {
          const srcId = plugged[devId];
          if (!srcId) return { ok: false, v: 0, text: "Tap with source to wire" };
          const v = calcVTerm(srcId, devId);
          const ok = v >= DEVICES[devId].minV;
          return {
            ok,
            v,
            text: ok ? `STABLE (${v.toFixed(2)} V)` : `${devId === "drill" ? "STALL · SAG!" : "VOLTAGE SAG!"} (${v.toFixed(2)} V)`
          };
        };

        const stLed = devStatus("led");
        const stSen = devStatus("sensor");
        const stDrl = devStatus("drill");

        monitorEl.innerHTML = `
          <div class="g3-briefing-wrap">
            <span class="g3-task-counter">${briefTitle}</span>
            <p class="g3-briefing-text">${briefText}</p>
          </div>

          <div class="g3-playfield">
            <div class="g3-r3-wrap">
              <!-- ROW 1: 3 SVG Power Sources -->
              <div class="g3-r3-row">
                <div class="g3-card ${selectedSource === "lemon" ? "selected" : ""} ${isUsed("lemon") ? "depleted" : ""} ${hintSrc === "lemon" ? "guide-pulse" : ""}" id="src-lemon" data-src="lemon">
                  <div style="display:flex;align-items:center;gap:10px;">
                    <svg width="56" height="40" viewBox="0 0 56 40">
                      <ellipse cx="12" cy="22" rx="9" ry="12" fill="#fde047" stroke="#111827" stroke-width="2"/>
                      <ellipse cx="28" cy="22" rx="9" ry="12" fill="#fde047" stroke="#111827" stroke-width="2"/>
                      <ellipse cx="44" cy="22" rx="9" ry="12" fill="#fde047" stroke="#111827" stroke-width="2"/>
                      <line x1="12" y1="10" x2="44" y2="10" stroke="#f97316" stroke-width="2.5"/>
                    </svg>
                    <div>
                      <strong style="font-size:13px;">Galvanic Lemon Stack</strong>
                      <div class="g3-badge-row">
                        <span class="g3-spec-badge">E = 2.7 V</span>
                        <span class="g3-spec-badge amber">r ≈ 150 Ω</span>
                        ${isUsed("lemon") ? `<span class="g3-spec-badge">IN USE</span>` : `<span class="g3-spec-badge">Max ~2 mA</span>`}
                      </div>
                    </div>
                  </div>
                </div>

                <div class="g3-card ${selectedSource === "dry" ? "selected" : ""} ${isUsed("dry") || dryPct === 0 ? "depleted" : ""} ${dryRecycled ? "done" : ""} ${hintSrc === "dry" ? "guide-pulse" : ""}" id="src-dry" data-src="dry">
                  <div style="display:flex;align-items:center;gap:10px;">
                    <svg width="56" height="40" viewBox="0 0 56 40">
                      <rect x="10" y="6" width="15" height="28" rx="3" fill="#0284c7" stroke="#111827" stroke-width="2"/>
                      <rect x="31" y="6" width="15" height="28" rx="3" fill="#0284c7" stroke="#111827" stroke-width="2"/>
                      <rect x="14" y="3" width="7" height="3" fill="#fbbf24"/>
                      <rect x="35" y="3" width="7" height="3" fill="#fbbf24"/>
                    </svg>
                    <div>
                      <strong style="font-size:13px;">Primary Dry Cell Pack</strong>
                      <div class="g3-badge-row">
                        <span class="g3-spec-badge">E = 3.0 V</span>
                        <span class="g3-spec-badge">r ≈ 1.5 Ω</span>
                        ${dryRecycled ? `<span class="g3-spec-badge green">✓ RECYCLED</span>` : dryPct === 0 ? `<span class="g3-spec-badge red">0% DEPLETED</span>` : isUsed("dry") ? `<span class="g3-spec-badge">IN USE</span>` : ""}
                      </div>
                    </div>
                  </div>
                  <div class="g3-fuel-bar"><div class="g3-fuel-fill" style="width:${dryPct}%;background:${dryPct > 0 ? "#22c55e" : "#ef4444"};"></div></div>
                </div>

                <div class="g3-card ${selectedSource === "liion" ? "selected" : ""} ${isUsed("liion") ? "depleted" : ""} ${hintSrc === "liion" ? "guide-pulse" : ""}" id="src-liion" data-src="liion">
                  <div style="display:flex;align-items:center;gap:10px;">
                    <svg width="56" height="40" viewBox="0 0 56 40">
                      <rect x="6" y="6" width="44" height="28" rx="6" fill="#0ea5e9" stroke="#111827" stroke-width="2.5"/>
                      <polygon points="30,10 22,22 28,22 26,30 34,18 28,18" fill="#FFD600"/>
                    </svg>
                    <div>
                      <strong style="font-size:13px;">Rechargeable Li-ion Pack</strong>
                      <div class="g3-badge-row">
                        <span class="g3-spec-badge">E = 3.7 V</span>
                        <span class="g3-spec-badge green">r ≈ 0.05 Ω</span>
                        ${liionPct < 50 ? `<span class="g3-spec-badge amber">15% LOW</span>` : isUsed("liion") ? `<span class="g3-spec-badge">IN USE</span>` : ""}
                      </div>
                    </div>
                  </div>
                  <div class="g3-fuel-bar"><div class="g3-fuel-fill" style="width:${liionPct}%;background:${liionPct > 30 ? "#38bdf8" : "#f59e0b"};"></div></div>
                </div>
              </div>

              <!-- ROW 2: 3 SVG Workshop Devices -->
              <div class="g3-r3-row">
                <div class="g3-card ${phase === 2 || stLed.ok ? "done" : plugged.led ? "flash-red" : ""} ${hintTgt === "led" ? "guide-pulse" : ""}" id="dev-led" data-dev="led">
                  <div style="display:flex;align-items:center;gap:10px;">
                    <svg width="46" height="42" viewBox="0 0 46 42">
                      <circle cx="23" cy="18" r="13" fill="#ef4444" opacity="${phase === 2 || stLed.ok ? "1" : "0.28"}" stroke="#111827" stroke-width="2.5"/>
                      <line x1="18" y1="31" x2="18" y2="40" stroke="#cbd5e1" stroke-width="3"/>
                      <line x1="28" y1="31" x2="28" y2="40" stroke="#cbd5e1" stroke-width="3"/>
                    </svg>
                    <div>
                      <strong style="font-size:13px;">1. Red LED Indicator</strong>
                      <div class="g3-badge-row"><span class="g3-spec-badge">Needs ≥2.0 V · 2 mA</span></div>
                    </div>
                  </div>
                  ${phase === 2 ? `<span class="g3-spec-badge green">✓ SHIFT 1 DONE</span>` : plugged.led ? `<span class="g3-spec-badge ${stLed.ok ? "green" : "red"}">${stLed.text} · UNPLUG</span>` : `<span style="font-size:12px;color:#cbd5e1;">${stLed.text}</span>`}
                </div>

                <div class="g3-card ${phase === 2 || stSen.ok ? "done" : plugged.sensor ? "flash-red" : ""} ${hintTgt === "sensor" ? "guide-pulse" : ""}" id="dev-sensor" data-dev="sensor">
                  <div style="display:flex;align-items:center;gap:10px;">
                    <svg width="46" height="42" viewBox="0 0 46 42">
                      <rect x="4" y="6" width="38" height="30" rx="5" fill="#1e293b" stroke="#111827" stroke-width="2.5"/>
                      <rect x="9" y="11" width="28" height="14" rx="2" fill="${phase === 2 || stSen.ok ? "#22c55e" : "#334155"}"/>
                    </svg>
                    <div>
                      <strong style="font-size:13px;">2. Digital Sensor</strong>
                      <div class="g3-badge-row"><span class="g3-spec-badge">Needs ≥2.8 V · 20 mA</span></div>
                    </div>
                  </div>
                  ${phase === 2 ? `<span class="g3-spec-badge green">✓ SHIFT 1 DONE</span>` : plugged.sensor ? `<span class="g3-spec-badge ${stSen.ok ? "green" : "red"}">${stSen.text} · UNPLUG</span>` : `<span style="font-size:12px;color:#cbd5e1;">${stSen.text}</span>`}
                </div>

                <div class="g3-card ${drillCycle2Done || (phase === 1 && stDrl.ok) ? "done" : plugged.drill ? "flash-red" : ""} ${hintTgt === "drill" ? "guide-pulse" : ""}" id="dev-drill" data-dev="drill">
                  <div style="display:flex;align-items:center;gap:10px;">
                    <svg width="46" height="42" viewBox="0 0 46 42">
                      <rect x="8" y="10" width="24" height="14" rx="4" fill="#f59e0b" stroke="#111827" stroke-width="2"/>
                      <rect x="14" y="24" width="10" height="14" rx="2" fill="#334155" stroke="#111827" stroke-width="2"/>
                      <polygon points="32,14 44,17 32,20" fill="#cbd5e1" stroke="#111827" stroke-width="1.5"/>
                    </svg>
                    <div>
                      <strong style="font-size:13px;">3. Cordless Drill</strong>
                      <div class="g3-badge-row"><span class="g3-spec-badge">Needs ≥3.5 V · 1500 mA</span></div>
                    </div>
                  </div>
                  ${drillCycle2Done ? `<span class="g3-spec-badge green">✓ CYCLE 2 DONE</span>` : phase === 2 ? `<span class="g3-spec-badge amber">CYCLE 2: NEEDS 100% LI-ION</span>` : plugged.drill ? `<span class="g3-spec-badge ${stDrl.ok ? "green" : "red"}">${stDrl.text} · UNPLUG</span>` : `<span style="font-size:12px;color:#cbd5e1;">${stDrl.text}</span>`}
                </div>
              </div>
            </div>
          </div>

          <div class="g3-dock">
            <button type="button" class="g3-btn secondary ${hintTgt === "charger" ? "guide-pulse" : ""}" id="r3-charger">🔌 CC/CV CHARGER DOCK</button>
            <button type="button" class="g3-btn ${hintTgt === "ewaste" ? "guide-pulse" : ""}" id="r3-ewaste">♻️ HAZARDOUS E-WASTE BIN</button>
            <button type="button" class="g3-btn secondary" id="r3-trash">🗑️ REGULAR TRASH</button>
            <button type="button" class="g3-btn" id="r3-hint">💡 HINT</button>
          </div>
        `;

        monitorEl.querySelectorAll("[data-src]").forEach((el) => {
          el.addEventListener("click", () => {
            if (busy) return;
            const sId = el.dataset.src;
            if (isUsed(sId)) return;
            selectedSource = selectedSource === sId ? null : sId;
            hintSrc = null;
            hintTgt = null;
            renderR3();
          });
        });

        monitorEl.querySelectorAll("[data-dev]").forEach((el) => {
          el.addEventListener("click", () => {
            if (busy) return;
            const dId = el.dataset.dev;

            if (phase === 1) {
              if (!selectedSource && plugged[dId]) {
                plugged[dId] = null;
                speechEl.textContent = "Unplugged! Try another power source.";
                renderR3();
                return;
              }
              if (selectedSource) {
                if (selectedSource === "dry" && dryPct === 0) return;
                plugged[dId] = selectedSource;
                const v = calcVTerm(selectedSource, dId);
                if (v < DEVICES[dId].minV) {
                  dogImg.src = "assets/chibi/dog_confused.png";
                  opImg.src = "assets/chibi/operator_explain.png";
                  speechEl.textContent = `Voltage collapsed to ${v.toFixed(2)} V! High internal resistance drops V = E - I·r under ${DEVICES[dId].loadMa} mA. Click to unplug and swap!`;
                } else {
                  dogImg.src = "assets/chibi/dog_wow.png";
                  speechEl.textContent = `Stable at ${v.toFixed(2)} V!`;
                }
                selectedSource = null;

                // Check if all 3 are simultaneously stable
                const okLed = plugged.led && calcVTerm(plugged.led, "led") >= DEVICES.led.minV;
                const okSen = plugged.sensor && calcVTerm(plugged.sensor, "sensor") >= DEVICES.sensor.minV;
                const okDrl = plugged.drill && calcVTerm(plugged.drill, "drill") >= DEVICES.drill.minV;
                if (okLed && okSen && okDrl) {
                  busy = true;
                  renderR3();
                  setTimeout(() => {
                    phase = 2;
                    plugged = { led: null, sensor: null, drill: null };
                    dryPct = 0;
                    liionPct = 15;
                    busy = false;
                    opImg.src = "assets/chibi/operator_explain.png";
                    speechEl.textContent = "Shift 1 complete! Dry Cell is 0% DEPLETED and Li-ion is 15% LOW. Recharge Li-ion and recycle the dead Dry Cell!";
                    renderR3();
                  }, 1100);
                  return;
                }
                renderR3();
              }
            } else {
              // Phase 2: only Cordless Drill Cycle 2
              if (dId !== "drill" || drillCycle2Done || !selectedSource) return;
              if (selectedSource !== "liion") {
                dogImg.src = "assets/chibi/dog_confused.png";
                speechEl.textContent = "Only the Rechargeable Li-ion Pack can deliver 1500 mA without sagging!";
                renderR3();
                flashRed("#dev-drill");
              } else if (liionPct < 50) {
                dogImg.src = "assets/chibi/dog_confused.png";
                speechEl.textContent = "Li-ion Pack is at 15%! Dock it on the CC/CV Charger below first.";
                renderR3();
              } else {
                drillCycle2Done = true;
                liionPct = 15;
                selectedSource = null;
                opImg.src = "assets/chibi/operator_proud.png";
                speechEl.textContent = "Drill Cycle 2 complete!";
                renderR3();
              }
            }
          });
        });

        monitorEl.querySelector("#r3-charger").addEventListener("click", () => {
          if (busy || !selectedSource) return;
          if (selectedSource === "dry") {
            dogImg.src = "assets/chibi/dog_confused.png";
            speechEl.textContent = "SAFETY BLOCK! Primary zinc-carbon cells are irreversible—forcing reverse current causes gas buildup, overheating, and leakage!";
            renderR3();
            flashRed("#r3-charger");
          } else if (selectedSource === "liion") {
            if (liionPct >= 100) {
              speechEl.textContent = "Li-ion pack is already at 100%!";
              renderR3();
            } else {
              busy = true;
              speechEl.textContent = "CHARGING... 15% -> 100%";
              liionPct = 100;
              selectedSource = null;
              renderR3();
              setTimeout(() => {
                busy = false;
                opImg.src = "assets/chibi/operator_proud.png";
                speechEl.textContent = "Li-ion recharged to 100%! Now run Cordless Drill Cycle 2.";
                renderR3();
              }, 1100);
            }
          } else {
            speechEl.textContent = "Galvanic lemon cells aren't rechargeable on a CC/CV dock!";
            renderR3();
          }
        });

        monitorEl.querySelector("#r3-ewaste").addEventListener("click", () => {
          if (busy || !selectedSource) return;
          if (selectedSource === "dry" && dryPct === 0) {
            dryRecycled = true;
            selectedSource = null;
            opImg.src = "assets/chibi/operator_proud.png";
            dogImg.src = "assets/chibi/dog_wow.png";
            speechEl.textContent = "DC POWER ENGINEER! ✓ Spent Dry Cell safely recycled in E-Waste!";
            renderR3();
          } else {
            speechEl.textContent = "Only recycle spent primary cells (0% DEPLETED)!";
            renderR3();
          }
        });

        monitorEl.querySelector("#r3-trash").addEventListener("click", () => {
          if (busy || !selectedSource) return;
          dogImg.src = "assets/chibi/dog_confused.png";
          speechEl.textContent = "HAZARD! Batteries contain corrosive chemicals and heavy metals—NEVER throw them in regular trash. Use E-Waste!";
          renderR3();
          flashRed("#r3-trash");
        });

        monitorEl.querySelector("#r3-hint").addEventListener("click", () => {
          if (phase === 1) {
            if (!plugged.led || calcVTerm(plugged.led, "led") < DEVICES.led.minV) {
              hintSrc = "lemon"; hintTgt = "led";
            } else if (!plugged.sensor || calcVTerm(plugged.sensor, "sensor") < DEVICES.sensor.minV) {
              hintSrc = "dry"; hintTgt = "sensor";
            } else {
              hintSrc = "liion"; hintTgt = "drill";
            }
          } else {
            if (!drillCycle2Done) {
              hintSrc = "liion";
              hintTgt = liionPct < 50 ? "charger" : "drill";
            } else if (!dryRecycled) {
              hintSrc = "dry";
              hintTgt = "ewaste";
            }
          }
          clearTimeout(hintTimer);
          hintTimer = setTimeout(() => { hintSrc = null; hintTgt = null; renderR3(); }, 3000);
          renderR3();
        });

        if (allDone) {
          setTimeout(showWin, 1000);
        }
      }
      renderR3();
    }

    startRound1();
  };
})();
