"use client";

import { useEffect, useRef, useState } from "react";
import { benchmark, calculate, closet, defaults, rise, riserCounts } from "./geometry.mjs";
import { Alternative, Summary } from "./alternatives.js";
import { views } from "./alternatives.mjs";
import { StairPlan } from "./plan.js";
import { limits, review, statusLabels } from "./code.mjs";
import { existingFields, parseQuery, ranges, snap, toQuery } from "./query.mjs";

const inches = (value, digits = 2) => `${Number(value.toFixed(digits))}″`;

function Slider({ name, label, value, min, max, step, change, display }) {
  return <div className="slider">
    <div className="slider-heading"><label htmlFor={name}>{label}</label><output htmlFor={name}>{display ?? inches(value)}</output></div>
    <input id={name} type="range" min={min} max={max} step={step} value={value}
      aria-valuetext={display ?? `${value} inches`} onChange={(event) => change(name, Number(event.target.value))} />
    <div className="scale" aria-hidden="true"><span>{inches(min)}</span><span>{inches(max)}</span></div>
  </div>;
}

function Measured({ name, label, value, code, change }) {
  return <label className="measured"><span>{label}</span>
    <span className="unit"><input type="number" inputMode="decimal" min="0" max="200" step="0.01" placeholder={code} title={`City standard for a new stair: ${code}. Enter the existing stair's own measurement.`} value={value ?? ""}
      onChange={(event) => change(name, event.target.value === "" ? null : Math.max(0, Number(event.target.value)))} /> in</span>
  </label>;
}

function Elevation({ settings, result, verdict, change }) {
  const { landing, drop, tread, opening } = settings;
  const { treads } = result;
  const svg = useRef(null);
  // Pointer position in the drawing's own units: inches along the run and inches above the basement floor.
  const locate = (event) => {
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.current.getScreenCTM().inverse());
    return { distance: (point.x - 118) / 3.5, height: (415 - point.y) / 3.5 };
  };
  const draggable = (apply) => ({
    onPointerDown: (event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); },
    onPointerMove: (event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) apply(locate(event)); },
  });
  const setDrop = ({ height }) => change("drop", snap(rise - height, ranges.drop));
  const dragLanding = draggable(setDrop);
  const dragLandingEnd = draggable((point) => { change("landing", snap(point.distance, ranges.landing)); setDrop(point); });
  const setDepth = ({ height }) => change("overhead", snap(height, ranges.overhead));
  const dragObstruction = draggable(setDepth);
  const dragObstructionCorner = draggable((point) => { change("opening", snap(point.distance, ranges.opening)); setDepth(point); });
  const dragFoot = draggable(({ distance }) => change("tread", snap((distance - landing) / treads, ranges.tread)));
  const x = (distance) => 118 + distance * 3.5;
  const y = (height) => 415 - height * 3.5;
  let stairs = `M 20 ${y(rise)} H ${x(0)} V ${y(rise - drop)} H ${x(landing)}`;
  for (let step = 0; step < treads; step++) {
    stairs += ` V ${y((treads - step) * result.flightRiser)} H ${x(landing + (step + 1) * tread)}`;
  }
  stairs += ` V ${y(0)} H 666`;
  const openingX = x(opening);
  const headTop = y(result.obstructionHeight);
  const rulerY = y(rise) - 17;
  const headBottom = y(result.nosing);
  const heightLabel = opening > 118 ? openingX - 12 : openingX + 12;

  return <figure>
    <svg ref={svg} viewBox="0 0 690 496" role="img" aria-labelledby="elevation-title elevation-description">
      <title id="elevation-title">Staircase side elevation</title>
      <desc id="elevation-description">The horizontal floor opening measures {opening} inches from the landing start. The family room floor is blue. Estimated vertical clearance there is {inches(result.headroom)}: {statusLabels[verdict.headroom].toLowerCase()}. Stair risers and treads: {statusLabels[verdict.stairs].toLowerCase()}. Upper landing: {statusLabels[verdict.landing].toLowerCase()}.</desc>
      <defs>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M 20 0 H 0 V 20" fill="none" stroke="#dfe7e7" /></pattern>
      </defs>
      <rect width="690" height="496" fill="#f5f9f9" />
      <rect x="19" y="19" width="652" height="459" fill="url(#grid)" />
      <path d={`M 20 ${y(0)} H 666`} className="floor" />
      <path d={`M ${x(closet)} 25 V 447`} className="closet" />
      <text x={x(closet)} y="470" textAnchor="middle">Closet edge · {inches(closet)}</text>
      <rect x={openingX} y={y(rise)} width={666 - openingX} height={headTop - y(rise)} className="slab" />
      <path d={`M ${x(0)} ${rulerY} H ${openingX} M ${x(0)} ${rulerY - 5} V ${y(rise)} M ${openingX} ${rulerY - 5} V ${y(rise)}`} className="opening-rule" />
      <text x={(x(0) + openingX) / 2} y={rulerY - 9} textAnchor="middle" className="opening-label">Floor opening · {inches(opening)}</text>
      <path d={stairs} className={`stairs ${verdict.stairs}`} />
      <path d={`M 20 ${y(rise)} H ${x(0)}`} className="family-floor-line" />
      <text x="24" y={y(rise) + 22} className="family-floor-label"><tspan x="24">Family room</tspan><tspan x="24" dy="17">floor level</tspan></text>
      <path d={`M ${x(0)} ${y(rise - drop)} H ${x(landing)}`} className={`landing-line ${verdict.landing}`} />
      <path d={`M ${x(landing)} ${y(treads * result.flightRiser)} L ${x(result.footprint)} ${y(0)}`} className="nosing" />
      <path d={`M ${openingX} ${headTop} V ${headBottom} M ${openingX - 5} ${headTop} h 10 M ${openingX - 5} ${headBottom} h 10`} className={`measure ${verdict.headroom}`} />
      <text x={heightLabel} y={(headTop + headBottom) / 2} textAnchor={opening > 118 ? "end" : "start"} className={`measure-label ${verdict.headroom}`}>{inches(result.headroom)}</text>
      <text x={x(0) + 11} y={y(rise - drop) + 23} className={`landing-label ${verdict.landing}`}>Upper landing</text>
      <text x="31" y="438">Basement floor</text>
      <text x="662" y={headTop + 19} textAnchor="end" className="beam-label">{result.obstructionHeight >= rise ? "No beam" : `Beam · ${inches(result.obstructionHeight)}`}</text>
      <g className="handles" aria-hidden="true">
        <path d={`M ${x(0)} ${y(rise - drop)} H ${x(landing)}`} className="grab vertical" {...dragLanding}><title>Drag up or down to change the landing drop</title></path>
        <circle cx={x(landing)} cy={y(rise - drop)} r="7" className="handle" />
        <circle cx={x(landing)} cy={y(rise - drop)} r="16" className="grab both" {...dragLandingEnd}><title>Drag to change the landing depth and drop</title></circle>
        <path d={`M ${openingX} ${headTop} H 666`} className="grab vertical" {...dragObstruction}><title>Drag up or down to change the beam height</title></path>
        <circle cx={openingX} cy={headTop} r="7" className="handle" />
        <circle cx={openingX} cy={headTop} r="16" className="grab both" {...dragObstructionCorner}><title>Drag to change the floor opening length and beam height</title></circle>
        <circle cx={x(result.footprint)} cy={y(0)} r="7" className="handle" />
        <circle cx={x(result.footprint)} cy={y(0)} r="16" className="grab horizontal" {...dragFoot}><title>Drag to lengthen or shorten the stairs</title></circle>
      </g>
    </svg>
    <figcaption>{Object.entries(statusLabels).map(([status, label]) => <span key={status} className="legend-status"><span className={`swatch ${status}`} /> {label}</span>)} <span className="legend-line" /> Nosing line <span className="drag-hint"><span className="legend-handle" /> Drag to adjust</span></figcaption>
  </figure>;
}

export default function Page() {
  const [settings, setSettings] = useState(defaults);
  const [restored, setRestored] = useState(false);
  // Restore the selection from the URL after mount, then keep the URL in step with it.
  useEffect(() => {
    setSettings(parseQuery(window.location.search));
    setRestored(true);
  }, []);
  useEffect(() => {
    if (!restored) return;
    // Wait until the selection settles: browsers cap history updates (Safari allows 100 per 10 seconds),
    // and dragging a slider changes the selection far more often than that.
    const timer = setTimeout(() => {
      const query = toQuery(settings, window.location.search);
      const url = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
      if (url === `${window.location.pathname}${window.location.search}${window.location.hash}`) return;
      try { window.history.replaceState(null, "", url); } catch { /* rate limited; the next change retries */ }
    }, 200);
    return () => clearTimeout(timer);
  }, [settings, restored]);
  const result = calculate(settings);
  const verdict = review(settings, result);
  const reset = () => setSettings((current) => ({ ...defaults, view: current.view, ...Object.fromEntries(existingFields.map((name) => [name, current[name]])) }));
  const change = (name, value) => setSettings((current) => ({ ...current, [name]: value }));

  return <main>
    <header className="masthead">
      <div><p className="address">228 Fulton · Option 1</p><h1>Staircase study</h1></div>
      <button type="button" onClick={() => window.print()}>Print / save PDF</button>
    </header>
    <nav className="tabs" aria-label="Stair layouts">{views.map((view) =>
      <button key={view.id} type="button" aria-pressed={settings.view === view.id} onClick={() => change("view", view.id)}>{view.name}</button>
    )}</nav>
    {settings.view === "summary" ? <Summary result={result} verdict={verdict} /> : settings.view !== "conventional" ? <Alternative id={settings.view} /> : <>
    <div className="workspace">
      <section className="panel controls" aria-labelledby="controls-title">
        <h2 id="controls-title">Dimensions</h2>
        <fieldset><legend>Risers below the landing</legend>
          <div className="choices">{riserCounts.map((count) =>
            <label key={count}><input type="radio" name="risers" value={count} checked={settings.risers === count} onChange={() => change("risers", count)} /><span>{count} risers · {count - 1} treads</span></label>
          )}</div>
        </fieldset>
        <Slider name="landing" label="Upper landing depth" {...ranges.landing} value={settings.landing} change={change} />
        <Slider name="drop" label="Landing drop below upper floor" {...ranges.drop} value={settings.drop} change={change} />
        <div className="readout">
          <div className="slider-heading"><span>Riser height</span><output htmlFor="drop">{inches(result.flightRiser)}</output></div>
          <small>{settings.risers} equal risers below the landing. Follows the landing drop; {inches(limits.riser)} maximum by code.</small>
        </div>
        <Slider name="tread" label="Tread depth" {...ranges.tread} value={settings.tread} change={change} />
        <Slider name="opening" label="Floor opening length" {...ranges.opening} value={settings.opening} change={change} />
        <Slider name="overhead" label="Beam height" {...ranges.overhead} value={settings.overhead} change={change} display={settings.overhead >= rise ? "No beam" : undefined} />
        <button className="reset" type="button" onClick={reset}>Reset dimensions</button>
        <fieldset className="existing"><legend>Existing stair, as measured</legend>
          <p className="hint">Sets the floor for what the City can accept on an altered stair. Grey values are the City standard for a new stair; type the existing stair's measurements over them.</p>
          <Measured name="existingHeadroom" label="Minimum headroom" code={`${limits.headroom} min`} value={settings.existingHeadroom} change={change} />
          <Measured name="existingLanding" label="Top landing depth" code={`${limits.landing} min`} value={settings.existingLanding} change={change} />
          <Measured name="existingRiser" label="Riser height" code={`${limits.riser} max`} value={settings.existingRiser} change={change} />
          <Measured name="existingTread" label="Tread depth" code={`${limits.tread} min`} value={settings.existingTread} change={change} />
        </fieldset>
      </section>
      <section className="panel elevation" aria-labelledby="elevation-heading">
        <h2 id="elevation-heading">Side elevation</h2>
        <Elevation settings={settings} result={result} verdict={verdict} change={change} />
        <h2 className="second-heading">Top view</h2>
        <StairPlan settings={settings} result={result} verdict={verdict} change={change} />
      </section>
    </div>
    <dl className="results" aria-label="Calculated dimensions">
      <div className={`primary ${verdict.headroom}`}><dt>Estimated headroom</dt><dd>{inches(result.headroom)}</dd><small>{(result.headroom * 2.54).toFixed(2)} cm</small></div>
      <div><dt>Headroom shortfall</dt><dd>{inches(result.shortfall)}</dd><small>Against {inches(benchmark)} benchmark</small></div>
      <div><dt>Beyond closet</dt><dd>{inches(result.extension)}</dd><small>{inches(closet)} closet length</small></div>
      <div><dt>Total footprint</dt><dd>{inches(result.footprint)}</dd><small>Excludes bottom landing</small></div>
      <div><dt>Upper landing</dt><dd>{inches(settings.landing)} × 36″</dd><small>{settings.drop === 0 ? "Flush with upper floor" : `${inches(settings.drop)} below upper floor`}</small></div>
      <div><dt>Stair inclination</dt><dd>{result.inclination.toFixed(1)}°</dd></div>
    </dl>
    <section className="panel code" aria-labelledby="code-title">
      <div className="code-heading"><h2 id="code-title">Palo Alto code check</h2><span className={`badge ${verdict.overall}`}>{statusLabels[verdict.overall]}</span></div>
      <ul>{verdict.checks.map((check) => <li key={check.id} className={check.status}>
        <span className={`badge ${check.status}`}>{statusLabels[check.status]}</span>
        <div><strong>{check.label} · {check.value}</strong><span className="rule">{check.rule}</span><p>{check.note}</p></div>
        <cite>{check.section}</cite>
      </li>)}</ul>
      <p className="hint"><strong>Green</strong> meets the 2025 California Residential Code for a new stair. <strong>Orange</strong> falls short of it but sits inside the existing-stair relief in R318.7.9 and Appendix BO BO105.8, which Palo Alto adopted effective January 1, 2026; it needs the Building Division to agree that this is an alteration of an existing stair and that the space allows nothing shallower. <strong>Red</strong> falls outside that relief too, leaving only a formal modification request. If the City reviews permit 22BLD-03013 under the 2022 code, the same limits are in R311.7 and the relief is in Appendix AJ. Handrails, guards, lighting and nosings are not modeled.</p>
    </section>
    <footer>{settings.risers} risers below the landing at {inches(result.flightRiser)} each. {settings.drop > 0 && `Step onto landing: ${inches(settings.drop)}. `} {inches(rise)} floor-to-floor rise. Preliminary geometry for design discussion. Verify opening dimensions and clearances on site.</footer>
    </>}
  </main>;
}
