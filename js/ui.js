/* =====================================================================
 * js/ui.js — Referensi DOM, Rendering Arena, Automata Visualizer & Modal
 * ===================================================================== */
(function (global) {
  "use strict";

  const WordChain = (global.WordChain = global.WordChain || {});
  const { ALPHABET, DICTIONARY_LIST, dfa, musicState } = WordChain;

  const el = {
    menuScreen: document.getElementById("menuScreen"),
    gameScreen: document.getElementById("gameScreen"),
    menuDictCount: document.getElementById("menuDictCount"),
    gameDictCount: document.getElementById("gameDictCount"),

    // Buttons
    btnPlayGame: document.getElementById("btnPlayGame"),
    btnHowToPlayMenu: document.getElementById("btnHowToPlayMenu"),
    btnAboutMenu: document.getElementById("btnAboutMenu"),
    btnMusicMenu: document.getElementById("btnMusicMenu"),
    btnMusicGame: document.getElementById("btnMusicGame"),
    btnRestartInGame: document.getElementById("btnRestartInGame"),
    btnHowToPlayGame: document.getElementById("btnHowToPlayGame"),
    btnAboutGame: document.getElementById("btnAboutGame"),
    btnBackMenuTop: document.getElementById("btnBackMenuTop"),
    btnSubmitWord: document.getElementById("btnSubmitWord"),
    btnSurrender: document.getElementById("btnSurrender"),
    btnPlayAgainOver: document.getElementById("btnPlayAgainOver"),
    btnBackMenuOver: document.getElementById("btnBackMenuOver"),

    // Built-in BGM Controls
    musicDock: document.getElementById("musicDock"),
    musicTrackLabel: document.getElementById("musicTrackLabel"),
    musicTrackName: document.getElementById("musicTrackName"),
    musicVolumeSlider: document.getElementById("musicVolumeSlider"),
    btnDockToggleMusic: document.getElementById("btnDockToggleMusic"),

    // Scoreboard
    playerScoreCard: document.getElementById("playerScoreCard"),
    aiScoreCard: document.getElementById("aiScoreCard"),
    playerScoreEl: document.getElementById("playerScoreEl"),
    aiScoreEl: document.getElementById("aiScoreEl"),
    wordCountEl: document.getElementById("wordCountEl"),
    turnBadge: document.getElementById("turnBadge"),
    turnText: document.getElementById("turnText"),

    // Arena
    spotlightMeta: document.getElementById("spotlightMeta"),
    currentWordDisplay: document.getElementById("currentWordDisplay"),
    requiredLetterEl: document.getElementById("requiredLetterEl"),
    wordForm: document.getElementById("wordForm"),
    wordInput: document.getElementById("wordInput"),
    feedbackBox: document.getElementById("feedbackBox"),
    historyList: document.getElementById("historyList"),
    historyCountTag: document.getElementById("historyCountTag"),

    // Automata Visualizer
    dfaCurrentStateEl: document.getElementById("dfaCurrentStateEl"),
    dfaStatusBadge: document.getElementById("dfaStatusBadge"),
    tPrevNode: document.getElementById("tPrevNode"),
    tInputWord: document.getElementById("tInputWord"),
    tNextNode: document.getElementById("tNextNode"),
    metaPrevState: document.getElementById("metaPrevState"),
    metaTargetState: document.getElementById("metaTargetState"),
    metaInputWord: document.getElementById("metaInputWord"),
    metaStatus: document.getElementById("metaStatus"),
    alphabetStatesGrid: document.getElementById("alphabetStatesGrid"),
    nodeQStart: document.getElementById("node-qStart"),
    nodeQDead: document.getElementById("node-qDead"),

    // Modals
    howToPlayModal: document.getElementById("howToPlayModal"),
    aboutModal: document.getElementById("aboutModal"),
    gameOverModal: document.getElementById("gameOverModal"),
    gameOverIcon: document.getElementById("gameOverIcon"),
    gameOverWinner: document.getElementById("gameOverWinner"),
    gameOverReason: document.getElementById("gameOverReason"),
    finalPlayerScore: document.getElementById("finalPlayerScore"),
    finalAiScore: document.getElementById("finalAiScore"),
    finalWordCount: document.getElementById("finalWordCount")
  };

  function initAlphabetStateNodes() {
    el.alphabetStatesGrid.innerHTML = "";
    ALPHABET.forEach((letter) => {
      const stateName = "q" + letter;
      const node = document.createElement("div");
      node.id = "node-" + stateName;
      node.className = "state-node final-state";
      node.textContent = stateName;
      node.title = `State ${stateName} (Final State)`;
      el.alphabetStatesGrid.appendChild(node);
    });
  }

  function initDictionaryInfo() {
    el.menuDictCount.textContent = DICTIONARY_LIST.length;
    el.gameDictCount.textContent = DICTIONARY_LIST.length;
  }

  function updateMusicUI() {
    const on = musicState.isPlaying;

    el.btnMusicMenu.textContent = on ? "🎵 Musik Bawaan: ON" : "🎵 Musik Bawaan: OFF";
    el.btnMusicMenu.className = "btn " + (on ? "btn-music-on" : "btn-secondary");

    el.btnMusicGame.textContent = on ? "🎵 Musik: ON" : "🎵 Musik: OFF";
    el.btnMusicGame.className = "btn btn-sm " + (on ? "btn-music-on" : "btn-secondary");

    el.musicDock.classList.toggle("playing", on);
    el.musicTrackLabel.textContent = on ? "BGM Aktif" : "BGM Bawaan";
    el.musicTrackName.textContent = "Instrumental Offline";
    el.btnDockToggleMusic.textContent = on ? "Hentikan" : "Putar";
    el.btnDockToggleMusic.className = "music-pill-btn" + (on ? "" : " primary");
  }

  function showFeedback(message, type) {
    el.feedbackBox.textContent = message;
    el.feedbackBox.className = "feedback-box " + type;
  }

  function clearFeedback() {
    el.feedbackBox.textContent = "";
    el.feedbackBox.className = "feedback-box hidden";
  }

  function renderSpotlightWord(word, actorLabel) {
    const upper = word.toUpperCase();
    const body = upper.slice(0, -1);
    const lastChar = upper.slice(-1);

    el.spotlightMeta.textContent = actorLabel;
    el.currentWordDisplay.innerHTML = `${body}<span class="last-char">${lastChar}</span>`;

    el.currentWordDisplay.classList.remove("pop");
    void el.currentWordDisplay.offsetWidth;
    el.currentWordDisplay.classList.add("pop");

    el.requiredLetterEl.textContent = lastChar;
  }

  function renderScoreboardAndTurn(gameState) {
    el.playerScoreEl.textContent = gameState.playerScore;
    el.aiScoreEl.textContent = gameState.aiScore;
    el.wordCountEl.textContent = gameState.history.length;

    el.playerScoreCard.classList.remove("active-player");
    el.aiScoreCard.classList.remove("active-ai");

    if (!gameState.isPlaying) {
      el.turnBadge.className = "turn-badge ended-turn";
      el.turnText.textContent = "Permainan Selesai";
      el.wordInput.disabled = true;
      el.btnSubmitWord.disabled = true;
      el.btnSurrender.disabled = true;
      return;
    }

    if (gameState.turn === "player") {
      el.playerScoreCard.classList.add("active-player");
      el.turnBadge.className = "turn-badge player-turn";
      el.turnText.textContent = "Giliran Pemain";
      el.wordInput.disabled = false;
      el.btnSubmitWord.disabled = false;
      el.btnSurrender.disabled = false;
      el.wordInput.focus();
    } else {
      el.aiScoreCard.classList.add("active-ai");
      el.turnBadge.className = "turn-badge ai-turn";
      el.turnText.textContent = "Komputer Berpikir...";
      el.wordInput.disabled = true;
      el.btnSubmitWord.disabled = true;
      el.btnSurrender.disabled = false;
    }
  }

  function renderHistory(history) {
    el.historyList.innerHTML = "";
    el.historyCountTag.textContent = `${history.length} kata`;

    const reversed = [...history].reverse();
    reversed.forEach((entry) => {
      const li = document.createElement("li");
      li.className = "history-item";

      const upper = entry.word.toUpperCase();
      const first = upper[0];
      const middle = upper.slice(1, -1);
      const last = upper.length > 1 ? upper[upper.length - 1] : "";

      let pillClass = "player";
      let pillLabel = "Pemain";
      if (entry.actor === "ai") {
        pillClass = "ai";
        pillLabel = "Komputer";
      } else if (entry.actor === "starter") {
        pillClass = "starter";
        pillLabel = "Pembuka";
      }

      li.innerHTML = `
        <div class="history-left">
          <span class="history-index">#${entry.index}</span>
          <span class="actor-pill ${pillClass}">${pillLabel}</span>
          <span class="history-word"><span class="hl-first">${first}</span>${middle}<span class="hl-last">${last}</span></span>
        </div>
        <span class="history-transition">${entry.fromState} → ${entry.toState}</span>
      `;
      el.historyList.appendChild(li);
    });
  }

  function renderAutomataVisualizer(transitionView, isDeadTriggered = false) {
    document.querySelectorAll(".state-node").forEach((node) => {
      node.classList.remove("is-active", "is-prev", "is-dead-triggered");
    });

    const activeNode = document.getElementById("node-" + dfa.currentState);
    if (activeNode) {
      activeNode.classList.add("is-active");
    }

    if (transitionView && transitionView.from && transitionView.from !== dfa.currentState) {
      const prevNode = document.getElementById("node-" + transitionView.from);
      if (prevNode) {
        prevNode.classList.add("is-prev");
      }
    }

    if (isDeadTriggered) {
      el.nodeQDead.classList.add("is-dead-triggered");
    }

    el.dfaCurrentStateEl.textContent = dfa.currentState;

    if (!transitionView) {
      el.dfaStatusBadge.textContent = "READY";
      el.dfaStatusBadge.className = "status-badge ready";
      el.tPrevNode.textContent = "qStart";
      el.tInputWord.textContent = "—";
      el.tNextNode.textContent = "—";
      el.tNextNode.className = "t-node";
      el.metaPrevState.textContent = "qStart";
      el.metaTargetState.textContent = "—";
      el.metaInputWord.textContent = "—";
      el.metaStatus.textContent = "READY";
      return;
    }

    const statusLabel = transitionView.accepted ? "ACCEPTED" : "REJECTED";
    el.dfaStatusBadge.textContent = statusLabel;
    el.dfaStatusBadge.className = "status-badge " + (transitionView.accepted ? "accepted" : "rejected");

    el.tPrevNode.textContent = transitionView.from;
    el.tInputWord.textContent = transitionView.input || "∅";
    el.tNextNode.textContent = transitionView.to;
    el.tNextNode.className = "t-node " + (transitionView.accepted ? "to-accepted" : "to-rejected");

    el.metaPrevState.textContent = transitionView.from;
    el.metaTargetState.textContent = transitionView.to;
    el.metaInputWord.textContent = transitionView.input || "∅";
    el.metaStatus.textContent = statusLabel;
  }

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove("hidden");
    }
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add("hidden");
    }
  }

  function closeAllModals() {
    closeModal("howToPlayModal");
    closeModal("aboutModal");
    closeModal("gameOverModal");
  }

  WordChain.el = el;
  WordChain.ui = {
    initAlphabetStateNodes,
    initDictionaryInfo,
    updateMusicUI,
    showFeedback,
    clearFeedback,
    renderSpotlightWord,
    renderScoreboardAndTurn,
    renderHistory,
    renderAutomataVisualizer,
    openModal,
    closeModal,
    closeAllModals
  };
})(window);
