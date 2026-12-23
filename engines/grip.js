/* A hand closing on a stone. Its fingers push in from all round, each to where the hand thinks the stone is; what is
   pushed too far gives way, and presses back by as much as it is stiff. A stiff finger that is told a little wrong does not
   touch, or crushes; a soft one goes on touching, and presses little. The hand knows the stone from its looks: with a few
   it knows a round thing, with more every bump.

   Worked out for one uneven stone, the same every time: its outline as a row of waves, and a look is one wave known. A
   finger holds while it presses between two limits, and the hand while nearly all of them do and together they press
   enough to lift. After a gripper that is a bag of ground coffee, and takes hold of nearly anything without knowing what
   it is (Brown and others, 2010). */

export const FINGERS = 24, WAVES = 12, SQUEEZE = 0.16;   // how far past where it thinks the stone begins the hand closes, against the stone's own size
const LONG = [0, 0, 0.13, 0.085, 0.06, 0.05, 0.036, 0.034, 0.024, 0.022, 0.016, 0.014, 0.012], AT = [0, 0, 0.7, 2.4, 4.4, 1.1, 5.2, 3.3, 0.2, 2.8, 4.9, 1.9, 3.9];   // the stone: how high each wave is, and where it begins
/* the stone's edge at an angle, as far as it is known with so many looks */
export const edgeAt = (a, known = WAVES) => 1 + LONG.reduce((s, h, k) => s + (k <= known ? h * Math.cos(k * a + AT[k]) : 0), 0);
const LEAST = 0.25, MOST = 2, LIFT = 0.72;   // a finger slips under the one and crushes over the other; what all of them must press on average

export default {
  id: 'grip',
  about: 'How many of a hand\'s fingers hold a stone, against how soft they are and how well the hand knows the stone',
  source: 'worked out: springs against a fixed outline; the idea after Brown et al., PNAS 107 (2010)',
  inputs: { soft: { unit: 'how far a finger gives for one push', range: [0.02, 0.4], default: 0.05 }, looks: { unit: 'waves of the outline known', range: [1, WAVES], default: 4 } },
  outputs: { hold: { unit: 'fingers that hold', kind: 'modeled' }, press: { unit: 'of what lifts it', kind: 'modeled' } },
  run({ soft, looks }) {
    const known = Math.round(looks), fingers = Array.from({ length: FINGERS }, (_, i) => { const a = 2 * Math.PI * (i + 0.5) / FINGERS, stone = edgeAt(a), told = edgeAt(a, known) - SQUEEZE, press = Math.max(0, stone - told) / soft / 4; return { a, stone, told, press, is: press < LEAST ? 'slips' : press > MOST ? 'crushes' : 'holds' }; });
    const hold = fingers.filter(f => f.is === 'holds').length, press = fingers.reduce((s, f) => s + Math.min(f.press, MOST), 0) / FINGERS / LIFT, crushed = fingers.some(f => f.is === 'crushes'), passes = !crushed && hold >= FINGERS * 0.9 && press >= 1;
    return { values: { hold, press }, verdict: passes ? 'It holds the stone.' : crushed ? 'It crushes the stone.' : 'The stone slips.', tradeoffs: ['Soft fingers forgive, and lift less.', 'Every look takes time.'], passes, crushed, fingers };
  }
};
