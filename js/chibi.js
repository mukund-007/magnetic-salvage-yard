(function () {
  "use strict";

  if (typeof window.startGame !== "function") {
    window.startGame = function () {
      console.log("startGame called");
    };
  }

  window.startChibi = function () {
    const stage = document.getElementById("stage");
    if (!stage) return;

    const oldWipe = document.getElementById("purple-wipe");
    if (oldWipe) oldWipe.remove();

    let amps = 0;
    let direction = 1; // 1 = normal (N left, S right), -1 = reversed
    let unlockedPlay = false;
    let reactedStrong = false;

    const root = document.createElement("div");
    root.id = "chibi-scene";
    root.innerHTML = `
      <div class="chibi-header">
        <h2 class="chibi-title">ELECTROMAGNET LAB</h2>
        <button type="button" class="chibi-skip-btn" id="chibi-skip-btn">SKIP</button>
      </div>

      <div class="chibi-main-row">
        <div class="chibi-char-col">
          <div class="chibi-dialogue-box" id="chibi-op-speech">Try the current slider and see!</div>
          <img id="chibi-op-img" src="assets/chibi/operator_explain.png" alt="Chibi Operator" />
        </div>

        <div class="chibi-board-card">
          <svg class="chibi-wb-svg" viewBox="0 0 640 260" aria-label="Interactive Electromagnet Whiteboard">
            <!-- Battery -->
            <rect x="36" y="75" width="64" height="90" rx="8" fill="#1e293b" stroke="#0f172a" stroke-width="3"/>
            <rect x="52" y="63" width="32" height="12" rx="3" fill="#f59e0b" stroke="#0f172a" stroke-width="2"/>
            <text x="68" y="112" text-anchor="middle" font-size="16" font-weight="900" fill="#fde047">+</text>
            <text x="68" y="148" text-anchor="middle" font-size="16" font-weight="900" fill="#94a3b8">-</text>

            <!-- Wires -->
            <path d="M 68 63 L 68 42 L 220 42 L 220 110" fill="none" stroke="#b45309" stroke-width="6" stroke-linecap="round"/>
            <path d="M 68 165 L 68 188 L 410 188 L 410 110" fill="none" stroke="#b45309" stroke-width="6" stroke-linecap="round"/>

            <!-- Current Flow Arrows -->
            <g id="wb-flow-arrows">
              <polygon id="wb-arrow-top" points="140,32 162,42 140,52" fill="#ef4444"/>
              <polygon id="wb-arrow-bot" points="260,178 238,188 260,198" fill="#ef4444"/>
            </g>

            <!-- Magnetic Field Loops (0 to 4 pairs) -->
            <g id="wb-field-loops" opacity="0">
              <path d="M 205 100 C 175 45, 455 45, 425 100" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="6 4"/>
              <path d="M 205 130 C 175 185, 455 185, 425 130" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="6 4"/>
              <path id="loop-2a" d="M 205 95 C 145 20, 485 20, 425 95" fill="none" stroke="#0284c7" stroke-width="2.5" stroke-dasharray="6 4" opacity="0"/>
              <path id="loop-2b" d="M 205 135 C 145 210, 485 210, 425 135" fill="none" stroke="#0284c7" stroke-width="2.5" stroke-dasharray="6 4" opacity="0"/>
              <path id="loop-3a" d="M 205 90 C 120 4, 510 4, 425 90" fill="none" stroke="#0369a1" stroke-width="2" stroke-dasharray="5 4" opacity="0"/>
              <path id="loop-3b" d="M 205 140 C 120 226, 510 226, 425 140" fill="none" stroke="#0369a1" stroke-width="2" stroke-dasharray="5 4" opacity="0"/>
            </g>

            <!-- Iron Nail Core -->
            <rect x="195" y="102" width="240" height="26" rx="6" fill="#64748b" stroke="#0f172a" stroke-width="3"/>
            <polygon points="435,104 458,115 435,126" fill="#475569" stroke="#0f172a" stroke-width="2"/>

            <!-- Coil Windings -->
            <path id="wb-coil" d="M 220 96 C 220 76, 244 76, 244 134 C 244 154, 260 154, 260 96 C 260 76, 284 76, 284 134 C 284 154, 300 154, 300 96 C 300 76, 324 76, 324 134 C 324 154, 340 154, 340 96 C 340 76, 364 76, 364 134 C 364 154, 380 154, 380 96 C 380 76, 404 76, 404 134"
                  fill="none" stroke="#d97706" stroke-width="7" stroke-linecap="round"/>

            <!-- N / S Pole Labels -->
            <text id="wb-pole-left" x="182" y="121" text-anchor="end" font-size="20" font-weight="900" fill="#ef4444" opacity="0">N</text>
            <text id="wb-pole-right" x="466" y="121" text-anchor="start" font-size="20" font-weight="900" fill="#2563eb" opacity="0">S</text>

            <!-- Small Compass -->
            <g transform="translate(555, 115)">
              <circle cx="0" cy="0" r="38" fill="#fef3c7" stroke="#0f172a" stroke-width="3.5"/>
              <text x="0" y="-24" text-anchor="middle" font-size="11" font-weight="900" fill="#0f172a">N</text>
              <g id="wb-compass-needle" transform="rotate(0)">
                <polygon points="0,-24 5,0 -5,0" fill="#ef4444" stroke="#0f172a" stroke-width="1"/>
                <polygon points="0,24 5,0 -5,0" fill="#38bdf8" stroke="#0f172a" stroke-width="1"/>
                <circle cx="0" cy="0" r="3.5" fill="#fbbf24" stroke="#0f172a" stroke-width="1"/>
              </g>
            </g>

            <!-- 8 Paperclips / Bolts underneath -->
            <g id="wb-paperclips">
              <rect class="paperclip" data-idx="0" x="215" y="218" width="16" height="7" rx="3" fill="#94a3b8" stroke="#0f172a" stroke-width="1.5"/>
              <rect class="paperclip" data-idx="1" x="242" y="222" width="16" height="7" rx="3" fill="#94a3b8" stroke="#0f172a" stroke-width="1.5"/>
              <rect class="paperclip" data-idx="2" x="270" y="216" width="16" height="7" rx="3" fill="#94a3b8" stroke="#0f172a" stroke-width="1.5"/>
              <rect class="paperclip" data-idx="3" x="298" y="221" width="16" height="7" rx="3" fill="#94a3b8" stroke="#0f172a" stroke-width="1.5"/>
              <rect class="paperclip" data-idx="4" x="326" y="217" width="16" height="7" rx="3" fill="#94a3b8" stroke="#0f172a" stroke-width="1.5"/>
              <rect class="paperclip" data-idx="5" x="354" y="223" width="16" height="7" rx="3" fill="#94a3b8" stroke="#0f172a" stroke-width="1.5"/>
              <rect class="paperclip" data-idx="6" x="382" y="218" width="16" height="7" rx="3" fill="#94a3b8" stroke="#0f172a" stroke-width="1.5"/>
              <rect class="paperclip" data-idx="7" x="408" y="220" width="16" height="7" rx="3" fill="#94a3b8" stroke="#0f172a" stroke-width="1.5"/>
            </g>
          </svg>

          <div class="chibi-controls-bar">
            <div class="chibi-slider-group">
              <label class="chibi-slider-label" for="chibi-current-slider">CURRENT</label>
              <input id="chibi-current-slider" class="chibi-current-slider" type="range" min="0" max="10" step="1" value="0" />
              <span id="chibi-amps-readout" class="chibi-amps-readout">0 A</span>
            </div>
            <button type="button" class="chibi-btn chibi-btn-reverse" id="chibi-reverse-btn">REVERSE DIRECTION</button>
            <button type="button" class="chibi-btn chibi-btn-play" id="chibi-play-btn" disabled>PLAY GAME</button>
          </div>
        </div>

        <div class="chibi-char-col">
          <div class="chibi-dialogue-box" id="chibi-dog-speech">Wait—how can electricity pick up metal?</div>
          <img id="chibi-dog-img" src="assets/chibi/dog_confused.png" alt="Chibi Dog" />
        </div>
      </div>
    `;

    stage.appendChild(root);

    const slider = root.querySelector("#chibi-current-slider");
    const readout = root.querySelector("#chibi-amps-readout");
    const reverseBtn = root.querySelector("#chibi-reverse-btn");
    const playBtn = root.querySelector("#chibi-play-btn");
    const skipBtn = root.querySelector("#chibi-skip-btn");

    const opSpeech = root.querySelector("#chibi-op-speech");
    const opImg = root.querySelector("#chibi-op-img");
    const dogImg = root.querySelector("#chibi-dog-img");

    const coil = root.querySelector("#wb-coil");
    const loopsGroup = root.querySelector("#wb-field-loops");
    const loop2a = root.querySelector("#loop-2a");
    const loop2b = root.querySelector("#loop-2b");
    const loop3a = root.querySelector("#loop-3a");
    const loop3b = root.querySelector("#loop-3b");
    const poleLeft = root.querySelector("#wb-pole-left");
    const poleRight = root.querySelector("#wb-pole-right");
    const needle = root.querySelector("#wb-compass-needle");
    const arrowTop = root.querySelector("#wb-arrow-top");
    const arrowBot = root.querySelector("#wb-arrow-bot");
    const clips = root.querySelectorAll(".paperclip");

    function updateBoard() {
      readout.textContent = `${amps} A`;

      // Coil glow
      const glowPx = amps * 1.4;
      coil.style.filter = amps > 0 ? `drop-shadow(0 0 ${glowPx}px #f59e0b)` : "none";

      // Field loops & N/S poles
      loopsGroup.setAttribute("opacity", amps > 0 ? "1" : "0");
      loop2a.setAttribute("opacity", amps >= 4 ? "1" : "0");
      loop2b.setAttribute("opacity", amps >= 4 ? "1" : "0");
      loop3a.setAttribute("opacity", amps >= 8 ? "1" : "0");
      loop3b.setAttribute("opacity", amps >= 8 ? "1" : "0");

      poleLeft.setAttribute("opacity", amps > 0 ? "1" : "0");
      poleRight.setAttribute("opacity", amps > 0 ? "1" : "0");
      poleLeft.textContent = direction === 1 ? "N" : "S";
      poleLeft.setAttribute("fill", direction === 1 ? "#ef4444" : "#2563eb");
      poleRight.textContent = direction === 1 ? "S" : "N";
      poleRight.setAttribute("fill", direction === 1 ? "#2563eb" : "#ef4444");

      // Flow arrows
      if (direction === 1) {
        arrowTop.setAttribute("points", "140,32 162,42 140,52");
        arrowBot.setAttribute("points", "260,178 238,188 260,198");
      } else {
        arrowTop.setAttribute("points", "162,32 140,42 162,52");
        arrowBot.setAttribute("points", "238,178 260,188 238,198");
      }

      // Compass deflection
      const angle = direction * (amps / 10) * 75;
      needle.setAttribute("transform", `rotate(${angle.toFixed(1)})`);

      // Paperclips lifted onto nail (0 to 8)
      const liftedCount = Math.round((amps / 10) * 8);
      clips.forEach((clip, idx) => {
        if (idx < liftedCount) {
          clip.style.transform = "translateY(-88px)";
        } else {
          clip.style.transform = "translateY(0px)";
        }
      });
    }

    slider.addEventListener("input", () => {
      amps = Number(slider.value);
      if (amps > 0 && !unlockedPlay) {
        unlockedPlay = true;
        playBtn.disabled = false;
      }
      if (amps >= 5 && !reactedStrong) {
        reactedStrong = true;
        opSpeech.textContent = "More current = stronger magnet!";
        opImg.src = "assets/chibi/operator_proud.png";
        dogImg.src = "assets/chibi/dog_wow.png";
      }
      updateBoard();
    });

    reverseBtn.addEventListener("click", () => {
      direction *= -1;
      opSpeech.textContent = "Reversing current flips the N/S poles—but iron still sticks!";
      opImg.src = "assets/chibi/operator_explain.png";
      dogImg.src = "assets/chibi/dog_proud.png";
      updateBoard();
    });

    function exitChibi() {
      root.remove();
      window.startGame();
    }

    playBtn.addEventListener("click", exitChibi);
    skipBtn.addEventListener("click", exitChibi);

    updateBoard();
  };
})();
