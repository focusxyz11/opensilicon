/* A ball of parts that all give off heat, and are cooled from outside: how hot its middle gets, and how long a trip between two
   parts is, as the parts are pulled apart. Against the same parts as close as they go. Two things keep the heat in: it has to pass through the
   other parts, which gets easier with the radius (q R² / 6k in the middle of a ball), and then into the air, which
   gets easier with its surface (q R / 3h). How the two share it when the ball is at its closest is ours. */

const THROUGH = 0.5;   // how much of it is the way through the parts, at the closest

export default {
  id: 'ball',
  about: 'How hot the middle of a ball of parts gets and how long a trip between them is, as they are pulled apart',
  source: 'worked out: steady heat in a ball with an even source, cooled at its surface; the share of the two ways is ours',
  inputs: { spacing: { unit: 'times as far as at the closest', range: [1, 3], default: 1 } },
  outputs: { trip: { unit: 'times the shortest', kind: 'modeled' }, heat: { unit: 'times the hottest', kind: 'modeled' } },
  /* the same heat in all comes out of it: what each part gives off does not change, only the room */
  run({ spacing }) { return { values: { trip: spacing, heat: THROUGH / spacing + (1 - THROUGH) / spacing ** 2 } }; }
};
