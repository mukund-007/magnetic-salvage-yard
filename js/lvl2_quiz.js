(function () {
  "use strict";

  window.startLvl2Quiz = async function () {
    const stage = document.getElementById("stage");
    if (!stage) return;

    const oldFc = document.getElementById("flashcards-screen");
    if (oldFc) oldFc.remove();
    const oldQz = document.getElementById("quiz-screen");
    if (oldQz) oldQz.remove();

    const res = await fetch("data/lvl2_quiz.json");
    const questions = await res.json();

    let index = 0;
    let score = 0;
    let selectedIdx = null;
    let checked = false;
    let hintUsed = false;
    const missedSections = new Set();

    const root = document.createElement("div");
    root.id = "quiz-screen";
    root.className = "lvl2-theme";
    stage.appendChild(root);

    function cleanupAndExit(fn) {
      window.removeEventListener("keydown", onKeyDown);
      root.remove();
      if (typeof fn === "function") fn();
    }

    function renderSummary() {
      window.removeEventListener("keydown", onKeyDown);
      const earnedStars = score >= 8 ? 3 : score >= 5 ? 2 : score >= 1 ? 1 : 0;
      if (typeof window.saveLevelStars === "function") {
        window.saveLevelStars("lvl2", earnedStars);
      }
      const stars = earnedStars === 3 ? "★★★" : earnedStars === 2 ? "★★☆" : earnedStars === 1 ? "★☆☆" : "☆☆☆";
      const missedList = missedSections.size > 0
        ? `Topics to review: ${Array.from(missedSections).join(", ")}`
        : "Perfect! You mastered Heating Effect!";

      root.innerHTML = `
        <div class="qz-summary">
          <h2 class="qz-summary-title">QUIZ COMPLETE!</h2>
          <div class="qz-stars">${stars}</div>
          <div class="qz-summary-score">Score: ${score} / ${questions.length}</div>
          <div class="qz-missed-box">${missedList}</div>
          <div class="qz-summary-actions">
            <button type="button" class="qz-sum-btn" style="background:#FFD600;color:#111827;" id="qz-retry-btn">RETRY QUIZ</button>
            <button type="button" class="qz-sum-btn" style="background:#38bdf8;color:#111827;" id="qz-review-btn">REVIEW FLASHCARDS</button>
            <button type="button" class="qz-sum-btn" style="background:#22c55e;color:#052e16;" id="qz-replay-btn">REPLAY WORKSHOP</button>
            <button type="button" class="qz-sum-btn" style="background:#FF7A00;color:#FFFFFF;" id="qz-map-btn">LEVEL MAP</button>
          </div>
        </div>
      `;

      root.querySelector("#qz-retry-btn").addEventListener("click", () => window.startLvl2Quiz());
      root.querySelector("#qz-review-btn").addEventListener("click", () => cleanupAndExit(window.startLvl2Review));
      root.querySelector("#qz-replay-btn").addEventListener("click", () => cleanupAndExit(window.startLvl2Game));
      root.querySelector("#qz-map-btn").addEventListener("click", () => cleanupAndExit(window.showLevelMap));
    }

    function renderQuestion() {
      if (index >= questions.length) {
        renderSummary();
        return;
      }

      const q = questions[index];
      const keys = ["A", "B", "C", "D"];

      root.innerHTML = `
        <div class="qz-top">
          <span class="qz-counter">Question ${index + 1} / ${questions.length}</span>
          <div class="qz-progress-wrap"><div class="qz-progress-fill" style="width:${((index + 1) / questions.length) * 100}%"></div></div>
          <span class="qz-diff-badge">${q.difficulty} · ${q.section}</span>
          <span class="qz-score-badge">Score: ${score}</span>
        </div>

        <div class="qz-main">
          <div class="qz-question-card">
            <div class="qz-portraits">
              <img class="qz-portrait" id="qz-op-img" src="assets/chibi/operator_neutral.png" alt="Operator" />
              <img class="qz-portrait" id="qz-dog-img" src="assets/chibi/dog_proud.png" alt="Dog" />
            </div>
            <div class="qz-question-body">
              <p class="qz-question-text">${q.question}</p>
              <div class="qz-hint-row">
                <button type="button" class="qz-hint-btn" id="qz-hint-btn" ${hintUsed ? "disabled" : ""}>💡 HINT</button>
                <div class="qz-hint-box" id="qz-hint-box" ${hintUsed ? "" : "hidden"}>${q.hint}</div>
              </div>
            </div>
          </div>

          <div class="qz-options-grid" id="qz-options">
            ${q.options
              .map(
                (opt, i) => `
              <button type="button" class="qz-option-btn" data-idx="${i}">
                <span class="qz-option-key">${keys[i]}</span>
                <span>${opt}</span>
              </button>
            `
              )
              .join("")}
          </div>

          <div class="qz-footer">
            <button type="button" class="qz-check-btn" id="qz-check-btn" disabled>CHECK</button>
          </div>
        </div>
      `;

      const hintBtn = root.querySelector("#qz-hint-btn");
      const hintBox = root.querySelector("#qz-hint-box");
      const dogImg = root.querySelector("#qz-dog-img");
      const opImg = root.querySelector("#qz-op-img");
      const checkBtn = root.querySelector("#qz-check-btn");
      const optBtns = root.querySelectorAll(".qz-option-btn");

      hintBtn.addEventListener("click", () => {
        if (hintUsed) return;
        hintUsed = true;
        hintBtn.disabled = true;
        hintBox.hidden = false;
        dogImg.src = "assets/chibi/dog_confused.png";
      });

      optBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          if (checked) return;
          selectedIdx = Number(btn.dataset.idx);
          optBtns.forEach((b) => b.classList.remove("selected"));
          btn.classList.add("selected");
          checkBtn.disabled = false;
        });
      });

      checkBtn.addEventListener("click", () => {
        if (checked || selectedIdx === null) return;
        checked = true;
        checkBtn.disabled = true;

        const isCorrect = selectedIdx === q.correctIndex;
        if (isCorrect) {
          score += 1;
          optBtns[selectedIdx].classList.add("correct");
          opImg.src = "assets/chibi/operator_proud.png";
          dogImg.src = "assets/chibi/dog_wow.png";
        } else {
          missedSections.add(q.section);
          optBtns[selectedIdx].classList.add("wrong");
          optBtns[q.correctIndex].classList.add("correct");
          opImg.src = "assets/chibi/operator_explain.png";
          dogImg.src = "assets/chibi/dog_confused.png";
        }

        const fbText = isCorrect
          ? q.correctFeedback
          : (q.wrongFeedback && q.wrongFeedback[String(selectedIdx)]) || "Not quite!";

        const banner = document.createElement("div");
        banner.className = `qz-feedback-banner ${isCorrect ? "correct" : "wrong"}`;
        banner.innerHTML = `
          <div class="qz-fb-row">
            <p class="qz-fb-text">${fbText}</p>
            <div class="qz-fb-actions">
              <button type="button" class="qz-deep-btn" id="qz-deep-btn" aria-expanded="false">[?]</button>
              <button type="button" class="qz-continue-btn" id="qz-continue-btn">CONTINUE →</button>
            </div>
          </div>
          <div class="qz-deep-dive" id="qz-deep-dive" hidden>${q.deepDive}</div>
        `;
        root.appendChild(banner);

        const deepBtn = banner.querySelector("#qz-deep-btn");
        const deepBox = banner.querySelector("#qz-deep-dive");
        deepBtn.addEventListener("click", () => {
          const open = deepBox.hidden;
          deepBox.hidden = !open;
          deepBtn.setAttribute("aria-expanded", String(open));
        });

        banner.querySelector("#qz-continue-btn").addEventListener("click", () => {
          index += 1;
          selectedIdx = null;
          checked = false;
          hintUsed = false;
          renderQuestion();
        });
      });
    }

    function onKeyDown(e) {
      if (checked) {
        if (e.code === "Enter" || e.code === "Space") {
          const cont = root.querySelector("#qz-continue-btn");
          if (cont) {
            e.preventDefault();
            cont.click();
          }
        }
        return;
      }

      if (["1", "2", "3", "4"].includes(e.key)) {
        const idx = Number(e.key) - 1;
        const btn = root.querySelector(`.qz-option-btn[data-idx="${idx}"]`);
        if (btn) btn.click();
      } else if (e.code === "Enter" && selectedIdx !== null) {
        const checkBtn = root.querySelector("#qz-check-btn");
        if (checkBtn && !checkBtn.disabled) checkBtn.click();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    renderQuestion();
  };
})();
