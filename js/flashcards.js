(function () {
  "use strict";

  window.startQuiz = function () {
    const stage = document.getElementById("stage");
    if (!stage) return;

    const existing = document.getElementById("flashcards-screen");
    if (existing) existing.remove();

    const stub = document.createElement("div");
    stub.className = "fc-quiz-stub";
    stub.innerHTML = `
      <div>Quiz coming next!</div>
      <button type="button" class="fc-btn fc-btn-quiz" id="fc-replay-game-btn">REPLAY GAME</button>
    `;
    stage.appendChild(stub);

    stub.querySelector("#fc-replay-game-btn").addEventListener("click", () => {
      stub.remove();
      if (typeof window.startGame === "function") {
        window.startGame();
      }
    });
  };

  window.startReview = async function () {
    const stage = document.getElementById("stage");
    if (!stage) return;

    const existing = document.getElementById("flashcards-screen");
    if (existing) existing.remove();

    const res = await fetch("data/flashcards.json");
    const cards = await res.json();

    let index = 0;
    let flipped = false;

    const root = document.createElement("div");
    root.id = "flashcards-screen";
    root.innerHTML = `
      <div class="fc-top">
        <span class="fc-counter" id="fc-counter">Card 1 / ${cards.length}</span>
        <div class="fc-progress-wrap"><div class="fc-progress-fill" id="fc-progress-fill"></div></div>
        <span class="fc-section-pill" id="fc-section-pill"></span>
      </div>

      <div class="fc-center">
        <div class="fc-card" id="fc-card" tabindex="0" role="button" aria-label="Flashcard, tap to flip">
          <div class="fc-face fc-face-front">
            <p class="fc-front-text" id="fc-front-text"></p>
            <span class="fc-hint">TAP TO FLIP</span>
          </div>
          <div class="fc-face fc-face-back">
            <p class="fc-back-text" id="fc-back-text"></p>
            <div class="fc-keywords" id="fc-keywords"></div>
          </div>
        </div>
      </div>

      <div class="fc-bottom">
        <img class="fc-chibi-cheer" src="assets/chibi/operator_proud.png" alt="Chibi Operator" />
        <div class="fc-nav">
          <button type="button" class="fc-btn fc-btn-prev" id="fc-prev-btn">PREV</button>
          <button type="button" class="fc-btn fc-btn-flip" id="fc-flip-btn">FLIP</button>
          <button type="button" class="fc-btn fc-btn-next" id="fc-next-btn">NEXT</button>
        </div>
        <img class="fc-chibi-cheer" src="assets/chibi/dog_wow.png" alt="Chibi Dog" />
      </div>
    `;
    stage.appendChild(root);

    const counterEl = root.querySelector("#fc-counter");
    const progressEl = root.querySelector("#fc-progress-fill");
    const pillEl = root.querySelector("#fc-section-pill");
    const cardEl = root.querySelector("#fc-card");
    const frontEl = root.querySelector("#fc-front-text");
    const backEl = root.querySelector("#fc-back-text");
    const keywordsEl = root.querySelector("#fc-keywords");
    const prevBtn = root.querySelector("#fc-prev-btn");
    const flipBtn = root.querySelector("#fc-flip-btn");
    const nextBtn = root.querySelector("#fc-next-btn");

    function render() {
      const card = cards[index];
      counterEl.textContent = `Card ${index + 1} / ${cards.length}`;
      progressEl.style.width = `${((index + 1) / cards.length) * 100}%`;
      pillEl.textContent = card.section;
      frontEl.textContent = card.front;
      backEl.textContent = card.back;

      keywordsEl.innerHTML = "";
      card.keywords.forEach((kw) => {
        const chip = document.createElement("span");
        chip.className = "fc-chip";
        chip.textContent = kw;
        keywordsEl.appendChild(chip);
      });

      cardEl.classList.toggle("flipped", flipped);
      prevBtn.disabled = index === 0;

      const isLastFlipped = index === cards.length - 1 && flipped;
      if (isLastFlipped) {
        nextBtn.textContent = "START QUIZ →";
        nextBtn.className = "fc-btn fc-btn-quiz";
      } else {
        nextBtn.textContent = "NEXT";
        nextBtn.className = "fc-btn fc-btn-next";
      }
    }

    function toggleFlip() {
      flipped = !flipped;
      render();
    }

    function goPrev() {
      if (index > 0) {
        index -= 1;
        flipped = false;
        render();
      }
    }

    function goNext() {
      if (index === cards.length - 1 && flipped) {
        window.removeEventListener("keydown", onKeyDown);
        window.startQuiz();
        return;
      }
      if (index < cards.length - 1) {
        index += 1;
        flipped = false;
        render();
      }
    }

    function onKeyDown(e) {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        toggleFlip();
      } else if (e.key === "ArrowLeft") {
        goPrev();
      } else if (e.key === "ArrowRight") {
        goNext();
      }
    }

    cardEl.addEventListener("click", toggleFlip);
    flipBtn.addEventListener("click", toggleFlip);
    prevBtn.addEventListener("click", goPrev);
    nextBtn.addEventListener("click", goNext);
    window.addEventListener("keydown", onKeyDown);

    render();
  };
})();
