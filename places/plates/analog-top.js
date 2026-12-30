/* The Mind, the Machine and the Package of physics that adds (places/stack/analog.js). */
const plate = (ids, door) => (stage, group, b) => {
  const boxes = ids.map((_, i) => [-45 + i * 16, -33 + i * 16, 0.6, 4, -8, 8]); b.add('board', -48, 48, 0, 0.6, -20, 20); boxes.forEach((q, i) => b.add(i % 2 ? 'memory' : 'wait', ...q)); b.done();
  const mid = i => [-39 + i * 16, 4, 0], d = ids.indexOf(door);
  return { update() { b.send(); }, spots: ids.map((id, i) => ({ id, boxes: [boxes[i]], at: mid(i), ...(id === door ? { door: true, down: true } : { name: id }) })), door: { at: mid(d), wide: 12 } };
};
const pile = p => (...a) => { const q = p(...a), floors = Array.from({ length: 6 }, (_, k) => [3, 15, 0.6 + k * 0.6, 1.1 + k * 0.6, -8, 8]); return { ...q, lends: () => ({ floors, blue: floors.map(() => 0), tones: ['memory', 'work'] }) }; };
const takes = p => (...a) => ({ ...p(...a), holds: () => ({ layers: false, places: Array.from({ length: 8 }, (_, i) => { const x = -44 + (i % 4) * 10, z = i < 4 ? -9 : 9; return { over: [x - 4, x + 4, 8, 9, z - 4, z + 4], in: [x - 4, x + 4, 1, 2, z - 4, z + 4] }; }) }) });
export const mind = pile(plate(['says', 'holds', 'hundred', 'learned', 'pieces'], 'pieces'));
export const machine = takes(plate(['pieces', 'rest', 'said', 'way', 'piece'], 'piece'));
export const package_ = plate(['doors', 'floors', 'joint', 'die'], 'die');
