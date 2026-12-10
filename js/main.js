/* =====================================================================
 * js/main.js — Alur Utama Permainan, Kontrol Audio, & Event Listeners
 * ===================================================================== */
(function (global) {
  "use strict";

  const WordChain = global.WordChain;
  const { DICTIONARY_SET, dfa, synthEngine, musicState, ai, el, ui } = WordChain;

  const gameState = {
    isPlaying: false,
    turn: "player",
    playerScore: 0,
    aiScore: 0,
    usedWords: new Set(),
    history: [],
    currentWord: "",
    aiTimeoutId: null,
    sessionId: 0
  };

  /* ================= KONTROL BGM BAWAAN ================= */
  function applyVolume(volFloat) {
    musicState.volume = Math.max(0, Math.min(1, volFloat));
    synthEngine.setVolume(musicState.volume);
  }

  function startMusic() {
    musicState.userMuted = false;
    const started = synthEngine.start(musicState.volume);
    musicState.isPlaying = started;
    ui.updateMusicUI();
  }

  function stopMusic() {
    synthEngine.stop();
    musicState.isPlaying = false;
    musicState.userMuted = true;
    ui.updateMusicUI();
  }

  function toggleMusic() {
    if (musicState.isPlaying) {
      stopMusic();
    } else {
      startMusic();
    }
  }

  /* ================= ALUR PERMAINAN ================= */
  function cancelPendingAiTurn() {
    if (gameState.aiTimeoutId !== null) {
      clearTimeout(gameState.aiTimeoutId);
      gameState.aiTimeoutId = null;
    }
  }

  function startGame() {
    cancelPendingAiTurn();
    gameState.sessionId += 1;

    // Mulai BGM bawaan otomatis saat Play Game jika pemain belum mematikannya
    if (!musicState.isPlaying && !musicState.userMuted) {
      startMusic();
    }

    dfa.reset();
    gameState.isPlaying = true;
    gameState.turn = "player";
    gameState.playerScore = 0;
    gameState.aiScore = 0;
    gameState.usedWords.clear();
    gameState.history = [];
    gameState.currentWord = "";

    ui.closeAllModals();
    ui.clearFeedback();
    el.wordInput.value = "";
    el.wordInput.classList.remove("input-error");

    el.menuScreen.classList.add("hidden");
    el.gameScreen.classList.remove("hidden");

    const openingWord = ai.pickOpeningWord();
    const transition = dfa.applyTransition(openingWord);

    gameState.usedWords.add(openingWord);
    gameState.currentWord = openingWord;
    gameState.history.push({
      index: 1,
      actor: "starter",
      word: openingWord,
      fromState: transition.from,
      toState: transition.to
    });

    ui.renderSpotlightWord(openingWord, "Kata Pembuka (Komputer • 0 Poin)");
    ui.renderHistory(gameState.history);
    ui.renderAutomataVisualizer(transition, false);
    ui.renderScoreboardAndTurn(gameState);

    const required = dfa.getRequiredLetter();
    ui.showFeedback(
      `Permainan dimulai! Masukkan kata yang diawali huruf "${required}".`,
      "info"
    );
  }

  function triggerInputError(message, rejectedTransition) {
    el.wordInput.classList.remove("input-error");
    void el.wordInput.offsetWidth;
    el.wordInput.classList.add("input-error");

    ui.showFeedback(message, "error");
    if (rejectedTransition) {
      ui.renderAutomataVisualizer(rejectedTransition, true);
    }
    el.wordInput.focus();
  }

  function handlePlayerSubmit(event) {
    event.preventDefault();

    if (!gameState.isPlaying) {
      return;
    }

    if (gameState.turn !== "player") {
      ui.showFeedback("Tunggu sebentar, sekarang masih giliran komputer.", "info");
      return;
    }

    const rawInput = el.wordInput.value.trim();

    if (!rawInput) {
      triggerInputError("Input tidak boleh kosong. Masukkan sebuah kata Bahasa Indonesia.", null);
      return;
    }

    if (!/^[a-zA-Z]+$/.test(rawInput)) {
      triggerInputError(
        "Format tidak valid! Kata hanya boleh berisi huruf A–Z tanpa angka, spasi, atau karakter khusus.",
        {
          from: dfa.currentState,
          input: rawInput.toUpperCase(),
          to: dfa.deadState,
          accepted: false
        }
      );
      return;
    }

    const normalizedWord = rawInput.toLowerCase();
    const upperWord = normalizedWord.toUpperCase();
    const requiredLetter = dfa.getRequiredLetter();

    if (gameState.usedWords.has(normalizedWord)) {
      triggerInputError(
        `Kata "${upperWord}" sudah pernah digunakan dalam permainan ini. Gunakan kata lain.`,
        {
          from: dfa.currentState,
          input: upperWord,
          to: dfa.deadState,
          accepted: false
        }
      );
      return;
    }

    if (upperWord[0] !== requiredLetter) {
      const evalResult = dfa.evaluateTransition(normalizedWord);
      triggerInputError(
        `Transisi ditolak (${evalResult.from} → ${evalResult.to})! Kata harus diawali huruf "${requiredLetter}", bukan "${upperWord[0]}".`,
        evalResult
      );
      return;
    }

    if (!DICTIONARY_SET.has(normalizedWord)) {
      const evalResult = dfa.evaluateTransition(normalizedWord);
      triggerInputError(
        `Kata "${upperWord}" tidak ditemukan dalam kamus internal (Σ). Coba kata Bahasa Indonesia umum lainnya.`,
        evalResult
      );
      return;
    }

    const transition = dfa.applyTransition(normalizedWord);
    gameState.usedWords.add(normalizedWord);
    gameState.currentWord = normalizedWord;
    gameState.playerScore += 10;
    gameState.history.push({
      index: gameState.history.length + 1,
      actor: "player",
      word: normalizedWord,
      fromState: transition.from,
      toState: transition.to
    });

    el.wordInput.value = "";
    el.wordInput.classList.remove("input-error");

    ui.renderSpotlightWord(normalizedWord, "Kata Terakhir (Pemain • +10 Poin)");
    ui.renderHistory(gameState.history);
    ui.renderAutomataVisualizer(transition, false);
    ui.showFeedback(
      `Diterima! Transisi ${transition.from} → ${transition.input} → ${transition.to} (+10 poin).`,
      "success"
    );

    const nextRequiredLower = dfa.getRequiredLetter().toLowerCase();
    const aiCandidates = ai.getValidCandidates(nextRequiredLower, gameState.usedWords);

    if (aiCandidates.length === 0) {
      endGame(
        "player",
        `Komputer tidak memiliki kata valid tersisa yang diawali huruf "${nextRequiredLower.toUpperCase()}".`
      );
      return;
    }

    gameState.turn = "ai";
    ui.renderScoreboardAndTurn(gameState);
    scheduleComputerTurn(nextRequiredLower, gameState.sessionId);
  }

  function scheduleComputerTurn(requiredLetterLower, expectedSessionId) {
    cancelPendingAiTurn();
    gameState.aiTimeoutId = setTimeout(() => {
      if (!gameState.isPlaying || gameState.sessionId !== expectedSessionId) {
        return;
      }

      const aiWord = ai.chooseComputerWord(requiredLetterLower, gameState.usedWords);
      if (!aiWord) {
        endGame(
          "player",
          `Komputer kehabisan kata yang diawali huruf "${requiredLetterLower.toUpperCase()}".`
        );
        return;
      }

      const transition = dfa.applyTransition(aiWord);
      gameState.usedWords.add(aiWord);
      gameState.currentWord = aiWord;
      gameState.aiScore += 10;
      gameState.history.push({
        index: gameState.history.length + 1,
        actor: "ai",
        word: aiWord,
        fromState: transition.from,
        toState: transition.to
      });

      ui.renderSpotlightWord(aiWord, "Kata Terakhir (Komputer • +10 Poin)");
      ui.renderHistory(gameState.history);
      ui.renderAutomataVisualizer(transition, false);

      const nextRequiredForPlayer = dfa.getRequiredLetter().toLowerCase();
      const playerCandidates = ai.getValidCandidates(nextRequiredForPlayer, gameState.usedWords);

      if (playerCandidates.length === 0) {
        endGame(
          "ai",
          `Tidak ada lagi kata tersedia di kamus internal yang diawali huruf "${nextRequiredForPlayer.toUpperCase()}".`
        );
        return;
      }

      gameState.turn = "player";
      ui.renderScoreboardAndTurn(gameState);
      ui.showFeedback(
        `Komputer menjawab "${aiWord.toUpperCase()}". Giliran Anda dengan huruf "${nextRequiredForPlayer.toUpperCase()}"!`,
        "info"
      );
    }, 750);
  }

  function handleSurrender() {
    if (!gameState.isPlaying) {
      return;
    }
    cancelPendingAiTurn();
    endGame("ai", "Pemain memilih menyerah pada permainan ini.");
  }

  function endGame(winner, reason) {
    cancelPendingAiTurn();
    gameState.isPlaying = false;
    gameState.turn = "ended";
    ui.renderScoreboardAndTurn(gameState);

    const playerWon = winner === "player";
    el.gameOverIcon.textContent = playerWon ? "★" : "✕";
    el.gameOverIcon.className = "gameover-icon " + (playerWon ? "win" : "lose");
    el.gameOverWinner.textContent = playerWon ? "Pemain Menang!" : "Komputer Menang!";
    el.gameOverReason.textContent = reason;

    el.finalPlayerScore.textContent = gameState.playerScore;
    el.finalAiScore.textContent = gameState.aiScore;
    el.finalWordCount.textContent = gameState.history.length;

    ui.openModal("gameOverModal");
  }

  function backToMenu() {
    cancelPendingAiTurn();
    gameState.isPlaying = false;
    gameState.sessionId += 1;
    ui.closeAllModals();
    el.gameScreen.classList.add("hidden");
    el.menuScreen.classList.remove("hidden");
  }

  /* ================= EVENT LISTENERS ================= */
  el.btnPlayGame.addEventListener("click", startGame);
  el.btnRestartInGame.addEventListener("click", startGame);
  el.btnPlayAgainOver.addEventListener("click", startGame);

  el.btnBackMenuTop.addEventListener("click", backToMenu);
  el.btnBackMenuOver.addEventListener("click", backToMenu);

  el.btnHowToPlayMenu.addEventListener("click", () => ui.openModal("howToPlayModal"));
  el.btnHowToPlayGame.addEventListener("click", () => ui.openModal("howToPlayModal"));

  el.btnAboutMenu.addEventListener("click", () => ui.openModal("aboutModal"));
  el.btnAboutGame.addEventListener("click", () => ui.openModal("aboutModal"));

  // Kontrol BGM bawaan
  el.btnMusicMenu.addEventListener("click", toggleMusic);
  el.btnMusicGame.addEventListener("click", toggleMusic);
  el.btnDockToggleMusic.addEventListener("click", toggleMusic);

  el.musicVolumeSlider.addEventListener("input", (e) => {
    applyVolume(Number(e.target.value) / 100);
  });

  el.wordForm.addEventListener("submit", handlePlayerSubmit);
  el.btnSurrender.addEventListener("click", handleSurrender);

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      ui.closeModal(btn.getAttribute("data-close-modal"));
    });
  });

  [el.howToPlayModal, el.aboutModal].forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) {
        backdrop.classList.add("hidden");
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      ui.closeModal("howToPlayModal");
      ui.closeModal("aboutModal");
    }
  });

  // Inisialisasi awal
  ui.initAlphabetStateNodes();
  ui.initDictionaryInfo();
  applyVolume(Number(el.musicVolumeSlider.value) / 100);
  ui.updateMusicUI();
})(window);
