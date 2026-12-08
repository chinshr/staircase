// Alternate stair layouts screened against the closet, from sheet SK-03 of the owner concept study
// (228 Fulton Basement Stair, proposed revision 6). Footprints are approximate, illustrative studies,
// not code minimums. `across` is measured across the closet's width, `along` down its length.
// The closet door is in the south wall, off the family room. North of the closet is another closet;
// south is the family room and its windows. Neither side can give up width.
export const closetWidth = 36;

export const views = [
  { id: "conventional", name: "Conventional" },
  { id: "quarter", name: "Quarter-turn" },
  { id: "switchback", name: "Switchback" },
  { id: "spiral", name: "Spiral" },
  { id: "alternating", name: "Alternating tread" },
  { id: "summary", name: "Summary" },
];
export const viewIds = views.map((view) => view.id);

export const fitLabels = { ok: "Preferred", maybe: "Fits · needs City determination", no: "Does not fit the closet" };

export const alternatives = {
  quarter: {
    title: "Quarter-turn stair", across: 96, along: 122, footprint: "About 122″ × 96″",
    basis: "From the entry landing: 6 risers, a 36″ turn landing, then 7 risers at a right angle. SK-03 gives 86″ × 96″ before the entry landing.",
    status: "no",
    constraints: [
      "The second flight turns north, so the floor would have to be cut open through the adjoining closet to the north.",
      "Turned south instead, it would run into the family room toward the windows.",
      "If winders replace the turn landing, they need their own walkline and clear-width review.",
    ],
  },
  switchback: {
    title: "Switchback stair", across: 75, along: 132, footprint: "About 132″ × 75″",
    basis: "From the entry landing: 7 risers, a half landing, then 6 risers back toward the entry, in two 36″ flights with a divider. SK-03 gives 75″ × 96″ before the entry landing.",
    status: "no",
    constraints: [
      "Two flights plus the divider are more than twice the closet's width, so the return flight needs the floor cut open through the adjoining closet to the north.",
      "With the entry landing, the half landing also runs past the end of the closet.",
      "The lower flight runs back toward the entry, changing where the stair arrives in the basement.",
      "The foundation opening would need substantial redesign.",
    ],
  },
  spiral: {
    title: "Spiral stair", across: 60, along: 60, footprint: "About 60″ diameter",
    basis: "A 60″ diameter study. This is a test size, not the code minimum for a spiral.",
    status: "no",
    constraints: [
      "The circle is wider than the 36″ closet, so the floor opening would extend into the adjoining closet to the north.",
      "The turning path and narrow walkline make it hard to carry equipment to the mechanical basement.",
      "Headroom and egress would still need to be checked.",
    ],
  },
  alternating: {
    title: "Alternating tread device", across: 36, along: null, footprint: "36″ wide; length depends on the product",
    basis: "A compact option suggested by the architect. Drawn at 36″ wide after the entry landing; the length shown is illustrative.",
    status: "maybe",
    constraints: [
      "The code limits where an alternating tread device may serve as the required route, so it needs a use and egress determination.",
      "Sizing needs the dimensions of an actual product.",
      "Alternating steps and a much steeper descent are less convenient and less safe for regular basement access.",
    ],
  },
};

export const overrun = (alternative) => Math.max(0, alternative.across - closetWidth);
export const overrunAlong = (alternative, closetLength) => Math.max(0, (alternative.along ?? 0) - closetLength);
