(function () {
  "use strict";

  const STAGE_W = 1280;
  const STAGE_H = 720;

  let config = null;
  let story = null;
  let currentScale = 1;
  const isEditMode = new URLSearchParams(window.location.search).get("edit") === "1";

  if (typeof window.startChibi !== "function") {
    window.startChibi = function () {
      console.log("chibi start");
    };
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function wrapWorld() {
    const stage = document.getElementById("stage");
    const bg = document.getElementById("background-layer");
    const scene = document.getElementById("scene-layer");
    const world = document.createElement("div");
    world.id = "world";
    stage.insertBefore(world, bg);
    world.appendChild(bg);
    world.appendChild(scene);
  }

  function setCamera(shot) {
    const world = document.getElementById("world");
    if (!world) return;
    if (shot === "close") {
      world.style.transform = "translate(-224px, -140px) scale(1.35)";
    } else {
      world.style.transform = "translate(0px, 0px) scale(1)";
    }
  }

  function fitStage() {
    const stage = document.getElementById("stage");
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    currentScale = Math.min(vw / STAGE_W, vh / STAGE_H);
    stage.style.transform = `scale(${currentScale})`;
  }

  function createMissingBox(label, path) {
    const box = document.createElement("div");
    box.className = "missing-asset-box";
    box.textContent = `Missing: ${label} (${path})`;
    return box;
  }

  function updateCable() {
    if (!config || !config.objects.crane || !config.objects.magnet) return;
    const crane = config.objects.crane;
    const magnet = config.objects.magnet;
    const cable = document.getElementById("crane-cable");
    if (!cable) return;

    const x1 = ((crane.xPct + crane.wPct / 2) / 100) * STAGE_W;
    const y1 = ((crane.yPct + crane.hPct * 0.72) / 100) * STAGE_H;
    const x2 = ((magnet.xPct + magnet.wPct / 2) / 100) * STAGE_W;
    const y2 = (magnet.yPct / 100) * STAGE_H;

    cable.setAttribute("x1", x1.toFixed(1));
    cable.setAttribute("y1", y1.toFixed(1));
    cable.setAttribute("x2", x2.toFixed(1));
    cable.setAttribute("y2", y2.toFixed(1));
  }

  function renderBackground() {
    const bgLayer = document.getElementById("background-layer");
    const bgPath = config.assets.background;
    const img = document.createElement("img");
    img.src = bgPath;
    img.alt = "Salvage yard background";
    img.onerror = () => {
      console.error("Failed to load image:", bgPath);
      bgLayer.innerHTML = "";
      bgLayer.appendChild(createMissingBox("Background", bgPath));
    };
    bgLayer.appendChild(img);
  }

  function applyObjectBounds(el, obj) {
    el.style.left = `${obj.xPct}%`;
    el.style.top = `${obj.yPct}%`;
    el.style.width = `${obj.wPct}%`;
    el.style.height = `${obj.hPct}%`;
    if (obj.zIndex !== undefined) {
      el.style.zIndex = String(obj.zIndex);
    }
  }

  function renderObjects() {
    const sceneLayer = document.getElementById("scene-layer");

    Object.entries(config.objects).forEach(([key, obj]) => {
      const el = document.createElement("div");
      el.className = "scene-object";
      if (obj.animated) {
        el.classList.add(obj.animated);
      }
      el.dataset.key = key;
      applyObjectBounds(el, obj);

      if (obj.type === "switch") {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.id = "on-switch-btn";
        btn.className = "on-switch-panel";
        btn.innerHTML = `<span class="switch-light" id="on-switch-light"></span><span>${obj.label || "PRESS ON"}</span>`;
        el.appendChild(btn);
      } else {
        const path = config.assets[obj.assetKey];
        const img = document.createElement("img");
        img.src = path;
        img.alt = obj.label;
        img.onerror = () => {
          console.error("Failed to load image:", path);
          el.innerHTML = "";
          el.appendChild(createMissingBox(obj.label, path));
          if (isEditMode) addResizeHandle(el, obj);
        };
        el.appendChild(img);
      }

      if (isEditMode) {
        enableEditInteractions(el, obj);
      }

      sceneLayer.appendChild(el);
    });

    updateCable();
  }

  function showOnPicScreen() {
    const stage = document.getElementById("stage");
    const overlay = document.createElement("div");
    overlay.id = "on-pic-overlay";

    const img = document.createElement("img");
    img.src = config.assets.onPic;
    img.alt = "ON Switch Close-up";
    img.onerror = () => {
      console.error("Failed to load image:", config.assets.onPic);
    };

    const redBtn = document.createElement("button");
    redBtn.type = "button";
    redBtn.className = "red-button-target";
    redBtn.setAttribute("aria-label", "Press big red ON button");

    overlay.appendChild(img);
    overlay.appendChild(redBtn);
    stage.appendChild(overlay);

    requestAnimationFrame(() => {
      overlay.classList.add("visible");
    });

    redBtn.addEventListener(
      "click",
      async () => {
        redBtn.classList.add("pressed");
        await wait(220);

        const wipe = document.createElement("div");
        wipe.id = "purple-wipe";
        stage.appendChild(wipe);
        requestAnimationFrame(() => {
          wipe.classList.add("active");
        });

        await wait(500);
        window.startChibi();
      },
      { once: true }
    );
  }

  async function runIntroFlow() {
    if (isEditMode || !story || !window.SalvageDialogue) return;

    const dlg = window.SalvageDialogue;
    const operatorEl = document.querySelector('.scene-object[data-key="operator"]');
    const switchWrap = document.querySelector('.scene-object[data-key="onSwitch"]');
    const switchBtn = document.getElementById("on-switch-btn");
    const switchLight = document.getElementById("on-switch-light");

    if (switchWrap) switchWrap.style.display = "none";

    setCamera("close");
    await wait(700);
    setCamera("wide");
    await wait(650);

    for (const line of story.scenes.scene1) {
      const pos = line.speaker === "dog" ? { xPct: 52, yPct: 18 } : { xPct: 38, yPct: 22 };
      await dlg.showBubble({ text: line.text, xPct: pos.xPct, yPct: pos.yPct });
    }

    if (switchWrap) switchWrap.style.display = "";
    if (operatorEl) operatorEl.classList.add("leaning");
    if (switchBtn) {
      switchBtn.classList.add("pulse-target");
      await new Promise((resolve) => {
        switchBtn.addEventListener("click", resolve, { once: true });
      });
      switchBtn.classList.remove("pulse-target");
    }
    if (switchLight) switchLight.classList.add("on");

    showOnPicScreen();
  }

  function addResizeHandle(el, targetObj) {
    const handle = document.createElement("div");
    handle.className = "resize-handle";
    handle.title = `Resize ${targetObj.label || ""}`;
    el.appendChild(handle);

    handle.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      e.preventDefault();
      const startX = e.clientX;
      const startY = e.clientY;
      const startW = targetObj.wPct;
      const startH = targetObj.hPct;

      function onMove(ev) {
        const dxPct = ((ev.clientX - startX) / currentScale / STAGE_W) * 100;
        const dyPct = ((ev.clientY - startY) / currentScale / STAGE_H) * 100;
        targetObj.wPct = Math.max(2, Number((startW + dxPct).toFixed(2)));
        targetObj.hPct = Math.max(2, Number((startH + dyPct).toFixed(2)));
        applyObjectBounds(el, targetObj);
        updateCable();
      }

      function onUp() {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
      }

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });
  }

  function enableEditInteractions(el, targetObj) {
    el.classList.add("editable");
    addResizeHandle(el, targetObj);

    el.addEventListener("pointerdown", (e) => {
      if (e.target.classList.contains("resize-handle")) return;
      e.preventDefault();
      const startX = e.clientX;
      const startY = e.clientY;
      const startXPct = targetObj.xPct;
      const startYPct = targetObj.yPct;

      function onMove(ev) {
        const dxPct = ((ev.clientX - startX) / currentScale / STAGE_W) * 100;
        const dyPct = ((ev.clientY - startY) / currentScale / STAGE_H) * 100;
        targetObj.xPct = Number((startXPct + dxPct).toFixed(2));
        targetObj.yPct = Number((startYPct + dyPct).toFixed(2));
        applyObjectBounds(el, targetObj);
        updateCable();
      }

      function onUp() {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
      }

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });
  }

  function setupEditToolbar() {
    if (!isEditMode) return;
    const toolbar = document.getElementById("edit-toolbar");
    const copyBtn = document.getElementById("copy-layout-btn");
    const status = document.getElementById("copy-status");
    toolbar.hidden = false;

    copyBtn.addEventListener("click", async () => {
      const json = JSON.stringify({ objects: config.objects }, null, 2);
      try {
        await navigator.clipboard.writeText(json);
        status.textContent = "Copied!";
      } catch {
        console.log("Layout JSON:\n" + json);
        status.textContent = "Logged to console";
      }
      setTimeout(() => {
        status.textContent = "";
      }, 2000);
    });
  }

  async function init() {
    fitStage();
    window.addEventListener("resize", fitStage);
    wrapWorld();

    const [cfgRes, storyRes] = await Promise.all([
      fetch("data/config.json"),
      fetch("data/story.json")
    ]);
    config = await cfgRes.json();
    story = await storyRes.json();

    const timerEl = document.getElementById("timer-display");
    if (timerEl && config.timer && config.timer.display) {
      timerEl.textContent = config.timer.display;
    }

    renderBackground();
    renderObjects();
    setupEditToolbar();

    if (window.SalvagePhysics) window.SalvagePhysics.init();
    if (window.SalvageDialogue) window.SalvageDialogue.init();

    window.startIntroFlow = runIntroFlow;
    if (!isEditMode && typeof window.showLevelMap === "function") {
      const world = document.getElementById("world");
      const speech = document.getElementById("speech-layer");
      if (world) world.style.display = "none";
      if (speech) speech.style.display = "none";
      window.showLevelMap();
    }
  }

  window.addEventListener("DOMContentLoaded", init);
})();
