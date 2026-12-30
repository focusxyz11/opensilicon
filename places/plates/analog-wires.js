/* The Chip, the Block, the Gate and the Switch of physics that adds (places/stack/analog.js). */
const plate = (ids, door) => (stage, group, b) => {
  const boxes = ids.map((_, i) => [-45 + i * 16, -33 + i * 16, 0.6, 4, -8, 8]); b.add('board', -48, 48, 0, 0.6, -20, 20); boxes.forEach((q, i) => b.add(i % 2 ? 'memory' : 'wait', ...q)); b.done();
  const mid = i => [-39 + i * 16, 4, 0], d = ids.indexOf(door);
  return { update() { b.send(); }, spots: ids.map((id, i) => ({ id, boxes: [boxes[i]], at: mid(i), ...(id === door ? { door: true, down: true } : { name: id }) })), door: { at: mid(d), wide: 12 } };
};
export const chip = plate(['fields', 'floor', 'readers', 'part'], 'part');
export const blocks = plate(['comes', 'kept', 'wire', 'reader', 'cell'], 'cell');
export const gate = plate(['empty', 'through'], 'through');
export const switch_ = plate(['held', 'stream', 'pull', 'atoms'], 'atoms');
