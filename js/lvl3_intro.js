(function () {
  "use strict";

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function createCampFallbackSvg() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 1280 720");
    svg.setAttribute("class", "lvl3-bg");
    svg.innerHTML = `
      <rect width="1280" height="500" fill="#1e293b"/>
      <rect y="500" width="1280" height="220" fill="#334155" stroke="#111827" stroke-width="4"/>
    `;
    return svg;
  }

  function createMultimeterFallbackSvg() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 1280 720");
    svg.innerHTML = `
      <rect width="1280" height="720" fill="#0f172a"/>
      <rect x="440" y="100" width="400" height="520" rx="24" fill="#f59e0b" stroke="#111827" stroke-width="8"/>
      <rect x="490" y="150" width="300" height="120" rx="10" fill="#cbd5e1" stroke="#111827" stroke-width="5"/>
      <text x="640" y="225" text-anchor="middle" font-size="42" font-weight="900" fill="#111827">0.00 V DC</text>
      <circle cx="640" cy="400" r="95" fill="#1e293b" stroke="#111827" stroke-width="6"/>
    `;
    return svg;
  }

  window.startLvl3Intro = async function () {
    const stage = document.getElementById("stage");
    if (!stage) return;

    const old = document.getElementById("lvl3-intro");
    if (old) old.remove();

    const root = document.createElement("div");
    root.id = "lvl3-intro";

    const bgImg = document.createElement("img");
    bgImg.className = "lvl3-bg";
    bgImg.src = "assets/camp_bg.webp";
    bgImg.alt = "Camp background";
    bgImg.onerror = () => bgImg.replaceWith(createCampFallbackSvg());

    const opWrap = document.createElement("div");
    opWrap.className = "lvl3-wrap-op";
    const opImg = document.createElement("img");
    opImg.src = "assets/optimized/character.webp";
    opImg.alt = "Operator";
    opWrap.appendChild(opImg);

    const dogWrap = document.createElement("div");
    dogWrap.className = "lvl3-wrap-dog";
    const dogImg = document.createElement("img");
    dogImg.src = "assets/optimized/dog.webp";
    dogImg.alt = "Dog";
    dogWrap.appendChild(dogImg);

    const opShadow = document.createElement("div");
    opShadow.className = "lvl3-shadow-op";

    const testBtn = document.createElement("button");
    testBtn.type = "button";
    testBtn.className = "lvl3-switch-btn";
    testBtn.textContent = "TEST DC";
    testBtn.hidden = true;

    root.appendChild(bgImg);
    root.appendChild(opShadow);
    root.appendChild(opWrap);
    root.appendChild(dogWrap);
    root.appendChild(testBtn);
    stage.appendChild(root);

    function showBubble(text, xPct, yPct, isOperator) {
      return new Promise((resolve) => {
        const bubble = document.createElement("div");
        bubble.className = `lvl3-bubble${isOperator ? " operator-tail" : ""}`;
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

    await showBubble("The mains power just tripped across the whole workshop! How do we run our test bench?", 38, 8, false);
    await showBubble("Portable DC power—chemical reactions inside galvanic cells, dry cells, and rechargeable batteries convert chemical energy straight into electrical energy!", 42, 7, true);

    testBtn.hidden = false;

    testBtn.addEventListener(
      "click",
      () => {
        const overlay = document.createElement("div");
        overlay.id = "lvl3-meter-overlay";

        const mImg = document.createElement("img");
        mImg.src = "assets/battery_pic.webp";
        mImg.alt = "DC Multimeter";
        mImg.onerror = () => mImg.replaceWith(createMultimeterFallbackSvg());

        const ring = document.createElement("button");
        ring.type = "button";
        ring.className = "lvl3-dial-ring";
        ring.setAttribute("aria-label", "Tap TEST DC dial");

        overlay.appendChild(mImg);
        overlay.appendChild(ring);
        stage.appendChild(overlay);
        requestAnimationFrame(() => overlay.classList.add("visible"));

        ring.addEventListener(
          "click",
          async () => {
            await wait(180);
            root.remove();
            overlay.remove();
            if (typeof window.startLvl3Lab === "function") {
              window.startLvl3Lab();
            }
          },
          { once: true }
        );
      },
      { once: true }
    );
  };
})();
