(function () {
  "use strict";

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function createWorkshopFallbackSvg() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 1280 720");
    svg.setAttribute("class", "lvl2-bg");
    svg.innerHTML = `
      <defs>
        <linearGradient id="wsWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#334155"/>
          <stop offset="100%" stop-color="#1e293b"/>
        </linearGradient>
      </defs>
      <rect width="1280" height="500" fill="url(#wsWall)"/>
      <rect y="500" width="1280" height="220" fill="#475569" stroke="#111827" stroke-width="4"/>
      <rect x="120" y="140" width="260" height="160" rx="8" fill="#0f172a" stroke="#111827" stroke-width="4"/>
      <rect x="900" y="160" width="240" height="280" rx="8" fill="#64748b" stroke="#111827" stroke-width="4"/>
    `;
    return svg;
  }

  function createBreakerFallbackSvg() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 1280 720");
    svg.innerHTML = `
      <rect width="1280" height="720" fill="#1e293b"/>
      <rect x="440" y="140" width="400" height="440" rx="20" fill="#475569" stroke="#111827" stroke-width="8"/>
      <rect x="520" y="240" width="240" height="240" rx="12" fill="#0f172a" stroke="#111827" stroke-width="6"/>
      <rect x="590" y="300" width="100" height="120" rx="10" fill="#ef4444" stroke="#111827" stroke-width="5"/>
    `;
    return svg;
  }

  window.startLvl2Intro = async function () {
    const stage = document.getElementById("stage");
    if (!stage) return;

    const old = document.getElementById("lvl2-intro");
    if (old) old.remove();

    const speechLayer = document.getElementById("speech-layer");
    if (speechLayer) speechLayer.style.display = "";

    const root = document.createElement("div");
    root.id = "lvl2-intro";

    const bgImg = document.createElement("img");
    bgImg.className = "lvl2-bg";
    bgImg.src = "assets/workshop_bg.webp";
    bgImg.alt = "Workshop background";
    bgImg.onerror = () => {
      bgImg.replaceWith(createWorkshopFallbackSvg());
    };

    const opImg = document.createElement("img");
    opImg.className = "lvl2-char-op";
    opImg.src = "assets/optimized/character.webp";
    opImg.alt = "Operator";

    const dogImg = document.createElement("img");
    dogImg.className = "lvl2-char-dog";
    dogImg.src = "assets/optimized/dog.webp";
    dogImg.alt = "Dog";

    const opShadow = document.createElement("div");
    opShadow.className = "lvl2-shadow-op";

    const dogShadow = document.createElement("div");
    dogShadow.className = "lvl2-shadow-dog";

    const switchBtn = document.createElement("button");
    switchBtn.type = "button";
    switchBtn.className = "lvl2-switch-btn";
    switchBtn.textContent = "SWITCH ON";
    switchBtn.hidden = true;

    root.appendChild(bgImg);
    root.appendChild(opShadow);
    root.appendChild(dogShadow);
    root.appendChild(opImg);
    root.appendChild(dogImg);
    root.appendChild(switchBtn);
    stage.appendChild(root);

    function showLvl2Bubble(text, xPct, yPct) {
      return new Promise((resolve) => {
        const bubble = document.createElement("div");
        bubble.className = "lvl2-bubble";
        bubble.textContent = text;
        bubble.style.left = `${xPct}%`;
        bubble.style.top = `${yPct}%`;
        root.appendChild(bubble);

        let done = false;
        function finish() {
          if (done) return;
          done = true;
          clearTimeout(timer);
          root.removeEventListener("click", finish);
          bubble.remove();
          resolve();
        }
        const timer = setTimeout(finish, 2800);
        root.addEventListener("click", finish, { once: true });
      });
    }

    await showLvl2Bubble("Brrr! How are we going to melt all that scrap steel we collected?", 54, 8);
    await showLvl2Bubble("With electricity again—this time using resistance to make heat!", 36, 7);

    switchBtn.hidden = false;

    switchBtn.addEventListener(
      "click",
      () => {
        const overlay = document.createElement("div");
        overlay.id = "lvl2-breaker-overlay";

        const brImg = document.createElement("img");
        brImg.src = "assets/breaker_pic.webp";
        brImg.alt = "Breaker switch";
        brImg.onerror = () => {
          brImg.replaceWith(createBreakerFallbackSvg());
        };

        const ring = document.createElement("button");
        ring.type = "button";
        ring.className = "lvl2-breaker-ring";
        ring.setAttribute("aria-label", "Flip breaker switch");

        overlay.appendChild(brImg);
        overlay.appendChild(ring);
        stage.appendChild(overlay);
        requestAnimationFrame(() => overlay.classList.add("visible"));

        ring.addEventListener(
          "click",
          async () => {
            const flash = document.createElement("div");
            flash.id = "lvl2-flash";
            stage.appendChild(flash);
            requestAnimationFrame(() => flash.classList.add("active"));
            await wait(220);
            root.remove();
            overlay.remove();
            flash.classList.remove("active");
            setTimeout(() => flash.remove(), 220);
            if (typeof window.startLvl2Lab === "function") {
              window.startLvl2Lab();
            }
          },
          { once: true }
        );
      },
      { once: true }
    );
  };
})();
