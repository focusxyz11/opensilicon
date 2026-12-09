/* Labels: HTML over the world at 3D points, never words drawn into the scene, so any language and any length works.
   Each label follows its point, hides when its point is behind the camera, off screen or outside its distance range,
   and a label never covers another: the more important one keeps its place, the other waits until there is room.
   Labels belong to a layer ('island' or 'place') so a place's labels go when the place is cleared. From the old
   repo's src/v2/kit3d.js. */

const GAP = 6;

export function createLabels(THREE, host) {
  const list = [];
  const v = new THREE.Vector3();
  return {
    /* add(obj, [x, y, z], text, { layer, cls, button, data, near, far, rank, onClick }) */
    add(obj, offset, text, o = {}) {
      const el = document.createElement(o.button || o.onClick ? 'button' : 'span');
      el.className = 'label3 ' + (o.cls || '');
      el.textContent = text;
      if (el.tagName === 'BUTTON') el.type = 'button';
      if (o.data) Object.entries(o.data).forEach(([k, val]) => { el.dataset[k] = val; });
      if (o.onClick) el.addEventListener('click', o.onClick);
      host.append(el);
      const L = { obj, offset: new THREE.Vector3(...(offset || [0, 0, 0])), el, layer: o.layer || 'place',
        near: o.near ?? 0, far: o.far ?? Infinity, rank: o.rank ?? 0, show: true };
      list.push(L);
      return L;
    },
    update(camera, w, h) {
      const placed = [];
      for (const L of list) {
        L.obj.updateWorldMatrix(true, false);
        v.copy(L.offset).applyMatrix4(L.obj.matrixWorld);
        const dist = v.distanceTo(camera.position);
        v.project(camera);
        L.on = L.show && v.z > -1 && v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05 && dist >= L.near && dist <= L.far;
        L.px = (v.x + 1) / 2 * w; L.py = (1 - v.y) / 2 * h;
      }
      /* the most important first; a label that would cover one already placed waits */
      for (const L of [...list].sort((a, b) => b.rank - a.rank)) {
        if (L.on) {
          const bw = L.el.offsetWidth || 80, bh = L.el.offsetHeight || 24;
          const box = [L.px - bw / 2, L.py - bh, L.px + bw / 2, L.py];
          if (placed.some(p => box[0] < p[2] + GAP && p[0] < box[2] + GAP && box[1] < p[3] + GAP && p[1] < box[3] + GAP)) L.on = false;
          else placed.push(box);
        }
        L.el.classList.toggle('label3-off', !L.on);
        if (L.on) L.el.style.transform = `translate(${L.px.toFixed(1)}px, ${L.py.toFixed(1)}px) translate(-50%, -100%)`;
      }
    },
    /* remove a layer's labels (or all) */
    clear(layer) {
      for (let i = list.length - 1; i >= 0; i--) if (!layer || list[i].layer === layer) { list[i].el.remove(); list.splice(i, 1); }
    },
    list
  };
}
