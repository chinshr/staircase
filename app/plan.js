import { useRef } from "react";
import { closetWidth } from "./alternatives.mjs";
import { ranges, snap } from "./query.mjs";
import { closet } from "./geometry.mjs";

const inches = (value) => `${Number(value.toFixed(2))}″`;
// Same horizontal scale and origin as the side elevation, so the two drawings line up.
const x = (distance) => 118 + distance * 3.5;
const top = 62;
const bottom = top + closetWidth * 3.5;
const middle = (top + bottom) / 2;

// Top view of the conventional stair. The closet door is in the long wall at the landing end.
export function StairPlan({ settings, result, verdict, change }) {
  const svg = useRef(null);
  // Pointer position along the run, in inches from the start of the landing.
  const locate = (event) => (new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.current.getScreenCTM().inverse()).x - 118) / 3.5;
  const draggable = (apply) => ({
    onPointerDown: (event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); },
    onPointerMove: (event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) apply(locate(event)); },
  });
  const { landing, drop, tread, opening } = settings;
  const { treads, footprint, extension } = result;
  const run = treads * tread;
  const doorStart = 2;
  const doorEnd = Math.min(32, landing);
  const treadLines = Array.from({ length: treads }, (_, index) => `M ${x(landing + index * tread)} ${top} V ${bottom}`).join(" ");
  const dragLanding = draggable((distance) => change("landing", snap(distance, ranges.landing)));
  const dragFoot = draggable((distance) => change("tread", snap((distance - landing) / treads, ranges.tread)));
  const dragOpening = draggable((distance) => change("opening", snap(distance, ranges.opening)));
  const tick = (distance) => `M ${x(distance)} ${top - 30} v 12`;

  return <figure>
    <svg ref={svg} viewBox="0 0 690 262" role="img" aria-labelledby="plan-view-title plan-view-description">
      <title id="plan-view-title">Staircase top view</title>
      <desc id="plan-view-description">The closet is {closetWidth} inches wide and {closet} inches long, entered through a door at the bottom left onto a {landing} inch landing. {treads} treads of {tread} inches run to the right for a total footprint of {inches(footprint)}{extension > 0 ? `, ${inches(extension)} beyond the closet` : ", inside the closet"}.</desc>
      <defs>
        <pattern id="beyond-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M 0 0 V 8" stroke="#8a9aa0" strokeWidth="2" /></pattern>
      </defs>
      <rect width="690" height="262" fill="#f5f9f9" />
      {extension > 0 && <rect x={x(closet)} y={top} width={(footprint - closet) * 3.5} height={bottom - top} fill="url(#beyond-hatch)" />}
      <rect x={x(0)} y={top} width={landing * 3.5} height={bottom - top} className={`plan-landing ${verdict.landing}`} />
      <path d={`M ${x(landing)} ${top} H ${x(footprint)} V ${bottom} H ${x(landing)} ${treadLines}`} className={`stairs ${verdict.stairs}`} />
      {Array.from({ length: treads }, (_, index) => <text key={index} x={x(landing + (index + .5) * tread)} y={top + 16} textAnchor="middle" className="plan-note">{index + 1}</text>)}
      <path d={`M ${x(landing + 5)} ${middle} H ${x(footprint - 5)} m -9 -6 l 9 6 l -9 6`} className="plan-arrow" />
      <text x={x(landing + tread * 1.5)} y={middle - 8} textAnchor="middle" className="plan-note">DN</text>
      <text x={x(landing / 2)} y={middle - 2} textAnchor="middle" className={`landing-label ${verdict.landing}`}>Landing</text>
      <text x={x(landing / 2)} y={middle + 16} textAnchor="middle" className="plan-note">{drop > 0 ? `${inches(drop)} below floor` : "flush with floor"}</text>
      <path d={`M ${x(doorEnd)} ${bottom} H ${x(closet)} V ${top} H ${x(0)} V ${bottom} H ${x(doorStart)}`} className="plan-wall" />
      <path d={`M ${x(opening)} ${top - 8} V ${bottom + 8}`} className="opening-rule" />
      <text x={x(opening) - 6} y={bottom + 22} textAnchor="end" className="opening-label">Floor opening ends · {inches(opening)}</text>
      <path d={`M ${x(closet)} ${top - 34} V ${bottom + 30}`} className="closet" />
      {extension > 0 && <text x="670" y={bottom + 46} textAnchor="end" className="plan-beyond-label">+{inches(extension)} beyond closet</text>}
      <path d={`M ${x(0)} ${top - 24} H ${x(footprint)} ${tick(0)} ${tick(landing)} ${tick(footprint)}`} className="plan-rule" />
      <text x={x(landing / 2)} y={top - 31} textAnchor="middle">{inches(landing)}</text>
      <text x={x(landing + run / 2)} y={top - 31} textAnchor="middle">{treads} × {inches(tread)} = {inches(run)}</text>
      <path d={`M ${x(footprint) + 14} ${top} V ${bottom} m -5 0 h 10 M ${x(footprint) + 9} ${top} h 10`} className="plan-rule" />
      <text x={x(footprint) + 22} y={middle + 5}>{closetWidth}″</text>
      <path d={`M ${x((doorStart + doorEnd) / 2)} ${bottom + 44} V ${bottom + 8} m -6 9 l 6 -9 l 6 9`} className="plan-arrow" />
      <text x={x((doorStart + doorEnd) / 2)} y={bottom + 60} textAnchor="middle">Closet door · entry</text>
      <g className="handles" aria-hidden="true">
        <circle cx={x(opening)} cy={top - 8} r="7" className="handle" />
        <path d={`M ${x(opening)} ${top - 14} V ${bottom + 8}`} className="grab horizontal" {...dragOpening}><title>Drag to change the floor opening length</title></path>
        <circle cx={x(landing)} cy={middle} r="7" className="handle" />
        <path d={`M ${x(landing)} ${top} V ${bottom}`} className="grab horizontal" {...dragLanding}><title>Drag to change the landing depth</title></path>
        <circle cx={x(footprint)} cy={middle} r="7" className="handle" />
        <path d={`M ${x(footprint)} ${top} V ${bottom}`} className="grab horizontal" {...dragFoot}><title>Drag to lengthen or shorten the stairs</title></path>
      </g>
    </svg>
    <figcaption><span className="legend-status"><span className="swatch plan-swatch-beyond" /> Beyond the {inches(closet)} closet</span> Top view, aligned with the side elevation above. Door position is schematic. <span className="drag-hint"><span className="legend-handle" /> Drag to adjust</span></figcaption>
  </figure>;
}
