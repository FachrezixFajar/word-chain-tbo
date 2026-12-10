/* =====================================================================
 * js/ai.js — Logika Pemilihan Kata Komputer (Bot Kamus)
 * ===================================================================== */
(function (global) {
  "use strict";

  const WordChain = (global.WordChain = global.WordChain || {});
  const DICTIONARY_LIST = WordChain.DICTIONARY_LIST;

  function getValidCandidates(requiredLetterLower, usedWords) {
    return DICTIONARY_LIST.filter(
      (word) => word[0] === requiredLetterLower && !usedWords.has(word)
    );
  }

  function hasFollowUpWord(word, usedWords) {
    const nextChar = word[word.length - 1];
    return DICTIONARY_LIST.some(
      (candidate) =>
        candidate[0] === nextChar &&
        candidate !== word &&
        !usedWords.has(candidate)
    );
  }

  function pickOpeningWord() {
    const richStarters = DICTIONARY_LIST.filter((word) => {
      const lastChar = word[word.length - 1];
      const followUps = DICTIONARY_LIST.filter(
        (w) => w[0] === lastChar && w !== word
      );
      return followUps.length >= 5;
    });

    const pool = richStarters.length > 0 ? richStarters : DICTIONARY_LIST;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function chooseComputerWord(requiredLetterLower, usedWords) {
    const candidates = getValidCandidates(requiredLetterLower, usedWords);
    if (candidates.length === 0) {
      return null;
    }

    const playableCandidates = candidates.filter((word) =>
      hasFollowUpWord(word, usedWords)
    );

    const pool = playableCandidates.length > 0 ? playableCandidates : candidates;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  WordChain.ai = {
    getValidCandidates,
    hasFollowUpWord,
    pickOpeningWord,
    chooseComputerWord
  };
})(window);
