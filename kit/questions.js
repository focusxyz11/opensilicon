/* The 17 core questions (docs/ARCHITECTURE.md, "The core questions", Standard): the hidden framework, open, never
   answered directly, met one at a time. Kept exactly as written in the old repo: src/i18n/en/core.json, the keys
   home.q.<id>, and field.perfect.q for the benchmark question; copied 13 December 2026. A place names its question
   by id; the stage shows the words, so they are never reworded (tests/stage.test.js). */

export const QUESTIONS = {
  perfect: "Why does a perfect design fail in the real world?",
  dig: "Where does the digital world end and the physical begin?",
  vn: "How can a whole be more reliable than its parts?",
  sutton: "Why does more computing keep beating cleverer ideas of human design, and will it always?",
  moore: "What will be the next Moore's law?",
  line: "Where should the line fall between fixed structure and fluid adaptation?",
  trust: "What can trust rest on when a system is too complex to inspect or test?",
  physics: "Should we fight physics to keep logic exact, or let physical law do the computing?",
  eff: "When does greater efficiency cut what we use, and when does it fuel more?",
  nat: "If almost anything in nature can compute, what if anything remains beyond computation?",
  geo: "Is the ceiling of intelligence fundamentally a geometry problem: packing parts close to communicate, while spreading them apart to stay cool?",
  copy: "To think efficiently as a brain, must a machine give up the power to copy its mind?",
  human: "When AI makes generating options free and tools spread to everyone, what can only humans bring, alone and together?",
  body: "How much of intelligence comes from computation inside, and how much from the body, its materials, its senses and its interaction with the world?",
  emerge: "Under what conditions do interacting parts give rise to capabilities that none of them has alone, and what do scale, organization, information exchange and feedback each contribute?",
  time: "How do the timescales of computation, memory, learning, and environmental change shape what a system can do, adapt to, and become?",
  self: "Can a machine build a machine more complex than itself?"
};
