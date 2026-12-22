/* The lab writes its own map. Nobody describes by hand what is built, what is guessed or what waits: this reads it from
   the atlas and the words and writes MAP.md. `npm run map` after a change; the tests fail while MAP.md is behind. */

import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { PLACES, ADDRESSES, FOLLOWED, FINDINGS, QUESTIONS, placesOf } from './atlas.js';
import { LEVEL_IDS } from '../kit/levels.js';
import { ENGLISH, LANGUAGES, word, wordsAt } from '../words/index.js';
import { FACTS } from '../engines/data/facts.js';
import { valuesAt } from './numbers.js';

const count = v => (typeof v === 'string' ? v.split(/\s+/).filter(Boolean).length : Object.values(v).reduce((n, x) => n + count(x), 0));
export function map() {
  const v = valuesAt({ supply: 1.8, alive: 240, heat: 100, passes: true, reads: '1' }), fill = s => s.replace(/\{(\w+)\}/g, (all, k) => v[k] ?? all);
  const level = l => word(`lab.levels.${l}.name`), all = PLACES.length * LEVEL_IDS.length;
  return `# The map

Written by \`npm run map\` from the atlas and the words. Never edit it by hand.

**${PLACES.length} places, ${ADDRESSES.length} of ${all} addresses built**, ${count(ENGLISH).toLocaleString('en-US')} words, ${LANGUAGES.length === 1 ? 'one language' : `${LANGUAGES.length} languages`}, ${FACTS.length} sourced facts, ${QUESTIONS.length} big questions, each with a picture of its own.

| Place | ${LEVEL_IDS.map(level).join(' | ')} | Heat |
| --- | ${LEVEL_IDS.map(() => ':-:').join(' | ')} | :-: |
${PLACES.map(p => `| ${word(`${p.id}.rail`)} | ${LEVEL_IDS.map(l => (p.levels[l] ? '●' : '○')).join(' | ')} | ${p.follow?.heat ? '●' : '○'} |`).join('\n')}

Heat can be followed through every place marked in the last column: ${FOLLOWED.length} findings more.

## What we guess

| Address | Our guess |
| --- | --- |
${FINDINGS.map(a => `| \`${a.address}\` | ${fill(wordsAt(a.address).guess)} |`).join('\n')}

## Where each big question waits

${QUESTIONS.map(q => `- **${word(`questions.${q.id}.ask`)}** \`#ask-${q.id}\`, in ${placesOf(q.id).map(p => word(`${p}.rail`)).join(', ')}`).join('\n')}
`;
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) writeFileSync(new URL('../MAP.md', import.meta.url), map());
