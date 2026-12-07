// Code review of the modeled stair against the 2025 California Residential Code (CRC) as adopted by
// Palo Alto (Municipal Code ch. 16.06), including Appendix BO for existing buildings.
//   ok    - meets the prescriptive rule for a new stair (R318.7)
//   maybe - below the prescriptive rule, but inside an existing-stair relief provision
//           (R318.7.9, BO105.8); needs the City to agree that the relief applies
//   no    - outside those relief provisions as well
export const limits = { headroom: 80, riser: 7.75, tread: 10, landing: 36, variation: 0.375, width: 36 };
export const statusLabels = { ok: "Meets code", maybe: "Needs City approval", no: "Not approvable" };

const rank = { ok: 0, maybe: 1, no: 2 };
export const worst = (...statuses) => statuses.reduce((a, b) => (rank[b] > rank[a] ? b : a), "ok");

const tolerance = 0.005; // inches; absorbs rounding in the sliders
const known = (value) => typeof value === "number" && value > 0;
const fmt = (value) => `${Number(value.toFixed(2))}″`;

export function review(settings, result) {
  const { risers, landing, drop, tread, existingHeadroom, existingLanding, existingRiser, existingTread } = settings;
  const existingPitch = known(existingRiser) && known(existingTread) ? Math.atan(existingRiser / existingTread) * 180 / Math.PI : null;

  // Riser and tread relief (R318.7.9, BO105.8.4) exists where the space does not allow a reduction in pitch.
  // A proposal steeper than the existing stair is outside that premise.
  const steeper = existingPitch !== null && result.inclination > existingPitch + 0.05;
  const relief = steeper ? "no" : "maybe";
  const reliefNote = steeper
    ? `The proposed ${result.inclination.toFixed(1)}° pitch is steeper than the existing ${existingPitch.toFixed(1)}°. Relief applies where the pitch cannot be reduced, so a steeper stair falls outside it.`
    : existingPitch === null
      ? "Relief applies where the existing space and construction do not allow a shallower pitch. Enter the existing riser and tread to compare pitch."
      : `The proposed ${result.inclination.toFixed(1)}° pitch is not steeper than the existing ${existingPitch.toFixed(1)}°. Relief applies if the City agrees the space does not allow a shallower pitch.`;
  const reliefSection = "CRC R318.7.9 · App. BO BO105.8.4";

  const checks = [];

  // Headroom
  if (result.headroom >= limits.headroom - tolerance) {
    checks.push({ id: "headroom", label: "Headroom", value: fmt(result.headroom), status: "ok", rule: `${limits.headroom}″ minimum`, section: "CRC R318.7.2", note: "Measured vertically from the nosing line at the end of the floor opening." });
  } else {
    const base = { id: "headroom", label: "Headroom", value: fmt(result.headroom), rule: `${limits.headroom}″ minimum; an altered basement stair may not go below its existing headroom`, section: "CRC R318.7.2 · App. BO BO105.8.2" };
    if (!known(existingHeadroom)) checks.push({ ...base, status: "maybe", note: `${fmt(limits.headroom - result.headroom)} short of ${limits.headroom}″. Allowed only if it is not less than the existing finished headroom. Enter the existing headroom to confirm.` });
    else if (result.headroom >= existingHeadroom - tolerance) checks.push({ ...base, status: "maybe", note: `${fmt(limits.headroom - result.headroom)} short of ${limits.headroom}″, but not less than the existing ${fmt(existingHeadroom)}.` });
    else checks.push({ ...base, status: "no", note: `Reduces headroom below the existing ${fmt(existingHeadroom)}.` });
  }

  // Flight risers
  checks.push(result.flightRiser <= limits.riser + tolerance
    ? { id: "riser", label: "Riser height", value: fmt(result.flightRiser), status: "ok", rule: `${limits.riser}″ maximum`, section: "CRC R318.7.5.1", note: `${risers} equal risers below the landing.` }
    : { id: "riser", label: "Riser height", value: fmt(result.flightRiser), status: relief, rule: `${limits.riser}″ maximum`, section: reliefSection, note: `${fmt(result.flightRiser - limits.riser)} over the maximum. ${reliefNote}` });

  // Step from the upper floor onto a lowered landing
  if (drop > 0) {
    const difference = Math.abs(drop - result.flightRiser);
    const sameFlight = landing < limits.landing - tolerance; // too short to count as a landing, so it reads as a deep tread
    const tooTall = drop > limits.riser + tolerance;
    const uneven = sameFlight && difference > limits.variation + tolerance;
    const base = { id: "topstep", label: "Step onto landing", value: fmt(drop), rule: `${limits.riser}″ maximum; within ⅜″ of the other risers in the same flight` };
    if (!tooTall && !uneven) checks.push({ ...base, status: "ok", section: "CRC R318.7.5.1", note: sameFlight ? `Within ⅜″ of the ${fmt(result.flightRiser)} flight risers.` : "A full-depth landing separates this step from the flight below." });
    else checks.push({ ...base, status: relief, section: reliefSection, note: `${tooTall ? `${fmt(drop - limits.riser)} over the maximum. ` : ""}${uneven ? `Differs from the ${fmt(result.flightRiser)} flight risers by ${fmt(difference)}. ` : ""}${reliefNote}` });
  }

  // Treads
  checks.push(tread >= limits.tread - tolerance
    ? { id: "tread", label: "Tread depth", value: fmt(tread), status: "ok", rule: `${limits.tread}″ minimum`, section: "CRC R318.7.5.2", note: `${result.treads} equal treads, nosing to nosing.` }
    : { id: "tread", label: "Tread depth", value: fmt(tread), status: relief, rule: `${limits.tread}″ minimum`, section: reliefSection, note: `${fmt(limits.tread - tread)} under the minimum. ${reliefNote}` });

  // Upper landing
  if (drop === 0) {
    checks.push({ id: "landing", label: "Upper landing", value: "Flush", status: "ok", rule: "A floor or landing at the top of the flight", section: "CRC R318.7.6", note: "The upper floor itself is the top landing. Confirm 36″ of clear floor in the direction of travel." });
  } else if (landing >= limits.landing - tolerance) {
    checks.push({ id: "landing", label: "Upper landing depth", value: fmt(landing), status: "ok", rule: `${limits.landing}″ minimum in the direction of travel`, section: "CRC R318.7.6", note: "36″ wide, matching the stair." });
  } else {
    const base = { id: "landing", label: "Upper landing depth", value: fmt(landing), rule: `${limits.landing}″ minimum; a landing on an altered basement stair may not go below its existing size`, section: "CRC R318.7.6 · App. BO BO105.8.3" };
    if (!known(existingLanding)) checks.push({ ...base, status: "maybe", note: `${fmt(limits.landing - landing)} under ${limits.landing}″. Allowed only if it is not smaller than the existing landing. Enter the existing landing depth to confirm.` });
    else if (landing >= existingLanding - tolerance) checks.push({ ...base, status: "maybe", note: `${fmt(limits.landing - landing)} under ${limits.landing}″, but not smaller than the existing ${fmt(existingLanding)}.` });
    else checks.push({ ...base, status: "no", note: `Smaller than the existing ${fmt(existingLanding)} landing.` });
  }

  // Width is a fixed reported dimension, not modeled.
  checks.push({ id: "width", label: "Clear width", value: fmt(limits.width), status: "ok", rule: `${limits.width}″ minimum above the handrail`, section: "CRC R318.7.1", note: "Reported width; verify the finished clear opening on site." });

  const status = (id) => checks.find((check) => check.id === id)?.status ?? "ok";
  return {
    checks,
    overall: worst(...checks.map((check) => check.status)),
    headroom: status("headroom"),
    landing: status("landing"),
    stairs: worst(status("riser"), status("tread"), status("topstep")),
  };
}
