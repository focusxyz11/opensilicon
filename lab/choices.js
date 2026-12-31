/* The five choices (the owner, 29 December 2026): what every big question, and every machine that is not today's, is about. An invention is a way out of a choice that
   everybody thought they had to make. Which stands under which is our own sorting, and the page says so; their words are words/en/lab.js, `choices`.
   asks: its questions, the easiest to begin with first; tries: the machines that try something about it. A new question or a new machine takes its place here: tests/seventeen.test.js. */
export const CHOICES = [
  { id: 'close', asks: ['geometry', 'efficiency', 'physics'], tries: ['adds', 'beneath', 'flows'] },
  { id: 'fixed', asks: ['fluid', 'copy', 'time'], tries: ['cast', 'taught'] },
  { id: 'perfect', asks: ['perfect', 'whole', 'digital', 'trust'], tries: ['analog'] },
  { id: 'more', asks: ['compute', 'moore', 'emergence', 'build'], tries: [] },
  { id: 'lived', asks: ['body', 'nature', 'humans'], tries: [] }
];
export const choiceOf = id => CHOICES.find(c => c.asks.includes(id));
