/* A flat sheet of parts that talk to each other and are cooled from its face: the average trip grows with the sheet's
   width, the heat in the middle with how many parts share each patch of it. Against a sheet of 330 at a spacing of 1.
   A model of ours, for the shape of the trade. Old repo: src/engines/lens.js sheet. */

export const TODAY = 330;
export default {
  id: 'sheet',
  about: 'How long a trip gets and how hot the middle gets, as parts are added to a flat sheet and spread',
  source: 'a model of ours: trips go with width, heat with the parts under each patch of the face',
  inputs: { spacing: { unit: "times today's", range: [0.7, 1.4], default: 1 }, parts: { unit: 'parts', range: [150, 600], default: TODAY } },
  outputs: { trip: { unit: "times today's", kind: 'modeled' }, heat: { unit: "times today's", kind: 'modeled' } },
  run({ spacing, parts }) { const w = Math.sqrt(parts / TODAY), trip = spacing * w, heat = w / spacing; return { values: { trip, heat }, verdict: `A trip is ${trip.toFixed(2)} times as long, the middle ${heat.toFixed(2)} times as hot.`, tradeoffs: ['Closer is quicker and hotter. On a flat sheet, what one gains the other loses.'], passes: trip <= 1.1 && heat <= 1.1 }; }
};
