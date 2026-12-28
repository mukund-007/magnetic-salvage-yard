(function () {
  "use strict";

  const FACTS = [
    "Earth itself acts like a giant bar magnet, shielding us from solar winds.",
    "Maglev trains float above their tracks using powerful electromagnets—zero wheels!",
    "A single lightning bolt heats the air to 30,000°C—five times hotter than the Sun's surface.",
    "MRI hospital scanners use superconducting electromagnets thousands of times stronger than fridge magnets.",
    "Nichrome wire glows red-hot because its tight atomic structure resists flowing electrons.",
    "Scrapyard electromagnets can lift over 10 tonnes of solid steel, then drop it with one switch.",
    "Hans Christian Oersted discovered electromagnetism by accident during a live classroom demo in 1820!",
    "Doubling electric current through the same wire multiplies its heat output by four."
  ];

  let lastFactIdx = -1;

  function pickFact() {
    let idx = Math.floor(Math.random() * FACTS.length);
    if (idx === lastFactIdx) {
      idx = (idx + 1) % FACTS.length;
    }
    lastFactIdx = idx;
    return FACTS[idx];
  }

  function autoFitFact(boxEl, textEl) {
    let size = 84;
    textEl.style.fontSize = `${size}px`;
    while (
      size > 38 &&
      (textEl.scrollHeight > boxEl.clientHeight || textEl.scrollWidth > boxEl.clientWidth)
    ) {
      size -= 2;
      textEl.style.fontSize = `${size}px`;
    }
  }

  window.preloadImages = function (urls) {
    if (!Array.isArray(urls) || urls.length === 0) return Promise.resolve();
    const tasks = urls.map((url) => new Promise((resolve) => {
      const img = new Image();
      const timer = setTimeout(resolve, 2500);
      img.onload = () => {
        if (typeof img.decode === "function") {
          img.decode().catch(() => {}).finally(() => { clearTimeout(timer); resolve(); });
        } else {
          clearTimeout(timer);
          resolve();
        }
      };
      img.onerror = () => { clearTimeout(timer); resolve(); };
      img.src = url;
    }));
    return Promise.all(tasks);
  };

  window.showLoadingScreen = function (onDone, preloadUrls) {
    if (Array.isArray(preloadUrls) && preloadUrls.length > 0) {
      window.preloadImages(preloadUrls);
    }
    const stage = document.getElementById("stage");
    if (!stage) {
      if (typeof onDone === "function") onDone();
      return;
    }

    const old = document.getElementById("loading-screen");
    if (old) old.remove();

    const fact = pickFact();
    const root = document.createElement("div");
    root.id = "loading-screen";
    root.innerHTML = `
      <div class="loader-monumental" id="loader-monumental">
        <p class="loader-fact-text" id="loader-fact-text">${fact}</p>
      </div>
      <div class="loader-bottom">
        <div class="loader-bar-wrap"><div class="loader-bar-fill" id="loader-bar-fill"></div></div>
        <p class="loader-skip-hint">LOADING...  •  CLICK OR PRESS SPACE TO SKIP</p>
      </div>
    `;
    stage.appendChild(root);

    const boxEl = root.querySelector("#loader-monumental");
    const textEl = root.querySelector("#loader-fact-text");
    autoFitFact(boxEl, textEl);

    requestAnimationFrame(() => {
      const fill = root.querySelector("#loader-bar-fill");
      if (fill) fill.style.width = "100%";
    });

    let finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
      root.classList.add("fading-out");
      setTimeout(() => {
        root.remove();
        if (typeof onDone === "function") onDone();
      }, 280);
    }

    function onKeyDown(e) {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        finish();
      }
    }

    const timer = setTimeout(finish, 5000);
    root.addEventListener("click", finish, { once: true });
    window.addEventListener("keydown", onKeyDown);
  };
})();
