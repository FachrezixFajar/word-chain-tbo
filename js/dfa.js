/* =====================================================================
 * js/dfa.js — Implementasi Nyata Deterministic Finite Automaton (DFA)
 *             M = (Q, Σ, δ, q0, F)
 * ===================================================================== */
(function (global) {
  "use strict";

  const WordChain = (global.WordChain = global.WordChain || {});
  const ALPHABET = WordChain.ALPHABET;

  class WordChainDFA {
    constructor(alphabetSet) {
      this.initialState = "qStart";
      this.deadState = "qDead";
      this.finalStates = new Set(ALPHABET.map((ch) => "q" + ch));
      this.states = [this.initialState, ...Array.from(this.finalStates), this.deadState];
      this.alphabet = alphabetSet;

      this.currentState = this.initialState;
      this.previousState = null;
      this.lastInput = null;
      this.lastTransition = null;
    }

    getRequiredLetter(state = this.currentState) {
      if (state === this.initialState || state === this.deadState) {
        return null;
      }
      return state.slice(1);
    }

    delta(state, word) {
      if (state === this.deadState) {
        return this.deadState;
      }

      if (typeof word !== "string" || !word.length) {
        return this.deadState;
      }

      const normalized = word.trim().toLowerCase();
      if (!/^[a-z]+$/.test(normalized)) {
        return this.deadState;
      }

      if (!this.alphabet.has(normalized)) {
        return this.deadState;
      }

      const firstLetter = normalized[0].toUpperCase();
      const lastLetter = normalized[normalized.length - 1].toUpperCase();

      if (state === this.initialState) {
        return "q" + lastLetter;
      }

      const requiredLetter = this.getRequiredLetter(state);
      if (firstLetter === requiredLetter) {
        return "q" + lastLetter;
      }

      return this.deadState;
    }

    evaluateTransition(word) {
      const from = this.currentState;
      const nextState = this.delta(from, word);
      const accepted = this.finalStates.has(nextState);

      return {
        from,
        input: word.trim().toUpperCase(),
        to: nextState,
        accepted
      };
    }

    applyTransition(word) {
      const result = this.evaluateTransition(word);
      if (result.accepted) {
        this.previousState = result.from;
        this.currentState = result.to;
        this.lastInput = result.input;
        this.lastTransition = result;
      }
      return result;
    }

    reset() {
      this.currentState = this.initialState;
      this.previousState = null;
      this.lastInput = null;
      this.lastTransition = null;
    }
  }

  WordChain.WordChainDFA = WordChainDFA;
  WordChain.dfa = new WordChainDFA(WordChain.DICTIONARY_SET);
})(window);
