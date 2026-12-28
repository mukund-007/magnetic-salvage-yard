(function () {
  "use strict";

  if (typeof window.startLvl2Game !== "function") {
    window.startLvl2Game = function () {
      console.log("startLvl2Game called");
    };
  }

  window.startLvl2Lab = function () {
    const stage = document.getElementById("stage");
    if (!stage) return;

    const old = document.getElementById("lvl2-lab");
    if (old) old.remove();

    let material = "copper"; // copper | nichrome
    let shape = "thick";     // thick | thin
    let amps = 0;
    let temp = 25;
    let unlocked = false;
    let warnedCopper = false;
    let reactedHot = false;
    let rafId = null;

    const root = document.createElement("div");
    root.id = "lvl2-lab";
    root.innerHTML = `
      <div class="l2-header">
        <h2 class="l2-title">RESISTANCE & HEATING LAB</h2>
        <button type="button" class="l2-skip-btn" id="l2-skip-btn">SKIP</button>
      </div>

      <div class="l2-main">
        <div class="l2-char-col">
          <div class="l2-speech" id="l2-op-speech">Compare Copper and Nichrome with the current slider!</div>
          <img id="l2-op-img" src="assets/chibi/operator_explain.png" alt="Chibi Operator" />
        </div>

        <div class="l2-board">
          <svg class="l2-wb-svg" viewBox="0 0 640 250" aria-label="Resistance Heating Circuit">
            <!-- Battery -->
            <rect x="34" y="75" width="60" height="90" rx="8" fill="#1e293b" stroke="#111827" stroke-width="3"/>
            <text x="64" y="112" text-anchor="middle" font-size="16" font-weight="900" fill="#fde047">+</text>
            <text x="64" y="148" text-anchor="middle" font-size="16" font-weight="900" fill="#94a3b8">-</text>

            <!-- Circuit Wires -->
            <path d="M 64 75 L 64 42 L 200 42 L 200 115" fill="none" stroke="#b45309" stroke-width="6" stroke-linecap="round"/>
            <path d="M 64 165 L 64 195 L 430 195 L 430 115" fill="none" stroke="#b45309" stroke-width="6" stroke-linecap="round"/>

            <!-- Test Wire Coil -->
            <path id="l2-coil" d="M 200 115 C 215 80, 235 80, 250 115 C 265 150, 285 150, 300 115 C 315 80, 335 80, 350 115 C 365 150, 385 150, 400 115 C 410 92, 422 92, 430 115"
                  fill="none" stroke="#d97706" stroke-width="10" stroke-linecap="round"/>

            <!-- Drifting Electron Dots -->
            <g id="l2-electrons"></g>

            <!-- Live Thermometer (25°C to 800°C) -->
            <g transform="translate(545, 30)">
              <rect x="-14" y="0" width="28" height="155" rx="14" fill="#f1f5f9" stroke="#111827" stroke-width="3"/>
              <rect id="l2-therm-fill" x="-7" y="140" width="14" height="10" rx="6" fill="#ef4444"/>
              <circle cx="0" cy="165" r="20" fill="#ef4444" stroke="#111827" stroke-width="3"/>
              <text id="l2-temp-text" x="0" y="205" text-anchor="middle" font-size="16" font-weight="900" fill="#111827">25°C</text>
            </g>
          </svg>

          <div class="l2-controls">
            <div class="l2-toggle-row">
              <div>
                <button type="button" class="l2-toggle-btn active" id="l2-mat-copper">COPPER (Low R)</button>
                <button type="button" class="l2-toggle-btn" id="l2-mat-nichrome">NICHROME (High R)</button>
              </div>
              <div>
                <button type="button" class="l2-toggle-btn active" id="l2-shp-thick">THICK & SHORT</button>
                <button type="button" class="l2-toggle-btn" id="l2-shp-thin">THIN & LONG</button>
              </div>
            </div>

            <div class="l2-slider-row">
              <strong>CURRENT</strong>
              <input type="range" class="l2-slider" id="l2-slider" min="0" max="10" step="1" value="0" />
              <span class="l2-amps" id="l2-amps">0 A</span>
              <button type="button" class="l2-play-btn" id="l2-play-btn" disabled>PLAY WORKSHOP →</button>
            </div>
          </div>
        </div>

        <div class="l2-char-col">
          <div class="l2-speech" id="l2-dog-speech">Let's test which wire heats up!</div>
          <img id="l2-dog-img" src="assets/chibi/dog_proud.png" alt="Chibi Dog" />
        </div>
      </div>
    `;
    stage.appendChild(root);

    const coil = root.querySelector("#l2-coil");
    const electronsGroup = root.querySelector("#l2-electrons");
    const thermFill = root.querySelector("#l2-therm-fill");
    const tempText = root.querySelector("#l2-temp-text");
    const slider = root.querySelector("#l2-slider");
    const ampsEl = root.querySelector("#l2-amps");
    const playBtn = root.querySelector("#l2-play-btn");
    const skipBtn = root.querySelector("#l2-skip-btn");

    const opSpeech = root.querySelector("#l2-op-speech");
    const dogSpeech = root.querySelector("#l2-dog-speech");
    const opImg = root.querySelector("#l2-op-img");
    const dogImg = root.querySelector("#l2-dog-img");

    const matCopper = root.querySelector("#l2-mat-copper");
    const matNichrome = root.querySelector("#l2-mat-nichrome");
    const shpThick = root.querySelector("#l2-shp-thick");
    const shpThin = root.querySelector("#l2-shp-thin");

    const electrons = Array.from({ length: 8 }, (_, i) => {
      const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      c.setAttribute("r", "4");
      c.setAttribute("fill", "#38bdf8");
      electronsGroup.appendChild(c);
      return { el: c, t: i / 8 };
    });

    function getResistance() {
      const base = material === "nichrome" ? 4.5 : 0.25;
      const mult = shape === "thin" ? 2.0 : 1.0;
      return base * mult;
    }

    matCopper.addEventListener("click", () => {
      material = "copper";
      matCopper.classList.add("active");
      matNichrome.classList.remove("active");
    });
    matNichrome.addEventListener("click", () => {
      material = "nichrome";
      matNichrome.classList.add("active");
      matCopper.classList.remove("active");
    });
    shpThick.addEventListener("click", () => {
      shape = "thick";
      shpThick.classList.add("active");
      shpThin.classList.remove("active");
    });
    shpThin.addEventListener("click", () => {
      shape = "thin";
      shpThin.classList.add("active");
      shpThick.classList.remove("active");
    });

    slider.addEventListener("input", () => {
      amps = Number(slider.value);
      ampsEl.textContent = `${amps} A`;
      if (material === "copper" && amps >= 6 && !warnedCopper) {
        warnedCopper = true;
        dogImg.src = "assets/chibi/dog_confused.png";
        dogSpeech.textContent = "Wait... why isn't Copper getting hot?";
        opImg.src = "assets/chibi/operator_explain.png";
        opSpeech.textContent = "Copper has very low resistance! Try switching to Nichrome.";
      }
    });

    function exitLab() {
      cancelAnimationFrame(rafId);
      root.remove();
      window.startLvl2Game();
    }
    playBtn.addEventListener("click", exitLab);
    skipBtn.addEventListener("click", exitLab);

    let last = performance.now();
    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const R = getResistance();
      const targetTemp = Math.min(800, 25 + amps * amps * R * 1.1);
      temp += (targetTemp - temp) * Math.min(1, dt * 2.2);

      // Update thermometer
      const pct = Math.max(0, Math.min(1, (temp - 25) / 775));
      const fillH = 10 + pct * 135;
      thermFill.setAttribute("y", (150 - fillH).toFixed(1));
      thermFill.setAttribute("height", fillH.toFixed(1));
      tempText.textContent = `${Math.round(temp)}°C`;

      // Update coil width & glow
      coil.setAttribute("stroke-width", shape === "thin" ? "6" : "12");
      if (temp > 500) {
        coil.setAttribute("stroke", "#fde047");
        coil.style.filter = "drop-shadow(0 0 14px #f97316)";
      } else if (temp > 250) {
        coil.setAttribute("stroke", "#ef4444");
        coil.style.filter = "drop-shadow(0 0 8px #ef4444)";
      } else {
        coil.setAttribute("stroke", material === "copper" ? "#d97706" : "#64748b");
        coil.style.filter = "none";
      }

      if (material === "nichrome" && temp > 300) {
        if (!unlocked) {
          unlocked = true;
          playBtn.disabled = false;
        }
        if (!reactedHot) {
          reactedHot = true;
          dogImg.src = "assets/chibi/dog_wow.png";
          dogSpeech.textContent = "WHOA! It's glowing red-hot!";
          opImg.src = "assets/chibi/operator_proud.png";
          opSpeech.textContent = "High resistance turns electric energy into heat—that's the heating effect!";
        }
      }

      // Animate electrons
      const speed = (amps / 10) * (material === "copper" ? 0.65 : 0.25);
      electrons.forEach((e) => {
        e.t = (e.t + speed * dt) % 1;
        const x = 200 + e.t * 230;
        const jitter = material === "nichrome" && amps > 0 ? (Math.random() - 0.5) * 6 : 0;
        const y = 115 + Math.sin(e.t * Math.PI * 8) * 20 + jitter;
        e.el.setAttribute("cx", x.toFixed(1));
        e.el.setAttribute("cy", y.toFixed(1));
        e.el.setAttribute("opacity", amps > 0 ? "1" : "0.25");
      });

      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
  };
})();
