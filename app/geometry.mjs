export const rise = 98.5;
export const riserCounts = [12, 13]; // risers below the upper landing; one fewer tread than risers
export const closet = 128;
export const benchmark = 80;
export const defaults = { risers: 12, landing: 32, drop: 7.58, tread: 9, opening: 126, overhead: 86, customOverhead: null,
  // Field measurements of the existing stair, in inches; null until entered.
  existingHeadroom: null, existingLanding: null, existingRiser: null, existingTread: null };

export function calculate({ risers, landing, drop, tread, opening, overhead, customOverhead }) {
  const treads = risers - 1;
  const flightRiser = (rise - drop) / risers;
  const footprint = landing + treads * tread;
  const nosing = Math.max(0, (footprint - opening) / tread * flightRiser);
  const obstructionHeight = customOverhead ?? overhead;
  const headroom = obstructionHeight - nosing;
  return {
    treads,
    flightRiser,
    obstructionHeight,
    footprint,
    nosing,
    headroom,
    extension: Math.max(0, footprint - closet),
    shortfall: Math.max(0, benchmark - headroom),
    inclination: Math.atan(flightRiser / tread) * 180 / Math.PI,
  };
}
