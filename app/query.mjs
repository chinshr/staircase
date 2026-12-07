import { defaults, rise, riserCounts } from "./geometry.mjs";

export const ranges = {
  landing: { min: 24, max: 36, step: 1 },
  drop: { min: 0, max: 12, step: 0.01 },
  tread: { min: 7, max: 10, step: 0.05 },
  opening: { min: 100, max: 154, step: 1 },
};
export const obstructions = [[86, "Ceiling"], [78, "Beam"]];

// Query keys, in the order they appear in the URL. "custom" is customOverhead.
const keys = { risers: "risers", landing: "landing", drop: "drop", tread: "tread", opening: "opening", overhead: "overhead", customOverhead: "custom",
  existingHeadroom: "xhead", existingLanding: "xland", existingRiser: "xrise", existingTread: "xtread" };
export const existingFields = ["existingHeadroom", "existingLanding", "existingRiser", "existingTread"];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
// Nearest allowed slider value for a free-form number, e.g. a position dragged on the drawing.
export const snap = (value, { min, max, step }) => Number(clamp(Math.round(value / step) * step, min, max).toFixed(2));
const read = (params, key) => {
  const raw = params.get(key);
  if (raw === null || raw.trim() === "") return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
};

// Missing, malformed or out-of-range values fall back to defaults or are clamped.
export function parseQuery(search) {
  const params = new URLSearchParams(search);
  const settings = { ...defaults };
  for (const [name, { min, max }] of Object.entries(ranges)) {
    const value = read(params, keys[name]);
    if (value !== null) settings[name] = clamp(value, min, max);
  }
  const risers = read(params, keys.risers);
  if (riserCounts.includes(risers)) settings.risers = risers;
  const overhead = read(params, keys.overhead);
  if (obstructions.some(([height]) => height === overhead)) settings.overhead = overhead;
  const custom = read(params, keys.customOverhead);
  if (custom !== null) settings.customOverhead = clamp(custom, settings.overhead, rise);
  for (const name of existingFields) {
    const value = read(params, keys[name]);
    if (value !== null && value > 0) settings[name] = Math.min(value, 200);
  }
  return settings;
}

// Only values that differ from the defaults are written, so the default view keeps a clean URL.
// Unrelated parameters already in the query are preserved.
export function toQuery(settings, search = "") {
  const params = new URLSearchParams(search);
  for (const [name, key] of Object.entries(keys)) {
    const value = settings[name];
    if (value === null || value === defaults[name]) params.delete(key);
    else params.set(key, String(value));
  }
  return params.toString();
}
