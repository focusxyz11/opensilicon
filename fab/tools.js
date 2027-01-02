/* What is said of the machines that are cut open, and the one thing a hand changes in each. The numbers are from engines/tools/, the
   words from words/en/fab.js and words/en/stories/fab.js, the picture is in places/fab/inside/. For each kind:
   hand: what may be pulled, { name, min, max, step, value, set, says, why }, and at which of its parts (on); fill: the numbers its
   stories name; clock: the line under the picture; wafer: the part on which the wafer lies, so that the one that is followed is named there. */

import { making } from '../engines/data/making.js';
import * as printer from '../engines/tools/print.js';
import * as carver from '../engines/tools/carve.js';
import * as filler from '../engines/tools/fill.js';
import * as polisher from '../engines/tools/polish.js';
import * as coverer from '../engines/tools/cover.js';

const round = v => String(Math.round(v)), in100 = v => round(100 * v), long = v => v.toLocaleString('en-US');
/* a hand that goes by steps that grow: as many for ten to twenty as for a hundred to two hundred */
const BY = 100, toHand = (v, { least, most }) => Math.round(BY * Math.log(v / least) / Math.log(most / least)), fromHand = (u, { least, most }) => { const v = least * (most / least) ** (u / BY), p = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; };
/* how long, in the unit one would use */
const lasts = (s, say) => (s < 100 ? say('line.seconds', { n: round(s) }) : say('line.minutes', { n: round(s / 60) }));
/* said again only when it has changed: working it out takes a moment */
const once = (key, tell) => { let was, s; return () => { const k = key(); if (k !== was) { was = k; s = tell(); } return s; }; };

export const TOOLS = {
  print: {
    on: ['print', 'spot'], wafer: 'stage',
    hand: (h, say) => { const { LIGHT, GIVEN, speedAt, straysAt } = printer; return { name: say('line.light.name'), min: LIGHT.least, max: LIGHT.most, step: 1, value: () => h.light, set: v => { h.light = v; }, says: once(() => h.light, () => say('line.light.says', { hour: `${h.light < GIVEN[0] || h.light > GIVEN[1] ? '≈ ' : ''}${round(speedAt(h.light).hour)}`, strays: straysAt(h.light).toFixed(1) })), why: say('line.light.why') }; },
    fill: h => { const { DROPS, BACK, BOUNCES, ARRIVES, SMALLER, PLACES, SPOT, TAKEN, speedAt, grains } = printer, v = speedAt(h.light); return { each: long(DROPS), back: in100(BACK), bounces: round(BOUNCES), arrives: in100(ARRIVES), smaller: round(SMALLER), places: round(PLACES), lit: v.lit.toFixed(2), drops: long(Math.round(v.drops / 100) * 100), wide: round(SPOT.wide), taken: round(grains(h.light) * TAKEN) }; },
    clock: (c, part, say) => { const p = 10 ** Math.floor(Math.log10(c.slower)); return say(part === 'drop' ? 'line.clockDrop' : 'line.clock', { slower: long(c.steady ? c.slower : Math.round(c.slower / p) * p), place: round(c.place), places: round(printer.PLACES) }); }
  },
  carve: {
    on: ['carve', 'glow', 'pull', 'trench'], wafer: 'pull',
    hand: (h, say) => { const { VOLTS, CUT, digAt } = carver; return { name: say('line.volts.name'), min: 0, max: BY, step: 1, value: () => toHand(h.volts, VOLTS), set: u => { h.volts = fromHand(u, VOLTS); }, says: once(() => h.volts, () => { const d = digAt(h.volts); return say('line.volts.says', { volts: long(h.volts), time: lasts(d.seconds, say), widest: round(d.widest), open: round(CUT.open) }); }), why: say('line.volts.why') }; },
    fill: h => { const { CUT, digAt, leanAt, speedAt } = carver, d = digAt(h.volts); return { lean: leanAt(h.volts).toFixed(1), fast: round(speedAt(h.volts)), open: round(CUT.open), deep: round(CUT.deep), film: round(d.film), filmAll: round(CUT.film), widest: round(d.widest) }; },
    clock: (c, part, say) => say('line.clockCarve', { slower: round(c.slower / 1e6), quicker: round(c.quicker) })
  },
  fill: {
    on: ['fill', 'bath', 'hung', 'round', 'filled'], wafer: 'hung',
    hand: (h, say) => { const { CURRENT, MIDDLES, fillAt } = filler; return { name: say('line.current.name'), min: 0, max: BY, step: 1, value: () => toHand(h.current, CURRENT), set: u => { h.current = fromHand(u, CURRENT); }, says: once(() => `${h.current}|${h.after.volts}`, () => { const d = fillAt(h.current, h.after.volts); return say('line.current.says', { current: String(Number(h.current.toPrecision(2))), time: lasts(d.seconds, say), holes: say(`line.current.${['none', 'one', 'some', 'some', 'all'][d.holed]}`, { holed: round(d.holed), trenches: round(MIDDLES.length) }), dug: carver.digAt(h.after.volts).widest > 1.1 * filler.CUT.open ? say('line.current.dug') : '' }).trim(); }), why: say('line.current.why') }; },
    fill: h => { const { CUT, EACH, WAFER, fillAt, rateAt, ampsAt, IN_NM3, atomsAt } = filler, d = fillAt(h.current, h.after.volts); return { charges: round(EACH), amps: ampsAt(h.current).toFixed(1), rate: round(rateAt(h.current) * 60), turns: round(WAFER.turns), least: round(WAFER.least), most: round(WAFER.most), settles: round(atomsAt(h.current)), inNm: round(IN_NM3), empty: in100(d.empty), open: round(CUT.open), deep: round(CUT.deep) }; },
    clock: (c, part, say) => say('line.clockFill', { quicker: round(c.quicker) })
  },
  polish: {
    on: ['polish', 'pad', 'head', 'air', 'slurry', 'flat'], wafer: 'head',
    hand: (h, say) => { const { PRESS, polishAt, weighs } = polisher; return { name: say('line.press.name'), min: 0, max: BY, step: 1, value: () => toHand(h.press, PRESS), set: u => { h.press = fromHand(u, PRESS); }, says: once(() => `${h.press}|${h.after.current}|${h.after.after.volts}`, () => { const d = polishAt(h.press, h.after.current, h.after.after.volts); return say('line.press.says', { press: String(Number(h.press.toPrecision(3))), kg: round(weighs(h.press)), time: d.seconds < 9.5 ? say('line.seconds', { n: d.seconds.toFixed(1) }) : lasts(d.seconds, say), hollow: d.hollow.toFixed(1), holes: filler.fillAt(h.after.current, h.after.after.volts).holed ? say('line.press.holes') : '' }).trim(); }), why: say('line.press.why') }; },
    fill: h => { const { TURNS, SLIDES, WIDE, polishAt, forceAt, weighs, unevenAt } = polisher, d = polishAt(h.press, h.after.current, h.after.after.volts); return { padTurns: round(TURNS.pad), waferTurns: round(TURNS.wafer), ml: round(TURNS.slurry), slides: SLIDES.toFixed(1), across: round(WIDE), force: long(Math.round(forceAt(h.press) / 10) * 10), kg: round(weighs(h.press)), uneven: round(unevenAt(0)), nearly: in100(unevenAt(TURNS.wafer) - 1), hollow: d.hollow.toFixed(1), worn: d.worn.toFixed(1), left: in100(1 - (d.hollow + d.worn) / filler.CUT.deep) }; },
    clock: (c, part, say) => say(part === 'flat' ? 'line.clockFlat' : part ? 'line.clockDrop' : 'line.clockPolish', { slower: round(c.slower), grains: round(c.grains / 1e6) })
  },
  cover: {
    on: ['cover', 'empty', 'seat', 'film'], wafer: 'hot',
    hand: (h, say) => { const { WAIT, coverAt } = coverer, n = s => String(Number(s.toPrecision(2))); return { name: say('line.wait.name'), min: 0, max: 40, step: 1, value: () => Math.round(40 * Math.log(h.wait / WAIT.least) / Math.log(WAIT.most / WAIT.least)), set: u => { h.wait = Number((WAIT.least * (WAIT.most / WAIT.least) ** (u / 40)).toPrecision(2)); }, says: once(() => h.wait, () => { const r = coverAt(h.wait), many = r.grains.length; return say('line.wait.says', { wait: n(h.wait), turns: round(coverer.TURNS), time: lasts(r.seconds, say), dust: say(`line.wait.${r.full ? 'full' : many > 1 ? 'some' : many ? 'one' : 'none'}`, { many: round(many) }) }); }), why: say('line.wait.why') }; },
    fill: h => { const { LETS, SEAT, coverAt, leftAfter } = coverer, r = coverAt(h.wait), one = 1 / leftAfter(h.wait); return { lets: round(1000 * LETS), heat: round(making('turn-of-gas', 'heat')), share: in100(h.wait / (h.wait + LETS)), oneIn: one < 10 ? one.toFixed(1) : long(Number(one.toPrecision(2))), top: r.top.toFixed(1), wall: r.wall.toFixed(1), turns: round(r.turns), taken: in100(r.lays), lays: (r.lays * SEAT).toFixed(2) }; },
    clock: (c, part, say) => { if (part === 'seat') return say('line.clockSeat', { slower: round(c.one / 1e9) }); const pace = v => { const n = round(Math.max(v, 1 / v)); return n === '1' ? say('line.pace.same') : say(`line.pace.${v > 1 ? 'quicker' : 'slower'}`, { n }); }; return say('line.clockCover', { gas: pace(c.gas), stands: round(c.stands) }); }
  }
};
