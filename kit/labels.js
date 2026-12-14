/* Labels: HTML over the world at 3D points, never words drawn into the scene, so any length works. Each label
   follows its point, hides when its point is behind the camera or off screen, and never covers another: the more
   important one keeps its place, the other waits until there is room. The frame's words come first of all: a label
   never covers the question, the number, the caption, the meters or the bar at the bottom (keepClear). A label that
   would run off the edge of the screen waits too. A label's opacity can be set every frame, so
   names fade with the level they belong to. From before-zero's stage/labels.js. */

const GAP = 6;

export function createLabels(THREE, host) {
  const list = [];
  const v = new THREE.Vector3();
  return {
    /* add(object, [x, y, z], text, { rank, cls }) → the label; label.opacity can change every frame */
    add(obj, offset, text, o = {}) {
      const el = document.createElement('span');
      el.className = 'label ' + (o.cls || '');
      el.textContent = text;
      host.append(el);
      const L = { obj, offset: new THREE.Vector3(...offset), el, rank: o.rank ?? 0, opacity: 1, owner: o.owner ?? null };
      list.push(L);
      return L;
    },
    /* keepClear: boxes [left, top, right, bottom] in the host's pixels that no label may cover (the frame's words) */
    update(camera, w, h, focus = null, keepClear = []) {
      const placed = [...keepClear];
      for (const L of list) {
        L.obj.updateWorldMatrix(true, false);
        v.copy(L.offset).applyMatrix4(L.obj.matrixWorld).project(camera);
        L.on = (focus === null || L.owner === null || L.owner === focus) && L.opacity > 0.02 && L.obj.visible !== false && v.z > -1 && v.z < 1 && Math.abs(v.x) < 1.02 && Math.abs(v.y) < 1.02;
        L.px = ((v.x + 1) / 2) * w;
        L.py = ((1 - v.y) / 2) * h;
      }
      for (const L of [...list].sort((a, b) => b.rank - a.rank)) {
        if (L.on) {
          const bw = L.el.offsetWidth || 80, bh = L.el.offsetHeight || 22;
          const box = [L.px - bw / 2, L.py - bh, L.px + bw / 2, L.py];
          const offScreen = box[0] < GAP || box[2] > w - GAP || box[1] < GAP || box[3] > h - GAP;   // never cut off at an edge
          if (offScreen || placed.some(p => box[0] < p[2] + GAP && p[0] < box[2] + GAP && box[1] < p[3] + GAP && p[1] < box[3] + GAP)) L.on = false;
          else placed.push(box);
        }
        L.el.style.opacity = L.on ? String(L.opacity) : '0';
        if (L.on) L.el.style.transform = `translate(${L.px.toFixed(1)}px, ${L.py.toFixed(1)}px) translate(-50%, -100%)`;
      }
    },
    clear() {
      for (const L of list) L.el.remove();
      list.length = 0;
    }
  };
}
