/* What a column draws until its real renderer is ported: the cell, honestly. A filled cell names the old routes it
   comes from, a gap says which system will draw it, a frontier says no real tool exists yet. Any engine judging the
   cell runs live, so the whole pipe (kernel → engine → column) works before the drawing does. */

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function placeholderColumn(system, issue) {
  return {
    system,
    mount(el, ctx) {
      const root = document.createElement('section');
      root.className = 'col col-' + system;
      el.append(root);
      const draw = c => { root.innerHTML = body(c, issue); };
      draw(ctx);
      return { update: draw, unmount: () => root.remove() };
    }
  };
}

function body(ctx, issue) {
  const { cell } = ctx;
  const state = cell.state === 'filled'
    ? `To port from ${cell.from.map(r => `<code>${esc(r)}</code>`).join(', ')}`
    : cell.state === 'gap'
      ? 'A gap: nothing draws this yet'
      : 'The frontier: no real tool exists for this machine yet. An open job, never a guess.';
  const runs = ctx.engines.map(e => {
    const out = ctx.run(e);
    const vals = Object.entries(out.values).map(([k, v]) =>
      `<span class="fig">${v.toPrecision(3)}</span> <span class="unit">${esc(e.outputs[k].unit)}</span>` +
      `<span class="kind kind-${e.outputs[k].kind}">${e.outputs[k].kind}</span>`).join(' ');
    return `<li><span class="eng">${esc(e.id)}</span> ${vals}</li>`;
  }).join('');
  return `<div class="ph ph-${cell.state}">
    <p class="ph-state">${state}</p>
    ${runs ? `<ul class="ph-runs">${runs}</ul>` : ''}
    <p class="ph-note">Placeholder of the ${esc(ctx.levelInfo.name)} column until #${issue} ports it.</p>
  </div>`;
}
