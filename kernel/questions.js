/* The seventeen core questions: the lights that connect the grid. A question lights the cells it connects, across
   places and levels; all content and design hangs from a question, never from a page. A question is never answered
   directly. Wording and icons from the old repo (src/data/frame.js, src/i18n/en/). `lights` is a list of
   [place, level] pairs, filled by issue #11. */

export const QUESTIONS = [
  { id: 'perfect', text: 'Why does a perfect design fail in the real world?',
    icon: 'M5 8l0 0M9 15l0 0M13 6l0 0M17 12l0 0M7 19l0 0M15 18l0 0M19 6l0 0', lights: [] },
  { id: 'dig', text: 'Where does the digital world end and the physical begin?',
    icon: 'M2 16h4V8h6v8h6V8h4', lights: [] },
  { id: 'vn', text: 'How can a whole be more reliable than its parts?',
    icon: 'M5 6l0 0M12 6l0 0M19 6l0 0M5 15l4 4 10-10', lights: [] },
  { id: 'sutton', text: 'Why does more computing keep beating cleverer ideas of human design, and will it always?',
    icon: 'M3 20c6 0 9-4 11-9s4-7 7-7M3 20h18', lights: [] },
  { id: 'moore', text: 'What will be the next Moore\'s law?',
    icon: 'M4 20V5M9 20v-9M14 20v-5M19 20v-2', lights: [] },
  { id: 'line', text: 'Where should the line fall between fixed structure and fluid adaptation?',
    icon: 'M4 4h16v16H4zM12 4v16M15 8h2M15 12h2M15 16h2', lights: [] },
  { id: 'trust', text: 'What can trust rest on when a system is too complex to inspect or test?',
    icon: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8 12l3 3 5-6', lights: [] },
  { id: 'physics', text: 'Should we fight physics to keep logic exact, or let physical law do the computing?',
    icon: 'M2 12c2-5 4-5 6 0s4 5 6 0 4-5 6 0', lights: [] },
  { id: 'eff', text: 'When does greater efficiency cut what we use, and when does it fuel more?',
    icon: 'M13 2L5 14h6l-1 8 8-12h-6z', lights: [] },
  { id: 'nat', text: 'If almost anything in nature can compute, what if anything remains beyond computation?',
    icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18', lights: [] },
  { id: 'geo', text: 'Is the ceiling of intelligence fundamentally a geometry problem: packing parts close to communicate, while spreading them apart to stay cool?',
    icon: 'M4 4h16v16H4zM9 9h6v6H9z', lights: [] },
  { id: 'copy', text: 'To think efficiently as a brain, must a machine give up the power to copy its mind?',
    icon: 'M8 8h12v12H8zM4 16V4h12', lights: [] },
  { id: 'human', text: 'When AI makes generating options free and tools spread to everyone, what can only humans bring, alone and together?',
    icon: 'M7 11V6a1.5 1.5 0 0 1 3 0v5M10 10V4a1.5 1.5 0 0 1 3 0v6M13 10V5a1.5 1.5 0 0 1 3 0v8c0 4-3 7-6.5 7S5 17 5 14v-2a1.5 1.5 0 0 1 3 0', lights: [] },
  { id: 'body', text: 'How much of intelligence comes from computation inside, and how much from the body, its materials, its senses and its interaction with the world?',
    icon: 'M12 3a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5M12 8v6M7 11l5-2 5 2M9 20l3-6 3 6M2 20h20', lights: [] },
  { id: 'emerge', text: 'Under what conditions do interacting parts give rise to capabilities that none of them has alone, and what do scale, organization, information exchange and feedback each contribute?',
    icon: 'M7.5 8.5a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M4 14.5a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M11 14.5a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M12 12.3l0 0', lights: [] },
  { id: 'time', text: 'How do the timescales of computation, memory, learning, and environmental change shape what a system can do, adapt to, and become?',
    icon: 'M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9', lights: [] },
  { id: 'self', text: 'Can a machine build a machine more complex than itself?',
    icon: 'M3 3h18v18H3zM18 18h-5v-5h5M7 7l6 6', lights: [] }
];

export const QUESTION_IDS = QUESTIONS.map(q => q.id);
