/* What a column draws until its real renderer is brought over: the cell, honestly, in the one world. A soft ring at
   the place, and one caption: where the cell comes from (filled), that nothing draws it yet (gap), or that no real
   tool exists yet (frontier). Any engine judging the cell runs live, its figure in the caption, so the whole pipe
   (kernel → engine → column → world) works before the drawing does. */

export function placeholderColumn(system, issue) {
  return {
    system,
    mount(el, ctx) {
      const { world } = ctx;
      let ring = null;
      if (world) {
        const T = world.THREE, kind = { filled: 'accent', gap: 'slate', frontier: 'warm' }[ctx.cell.state];
        ring = new T.Mesh(new T.TorusGeometry(ctx.spot.w * 0.78, 0.07, 12, 96), world.kit.glow(kind, 1.2));
        ring.rotation.x = Math.PI / 2; ring.position.y = 0.05;
        world.place.add(ring);
      }
      const say = c => ctx.caption.say(text(c, issue));
      say(ctx);
      return {
        update: say,
        unmount() { if (ring) { ring.removeFromParent(); ring.geometry.dispose(); } }
      };
    }
  };
}

function text(ctx, issue) {
  const { cell } = ctx;
  const figures = ctx.engines.map(e => {
    const out = ctx.run(e);
    return Object.entries(out.values).map(([k, v]) => `${v.toPrecision(3)} ${e.outputs[k].unit}`).join(', ');
  }).filter(Boolean).join('; ');
  const state = cell.state === 'filled' ? `${ctx.levelInfo.name} comes from the old ${cell.from[0]}`
    : cell.state === 'gap' ? `Nothing draws ${ctx.placeInfo.name} at ${ctx.levelInfo.name} yet`
      : 'The frontier: no real tool exists for this machine yet';
  return (figures ? `${figures}. ` : '') + `${state} (#${issue}).`;
}
