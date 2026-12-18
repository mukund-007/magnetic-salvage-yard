/**
 * Comic-book speech bubbles & Scene 5 Chibi Exposition.
 */
window.SalvageDialogue = (function () {
  "use strict";

  let activeTimer = null;

  function clearBubble() {
    if (activeTimer) {
      clearTimeout(activeTimer);
      activeTimer = null;
    }
    const layer = document.getElementById("speech-layer");
    if (layer) layer.innerHTML = "";
  }

  function showBubble({ text, xPct, yPct }) {
    clearBubble();
    const layer = document.getElementById("speech-layer");
    if (!layer) return Promise.resolve();

    return new Promise((resolve) => {
      const bubble = document.createElement("div");
      bubble.className = "speech-bubble";
      bubble.textContent = text;
      bubble.style.left = `${xPct}%`;
      bubble.style.top = `${yPct}%`;

      let done = false;
      function finish() {
        if (done) return;
        done = true;
        clearBubble();
        resolve();
      }

      bubble.addEventListener("click", finish);
      layer.appendChild(bubble);

      const duration = Math.max(2200, text.length * 65);
      activeTimer = setTimeout(finish, duration);
    });
  }

  function getWhiteboardSvg(stepIndex) {
    if (stepIndex === 0) {
      return `
        <svg class="chibi-wb-svg" viewBox="0 0 600 220" aria-label="Wire with current and compass">
          <line x1="80" y1="80" x2="520" y2="80" stroke="#b45309" stroke-width="10" stroke-linecap="round"/>
          <polygon points="330,65 365,80 330,95" fill="#ef4444"/>
          <text x="270" y="55" font-size="18" font-weight="900" fill="#dc2626">CURRENT (I)</text>
          <circle cx="300" cy="155" r="42" fill="#fef3c7" stroke="#1e293b" stroke-width="4"/>
          <text x="294" y="128" font-size="14" font-weight="900" fill="#1e293b">N</text>
          <g transform="rotate(35 300 155)">
            <polygon points="300,125 306,155 294,155" fill="#ef4444"/>
            <polygon points="300,185 306,155 294,155" fill="#38bdf8"/>
          </g>
        </svg>
      `;
    }
    if (stepIndex === 1) {
      return `
        <svg class="chibi-wb-svg" viewBox="0 0 600 220" aria-label="Wire wound into a coil">
          <path d="M 90 110 L 170 110 C 170 60, 215 60, 215 110 C 215 160, 245 160, 245 110 C 245 60, 290 60, 290 110 C 290 160, 320 160, 320 110 C 320 60, 365 60, 365 110 C 365 160, 395 160, 395 110 L 510 110"
                fill="none" stroke="#b45309" stroke-width="9" stroke-linecap="round"/>
          <polygon points="125,98 150,110 125,122" fill="#ef4444"/>
          <polygon points="455,98 480,110 455,122" fill="#ef4444"/>
          <text x="235" y="45" font-size="18" font-weight="900" fill="#0284c7">COIL = STRONGER FIELD</text>
        </svg>
      `;
    }
    return `
      <svg class="chibi-wb-svg" viewBox="0 0 600 220" aria-label="Electromagnet with iron core and N to S field loops">
        <rect x="195" y="88" width="210" height="44" rx="8" fill="#64748b" stroke="#0f172a" stroke-width="3"/>
        <text x="172" y="116" font-size="20" font-weight="900" fill="#ef4444">N</text>
        <text x="415" y="116" font-size="20" font-weight="900" fill="#2563eb">S</text>
        <path d="M 210 88 C 210 55, 245 55, 245 132 M 255 88 C 255 55, 290 55, 290 132 M 300 88 C 300 55, 335 55, 335 132 M 345 88 C 345 55, 380 55, 380 132"
              fill="none" stroke="#b45309" stroke-width="6" stroke-linecap="round"/>
        <path d="M 195 95 C 140 25, 460 25, 405 95" fill="none" stroke="#38bdf8" stroke-width="3.5" stroke-dasharray="7 5"/>
        <polygon points="300,33 316,40 300,47" fill="#38bdf8"/>
        <path d="M 195 125 C 140 195, 460 195, 405 125" fill="none" stroke="#38bdf8" stroke-width="3.5" stroke-dasharray="7 5"/>
        <polygon points="300,173 316,180 300,187" fill="#38bdf8"/>
      </svg>
    `;
  }

  function getComicMarkSvg(mark) {
    if (mark === "question") {
      return `<svg class="chibi-mark" viewBox="0 0 60 60"><text x="10" y="45" font-size="38" font-weight="900" fill="#ef4444" stroke="#111827" stroke-width="1.5">!?</text></svg>`;
    }
    if (mark === "sweat") {
      return `<svg class="chibi-mark" viewBox="0 0 60 60"><path d="M30 8 C30 8, 46 28, 46 38 A16 16 0 1 1 14 38 C14 28, 30 8, 30 8 Z" fill="#38bdf8" stroke="#111827" stroke-width="2.5"/></svg>`;
    }
    if (mark === "sparkles") {
      return `<svg class="chibi-mark" viewBox="0 0 60 60"><path d="M30 5 L35 23 L53 28 L35 33 L30 51 L25 33 L7 28 L25 23 Z" fill="#facc15" stroke="#111827" stroke-width="2"/></svg>`;
    }
    return "";
  }

  function showChibiExposition(story) {
    const stage = document.getElementById("stage");
    const scene5 = story.scenes.scene5;
    const assets = story.chibiAssets;
    let stepIdx = 0;

    return new Promise((resolve) => {
      const overlay = document.createElement("div");
      overlay.id = "chibi-overlay";

      function closeOverlay() {
        overlay.classList.add("fading-out");
        setTimeout(() => {
          overlay.remove();
          resolve();
        }, 400);
      }

      function renderStep() {
        const step = scene5.steps[stepIdx];
        const isLast = stepIdx === scene5.steps.length - 1;
        overlay.innerHTML = `
          <div class="chibi-topbar">
            <button type="button" class="chibi-btn chibi-btn-skip" id="chibi-skip-btn">${scene5.skipLabel}</button>
          </div>
          <div class="chibi-stage-row">
            <div class="chibi-char-slot">
              <img src="${assets[step.operatorPose]}" alt="Chibi Operator" />
            </div>
            <div class="chibi-whiteboard-wrap">
              <h2 class="chibi-wb-title">${step.title}</h2>
              ${getWhiteboardSvg(stepIdx)}
              <p class="chibi-wb-caption">${step.caption}</p>
            </div>
            <div class="chibi-char-slot">
              ${getComicMarkSvg(step.mark)}
              <img src="${assets[step.dogPose]}" alt="Chibi Dog" />
            </div>
          </div>
          <div class="chibi-controls">
            <button type="button" class="chibi-btn chibi-btn-next" id="chibi-next-btn">${isLast ? scene5.finishLabel : scene5.nextLabel}</button>
          </div>
        `;

        overlay.querySelector("#chibi-skip-btn").addEventListener("click", closeOverlay);
        overlay.querySelector("#chibi-next-btn").addEventListener("click", () => {
          if (isLast) {
            closeOverlay();
          } else {
            stepIdx += 1;
            renderStep();
          }
        });
      }

      renderStep();
      stage.appendChild(overlay);
    });
  }

  return {
    init() {},
    showBubble,
    clearBubble,
    showChibiExposition
  };
})();
