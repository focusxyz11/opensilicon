/* The address always says where you are: `#/<place>/<level>`. It is how a moment is shared. An unknown place opens
   the first place; an unknown or missing level opens the first level. Pure: tested in node. */

export function parseAddress(hash, placeIds, levelIds) {
  const [place, level] = String(hash || '').replace(/^#\/?/, '').split('/').filter(Boolean);
  return {
    place: placeIds.includes(place) ? place : placeIds[0] ?? null,
    level: Math.max(0, levelIds.indexOf(level))
  };
}

export const addressOf = (place, levelId) => `#/${place}/${levelId}`;
