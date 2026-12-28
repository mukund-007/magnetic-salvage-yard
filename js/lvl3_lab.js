(function () {
  "use strict";

  const POTENTIALS = { cu: 0.34, fe: -0.16, zn: -0.56, al: -0.41 };
  const SYMBOLS = { cu: "Cu", fe: "Fe", zn: "Zn", al: "Al" };
  const NAMES = { cu: "Copper (Cu)", fe: "Iron (Fe)", zn: "Zinc (Zn)", al: "Aluminium (Al)" };

  window.startLvl3Lab = function () {
    const stage = document.getElementById("stage");
    if (!stage) return;

    const old = document.getElementById("lvl3-lab");
    if (old) old.remove();

    let activeTab = "galvanic";
    let eA = "cu";
    let eB = "cu";
    let elec = "citric";
    let cells = 2;
    let ledForward = false;
    let unlocked = false;
    const inspected = { carbon: false, paste: false, zinc: false };

    const root = document.createElement("div");
    root.id = "lvl3-lab";
    root.innerHTML = `
      <div class="g3-top">
        <div class="g3-portraits">
          <img class="g3-portrait" id="l3-op-img" src="assets/chibi/operator_explain.png" alt="Operator" />
          <img class="g3-portrait" id="l3-dog-img" src="assets/chibi/dog_confused.png" alt="Dog" />
          <div class="g3-speech" id="l3-speech">0.00 V! Two identical metals have zero reactivity difference — change Electrode B to Zinc (Zn)!</div>
        </div>
        <button type="button" class="g3-btn secondary" id="l3-skip-btn">SKIP</button>
      </div>
      <div class="g3-monitor" id="l3-monitor"></div>
    `;
    stage.appendChild(root);

    const speechEl = root.querySelector("#l3-speech");
    const monitorEl = root.querySelector("#l3-monitor");
    const opImg = root.querySelector("#l3-op-img");
    const dogImg = root.querySelector("#l3-dog-img");

    function exitLab() {
      root.remove();
      if (typeof window.startLvl3Game === "function") {
        window.startLvl3Game();
      }
    }

    root.querySelector("#l3-skip-btn").addEventListener("click", exitLab);

    function calcVoltage() {
      if (elec === "distilled" || eA === eB) return 0;
      return Math.abs(POTENTIALS[eA] - POTENTIALS[eB]) * cells;
    }

    function render() {
      const v = calcVoltage();
      const lit = v >= 2.0 && ledForward;
      const step1Done = eA !== eB && v > 0;
      const step2Done = v >= 2.0;
      const step3Done = lit;

      if (lit && !unlocked) {
        unlocked = true;
      }

      if (activeTab === "galvanic") {
        if (elec === "distilled") {
          dogImg.src = "assets/chibi/dog_confused.png";
          speechEl.textContent = "0.00 V! Pure distilled water has no free ions to conduct charge inside the cell!";
        } else if (!step1Done) {
          dogImg.src = "assets/chibi/dog_confused.png";
          speechEl.textContent = "0.00 V! Two identical metals have zero reactivity difference — change Electrode B to Zinc (Zn)!";
        } else if (!step2Done) {
          opImg.src = "assets/chibi/operator_explain.png";
          const maxPairV = Math.abs(POTENTIALS[eA] - POTENTIALS[eB]) * 4;
          if (maxPairV < 2.0) {
            speechEl.textContent = `Even 4 cells of that pair only give ${maxPairV.toFixed(2)} V — switch to Copper (Cu) + Zinc (Zn) for higher voltage!`;
          } else {
            speechEl.textContent = `Close! ${v.toFixed(2)} V is below the Red LED's 2.00 V threshold — tap + to stack another cell in series!`;
          }
        } else if (!step3Done) {
          dogImg.src = "assets/chibi/dog_confused.png";
          speechEl.textContent = `${v.toFixed(2)} V and STILL dark?! An LED is a one-way diode — tap FLIP LED so Long (+) matches (+)!`;
        } else {
          opImg.src = "assets/chibi/operator_proud.png";
          dogImg.src = "assets/chibi/dog_wow.png";
          speechEl.textContent = "Nice! You built a working galvanic cell stack! Test Distilled Water or the Dry Cell Cutaway, or click START DC BENCH → when ready.";
        }
      }

      const aIsPos = POTENTIALS[eA] >= POTENTIALS[eB];
      const lblA = `${SYMBOLS[eA]} (${aIsPos ? "+" : "-"})`;
      const lblB = `${SYMBOLS[eB]} (${aIsPos ? "-" : "+"})`;
      const maxPairV = Math.abs(POTENTIALS[eA] - POTENTIALS[eB]) * 4;
      const pulseTarget = !step1Done ? "b" : !step2Done ? (maxPairV < 2.0 ? "b" : "inc") : !step3Done ? "flip" : "start";

      const beakersSvg = Array.from({ length: cells }, (_, i) => {
        const bx = 36 + i * 94;
        const seriesWire = i < cells - 1
          ? `<path d="M ${bx + 54} 42 L ${bx + 54} 26 L ${bx + 108} 26 L ${bx + 108} 42" fill="none" stroke="${lit ? "#FFD600" : "#94a3b8"}" stroke-width="4" class="${lit ? "l3-wire-flow" : ""}"/>`
          : "";
        return `
          <g>
            ${seriesWire}
            <g transform="translate(${bx}, 50)">
              <rect x="0" y="0" width="74" height="96" rx="8" fill="#e0f2fe" fill-opacity="0.35" stroke="#ffffff" stroke-width="3"/>
              <rect x="4" y="28" width="66" height="64" rx="4" fill="${elec === "distilled" ? "#bae6fd" : elec === "citric" ? "#fde047" : "#7dd3fc"}" opacity="0.72"/>
              <rect x="12" y="-10" width="12" height="66" rx="3" fill="#d97706" stroke="#111827" stroke-width="2"/>
              <rect x="50" y="-10" width="12" height="66" rx="3" fill="#94a3b8" stroke="#111827" stroke-width="2"/>
              <text x="18" y="-16" text-anchor="middle" font-size="11" font-weight="900" fill="#FFFFFF">${lblA}</text>
              <text x="56" y="-16" text-anchor="middle" font-size="11" font-weight="900" fill="#FFFFFF">${lblB}</text>
            </g>
          </g>
        `;
      }).join("");

      const lastBx = 36 + (cells - 1) * 94 + 56;
      const vPct = Math.min(100, (v / 2.0) * 100);

      const bodyHtml = activeTab === "galvanic"
        ? `
          <div class="g3-playfield">
            <svg width="690" height="225" viewBox="0 0 690 225">
              <!-- Outer Closed Loop Wires -->
              <path d="M 54 40 L 54 14 L 595 14 L 595 78" fill="none" stroke="${lit ? "#FFD600" : "#94a3b8"}" stroke-width="4" class="${lit ? "l3-wire-flow" : ""}"/>
              <path d="M ${lastBx} 40 L ${lastBx} 188 L 615 188 L 615 140" fill="none" stroke="${lit ? "#FFD600" : "#94a3b8"}" stroke-width="4" class="${lit ? "l3-wire-flow" : ""}"/>
              ${beakersSvg}

              <!-- Voltmeter with Red (+) and Black (-) Leads -->
              <line x1="455" y1="14" x2="455" y2="34" stroke="#ef4444" stroke-width="3"/>
              <line x1="515" y1="188" x2="515" y2="112" stroke="#111827" stroke-width="3"/>
              <rect x="425" y="34" width="128" height="78" rx="10" fill="#0F172A" stroke="#111827" stroke-width="3"/>
              <text x="489" y="66" text-anchor="middle" font-size="22" font-weight="900" fill="#FFD600">${v.toFixed(2)} V</text>
              <rect x="437" y="76" width="104" height="10" rx="5" fill="#334155"/>
              <rect x="437" y="76" width="${(vPct * 1.04).toFixed(1)}" height="10" rx="5" fill="${v >= 2.0 ? "#22c55e" : "#f59e0b"}"/>
              <text x="489" y="102" text-anchor="middle" font-size="10" font-weight="900" fill="#cbd5e1">${v.toFixed(2)} V / 2.00 V NEEDED</text>

              <!-- Red Signal LED -->
              <g transform="translate(605, 102)">
                ${lit ? `<circle cx="0" cy="0" r="34" fill="#ef4444" opacity="0.35"/>` : ""}
                <circle cx="0" cy="0" r="22" fill="#ef4444" opacity="${lit ? "1" : "0.22"}" stroke="#111827" stroke-width="3"/>
                <line x1="-10" y1="22" x2="-10" y2="${ledForward ? 56 : 38}" stroke="#cbd5e1" stroke-width="4"/>
                <line x1="10" y1="22" x2="10" y2="${ledForward ? 38 : 56}" stroke="#cbd5e1" stroke-width="4"/>
                <text x="-18" y="${ledForward ? 70 : 52}" text-anchor="middle" font-size="10" font-weight="900" fill="#FFFFFF">${ledForward ? "Long (+)" : "Short (-)"}</text>
                <text x="20" y="${ledForward ? 52 : 70}" text-anchor="middle" font-size="10" font-weight="900" fill="#FFFFFF">${ledForward ? "Short (-)" : "Long (+)"}</text>
              </g>
            </svg>
          </div>
          <div class="g3-dock">
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;">
              <div class="l3-ctrl-col">
                <span class="l3-micro-label">ELECTRODE A</span>
                <select id="l3-a" class="g3-btn secondary">${Object.keys(NAMES).map((k) => `<option value="${k}" ${eA === k ? "selected" : ""}>${NAMES[k]}</option>`).join("")}</select>
              </div>
              <div class="l3-ctrl-col">
                <span class="l3-micro-label">ELECTRODE B</span>
                <select id="l3-b" class="g3-btn secondary ${pulseTarget === "b" ? "guide-pulse" : ""}">${Object.keys(NAMES).map((k) => `<option value="${k}" ${eB === k ? "selected" : ""}>${NAMES[k]}</option>`).join("")}</select>
              </div>
              <div class="l3-ctrl-col">
                <span class="l3-micro-label">ELECTROLYTE</span>
                <select id="l3-el" class="g3-btn secondary">
                  <option value="citric" ${elec === "citric" ? "selected" : ""}>Citric Acid</option>
                  <option value="salt" ${elec === "salt" ? "selected" : ""}>Saltwater</option>
                  <option value="distilled" ${elec === "distilled" ? "selected" : ""}>Distilled Water</option>
                </select>
              </div>
              <div class="l3-ctrl-col">
                <span class="l3-micro-label">SERIES CELLS</span>
                <div style="display:flex;gap:4px;align-items:center;">
                  <button type="button" class="g3-btn secondary" id="l3-dec">-</button>
                  <span class="g3-pill">${cells}</span>
                  <button type="button" class="g3-btn secondary ${pulseTarget === "inc" ? "guide-pulse" : ""}" id="l3-inc">+</button>
                </div>
              </div>
              <div class="l3-ctrl-col">
                <span class="l3-micro-label">DIODE</span>
                <button type="button" class="g3-btn secondary ${pulseTarget === "flip" ? "guide-pulse" : ""}" id="l3-flip">FLIP LED</button>
              </div>
            </div>
            <button type="button" class="g3-btn ${pulseTarget === "start" ? "guide-pulse" : ""}" id="l3-start-btn" ${unlocked ? "" : "disabled"}>START DC BENCH →</button>
          </div>
        `
        : `
          <div class="g3-playfield" style="flex-direction:column;gap:10px;">
            <div class="g3-pill">Tap each pulsing hotspot (${Object.values(inspected).filter(Boolean).length} / 3) to inspect inside a 1.5 V Zinc-Carbon Dry Cell!</div>
            <div style="display:flex;gap:24px;align-items:center;">
              <svg width="240" height="190" viewBox="0 0 260 220">
                <rect x="70" y="20" width="120" height="180" rx="14" fill="#64748b" stroke="#111827" stroke-width="4"/>
                <rect x="82" y="34" width="96" height="154" rx="8" fill="#cbd5e1"/>
                <rect x="118" y="8" width="24" height="16" rx="4" fill="#f59e0b" stroke="#111827" stroke-width="3"/>
                <rect x="122" y="24" width="16" height="150" fill="#1e293b"/>
              </svg>
              <div style="display:flex;flex-direction:column;gap:10px;">
                <button type="button" class="g3-btn secondary ${inspected.carbon ? "active" : "guide-pulse"}" id="hs-carbon">${inspected.carbon ? "✓ " : ""}1. Carbon Rod (+)</button>
                <button type="button" class="g3-btn secondary ${inspected.paste ? "active" : "guide-pulse"}" id="hs-paste">${inspected.paste ? "✓ " : ""}2. Moist NH4Cl Paste</button>
                <button type="button" class="g3-btn secondary ${inspected.zinc ? "active" : "guide-pulse"}" id="hs-zinc">${inspected.zinc ? "✓ " : ""}3. Zinc Casing (-)</button>
              </div>
            </div>
          </div>
          <div class="g3-dock">
            <span class="g3-pill">Primary dry cells are single-use (irreversible)</span>
            <button type="button" class="g3-btn" id="l3-start-btn" ${unlocked ? "" : "disabled"}>START DC BENCH →</button>
          </div>
        `;

      monitorEl.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 20px 0;gap:10px;flex-wrap:wrap;">
          <div style="display:flex;gap:8px;">
            <button type="button" class="g3-btn secondary ${activeTab === "galvanic" ? "active" : ""}" id="tab-gal">GALVANIC CELL BENCH</button>
            <button type="button" class="g3-btn secondary ${activeTab === "drycell" ? "active" : ""}" id="tab-dry">DRY CELL CUTAWAY</button>
          </div>
          <div class="l3-steps-bar">
            <span class="l3-step-pill ${step1Done ? "done" : "active"}">${step1Done ? "✓ " : ""}1. Different Metals</span>
            <span class="l3-step-pill ${step2Done ? "done" : step1Done ? "active" : ""}">${step2Done ? "✓ " : ""}2. Reach 2.00 V</span>
            <span class="l3-step-pill ${step3Done ? "done" : step2Done ? "active" : ""}">${step3Done ? "✓ LAB COMPLETE!" : "3. Match LED Polarity"}</span>
          </div>
        </div>
        ${bodyHtml}
      `;

      monitorEl.querySelector("#tab-gal").addEventListener("click", () => { activeTab = "galvanic"; render(); });
      monitorEl.querySelector("#tab-dry").addEventListener("click", () => { activeTab = "drycell"; render(); });
      monitorEl.querySelector("#l3-start-btn").addEventListener("click", exitLab);

      if (activeTab === "galvanic") {
        monitorEl.querySelector("#l3-a").addEventListener("change", (e) => { eA = e.target.value; render(); });
        monitorEl.querySelector("#l3-b").addEventListener("change", (e) => { eB = e.target.value; render(); });
        monitorEl.querySelector("#l3-el").addEventListener("change", (e) => { elec = e.target.value; render(); });
        monitorEl.querySelector("#l3-dec").addEventListener("click", () => { cells = Math.max(1, cells - 1); render(); });
        monitorEl.querySelector("#l3-inc").addEventListener("click", () => { cells = Math.min(4, cells + 1); render(); });
        monitorEl.querySelector("#l3-flip").addEventListener("click", () => { ledForward = !ledForward; render(); });
      } else {
        monitorEl.querySelector("#hs-carbon").addEventListener("click", () => {
          inspected.carbon = true;
          speechEl.textContent = "Carbon Rod (+): Central graphite rod with metal cap acts as the positive terminal.";
          render();
        });
        monitorEl.querySelector("#hs-paste").addEventListener("click", () => {
          inspected.paste = true;
          speechEl.textContent = "Moist NH4Cl Paste: Non-spillable ionic electrolyte—single-use chemical reaction!";
          render();
        });
        monitorEl.querySelector("#hs-zinc").addEventListener("click", () => {
          inspected.zinc = true;
          speechEl.textContent = "Zinc Casing (-): Outer zinc container oxidizes to supply electrons as the negative terminal.";
          render();
        });
      }
    }

    render();
  };
})();
