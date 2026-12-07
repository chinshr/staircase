export const rise = 98.5;
export const flightRisers = 12;
export const treads = 11;
export const closet = 128;
export const benchmark = 80;
export const defaults = { landing: 32, drop: 7.58, tread: 9, opening: 128, overhead: 86, customOverhead: null };

export function calculate({ landing, drop, tread, opening, overhead, customOverhead }) {
  const flightRiser = (rise - drop) / flightRisers;
  const footprint = landing + treads * tread;
  const nosing = Math.max(0, (footprint - opening) / tread * flightRiser);
  const obstructionHeight = customOverhead ?? overhead;
  const headroom = obstructionHeight - nosing;
  return {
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
