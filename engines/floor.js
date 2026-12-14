/* The physics floor: how far a chip is from the limits physics sets. Three floors, each from first principles:
   - Energy: erasing one bit costs at least kT ln 2 (Landauer, 1961). Ordinary logic erases bits all the time (a gate
     takes two inputs and gives one output), so this is the floor under the computing every chip does today.
   - Cold: a cold chip has a lower floor, but its heat must be pumped out to the room, and even a perfect refrigerator
     pays (T_room − T) / T for every joule it removes (Carnot). The two cancel exactly.
   - Speed: no signal outruns light; in the glass between a chip's wires light is about half as fast as in vacuum.
     Real wires are far slower still.
   Ported from the old repo's src/engines/floor.js and tests/floor.test.mjs (14 December 2026). Its link to the old
   chip engine stays behind: the chip passes its numbers in as inputs. */

const K_B = 1.380649e-23;     // J/K, Boltzmann's constant, exact (SI 2019)
const C = 299792458;          // m/s, light in vacuum, exact (SI 2019)
/* the relative permittivity of silicon dioxide, the glass between a chip's wires: 3.9, the textbook value for
   thermal SiO2 (S. M. Sze and K. K. Ng, Physics of Semiconductor Devices, 3rd ed., 2007, appendix on SiO2); kept
   from the old engine. Light in it goes at c / √3.9, about 0.51 c. */
const EPS_GLASS = 3.9;
/* the room the heat is pumped out to, an assumption of the model (the old engine's) */
export const T_ROOM = 300;    // K

/* joules to erase one bit at a temperature */
export const landauer = (tempK = T_ROOM) => K_B * tempK * Math.LN2;

/* bits erased by one b-bit multiply-add, at least: an array multiplier is about b × b adder cells, each of which
   throws away at least one bit (three in, two out), plus the sum overwriting its old value. An estimate of the order
   of magnitude, not an exact count. 288 for 16 bits, the input's default. */
export const bitsErased = b => b * b + 2 * b;

/* per bit erased at temperature T: the chip's floor, a refrigerator's cost to pump that heat up to the room, and
   both against the room's floor. eff: the refrigerator's share of the ideal (Carnot) performance, 0..1. */
export function cold(tempK, eff = 1) {
  const chip = landauer(tempK), room = landauer(T_ROOM);
  const pump = tempK >= T_ROOM ? 0 : chip * (T_ROOM - tempK) / tempK / Math.max(1e-6, eff);
  return { chip, pump, total: chip + pump, room, ratio: (chip + pump) / room };
}

/* the temperatures to try: liquid helium, liquid nitrogen, a freezer's far end, the room */
export const TEMPS = [4, 77, 200, 300];

/* millimetres light in glass goes in one tick of a clock of `ghz` */
export const reach = ghz => C / Math.sqrt(EPS_GLASS) * (1e-9 / ghz) * 1000;

export default {
  id: 'floor',
  about: 'How far a chip is from the limits physics sets: the energy to erase its bits, the cost of cold, and light per tick',
  source: "old repo src/engines/floor.js; Landauer (1961), Carnot, and the speed of light in silicon dioxide",
  inputs: {
    temperature: { unit: 'K', range: [1, 500], default: 300 },
    efficiency: { unit: 'share of Carnot', range: [0.01, 1], default: 1 },
    bits: { unit: 'bits erased per operation', range: [1, 10000], default: bitsErased(16) },
    clock: { unit: 'GHz', range: [0.1, 10], default: 2 }
  },
  outputs: {
    floor: { unit: 'J per operation', kind: 'modeled' },
    cooling: { unit: 'J per operation', kind: 'modeled' },
    versusRoom: { unit: '× the room floor', kind: 'modeled' },
    reach: { unit: 'mm per tick', kind: 'modeled' }
  },
  run({ temperature, efficiency, bits, clock }) {
    const c = cold(temperature, efficiency);
    /* floor: what the chip itself must spend at its temperature; cooling: what a refrigerator spends to pump that
       heat to the room; versusRoom: the two together against the floor at the room, never below 1 */
    const values = { floor: bits * c.chip, cooling: bits * c.pump, versusRoom: c.ratio, reach: reach(clock) };
    return {
      values,
      verdict: `At least ${values.floor.toExponential(2)} J an operation at ${temperature} K; ${values.versusRoom.toFixed(2)} times the room's floor once its heat is pumped out. Light goes ${values.reach.toFixed(1)} mm a tick.`,
      tradeoffs: ['Cooling lowers the chip\'s floor and pays it back, exactly at best, to pump the heat out.', 'A faster clock leaves light less of the chip to cross in a tick.']
    };
  }
};
