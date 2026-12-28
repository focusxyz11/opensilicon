/* The lab writes its own map. Nobody describes by hand what is built, what is guessed or what waits: this reads it from
   the atlas and the words and writes MAP.md. `npm run map` after a change; the tests fail while MAP.md is behind. */

import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { PLACES, LAYERS, MACHINES, MADE, STACK, ADDRESSES, FOLLOWED, FINDINGS, QUESTIONS, placesOf } from './atlas.js';
import { promises, UNITS } from '../machines/index.js';
import { LEVEL_IDS } from '../kit/levels.js';
import { ENGLISH, LANGUAGES, word, wordsAt } from '../words/index.js';
import { FACTS } from '../engines/data/facts.js';
import { BRAIN } from '../engines/data/brain.js';
import SAID from '../words/en/brain.js';
import { valuesAt } from './numbers.js';

const count = v => (typeof v === 'string' ? v.split(/\s+/).filter(Boolean).length : Object.values(v).reduce((n, x) => n + count(x), 0));
export function map() {
  const v = valuesAt({ supply: 1.8, alive: 240, heat: 100, passes: true, reads: '1' }), fill = s => s.replace(/\{(\w+)\}/g, (all, k) => v[k] ?? all);
  const level = l => word(`lab.levels.${l}.name`), ways = [STACK, ...LEVEL_IDS];
  return `# The map

Written by \`npm run map\` from the atlas and the words. Never edit it by hand.

**One stack of ${LAYERS.length} layers, ${PLACES.length} places in all, ${ADDRESSES.length} addresses built**, ${MACHINES.length} machines, about ${(Math.round(count(ENGLISH) / 1000) * 1000).toLocaleString('en-US')} words, ${LANGUAGES.length === 1 ? 'one language' : `${LANGUAGES.length} languages`}, ${FACTS.length} sourced facts, ${QUESTIONS.length} big questions, each with a picture of its own.

| Place | What it is | ${ways.map(level).join(' | ')} | Heat |
| --- | --- | ${ways.map(() => ':-:').join(' | ')} | :-: |
${PLACES.map(p => `| ${p.layer === undefined ? word(`${p.id}.rail`) : `**${word(`${p.id}.rail`)}**`} | ${word(`${p.id}.line`)} | ${ways.map(l => (p.levels[l] ? '●' : '○')).join(' | ')} | ${p.follow?.heat ? '●' : '○'} |`).join('\n')}

A layer is in bold; the others are the whole, and the wires between Block and Gate.

Heat can be followed through every place marked in the last column: ${FOLLOWED.length} findings more.

## The machines

| Machine | Its problem | ${LAYERS.map(p => word(`${p.id}.rail`)).join(' | ')} |
| --- | --- | ${LAYERS.map(() => '---').join(' | ')} |
${MACHINES.map((m, i) => `| ${word(i ? `${m.id}.rail` : 'whole.machine')} | ${Object.entries(m.troubles).map(([k, p]) => `${word(`${p}.rail`)}: ${word(`${i ? m.id : 'lab.frame'}.${k}`)}`).join('<br>')} | ${Object.values(m.layers).map(l => (l.is === 'gone' ? `gone, into the ${word(`${l.goes}.rail`)}` : `${l.is === 'new' && i ? '**new**, ' : ''}${l.known}`)).join(' | ')} |`).join('\n')}

A layer in bold is another than today's. *Built*: somebody made it and measured. *Worked out*: only calculated, by those who study it. *Ours*: a guess.

What each layer promises the one above it, where a file says so (\`machines/\`); the others pass it on:

${MACHINES.flatMap(m => Object.entries(promises(m)).filter(([id]) => m.layers[id].gives).reverse().map(([id, p]) => `- ${word(`${m.id}.rail`)}, ${word(`${id}.rail`)}: ${Object.entries(p).map(([k, x]) => `${Number(x.toPrecision(2)).toLocaleString('en-US')} ${UNITS[k]}`).join(', ')}`)).join('\n')}

Each goes through every layer: ${MADE.length} findings more, at \`place/stack~machine\`.

## Beside a brain

The same eight layers in a brain, beside today's machine: \`brain/\`, from ${BRAIN.length} sourced facts of its own. It is not in the race, for it does other work. Its parts can be borrowed for today's machine, any of them together, and are judged by one law, \`engines/mix.js\`: its gate at the Switch (\`brain/#switch~gate\`), its contacts at the Block (\`brain/#blocks~contact\`), and with both the gate lies in the memory's own switches (\`brain/#~both\`). A whole cell, borrowed at the Gate, makes a machine whose contacts do the sums themselves, and needs far more chips (\`brain/#gate~cell\`, \`brain/#package~cell\`). Its fold, borrowed at the Chip, piles today's machine up until it is too warm (\`brain/#package~fold\`); its vessels, at the Machine, cool it from inside (\`brain/#package~folded\`), and their water has its price: a pump, and a gap as high as the chips beside it (\`engines/veins.js\`). Every machine made of them has an address by its parts, as \`brain/#~gate+fold\`. Whoever needs a machine (\`lab/needs.js\`) comes here too.

| Layer | In a brain | Our guess |
| --- | --- | --- |
${LAYERS.map(p => `| ${word(`${p.id}.rail`)} | ${SAID.layers[p.id].much} | ${SAID.layers[p.id].guess} |`).join('\n')}

## What we guess

| Address | Our guess |
| --- | --- |
${FINDINGS.map(a => `| \`${a.address}\` | ${fill(wordsAt(a.address).guess)} |`).join('\n')}

## Where each big question waits

${QUESTIONS.map(q => `- **${word(`questions.${q.id}.ask`)}** \`#ask-${q.id}\`, in ${placesOf(q.id).map(p => word(`${p}.rail`)).join(', ')}`).join('\n')}
`;
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) writeFileSync(new URL('../MAP.md', import.meta.url), map());
