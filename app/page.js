"use client";

import { useState } from "react";
import { benchmark, calculate, closet, defaults, flightRisers, rise, treads } from "./geometry.mjs";

const inches = (value, digits = 2) => `${Number(value.toFixed(digits))}″`;

function Slider({ name, label, value, min, max, step, change }) {
  return <div className="slider">
    <div className="slider-heading"><label htmlFor={name}>{label}</label><output htmlFor={name}>{inches(value)}</output></div>
    <input id={name} type="range" min={min} max={max} step={step} value={value}
      aria-valuetext={`${value} inches`} onChange={(event) => change(name, Number(event.target.value))} />
    <div className="scale" aria-hidden="true"><span>{inches(min)}</span><span>{inches(max)}</span></div>
  </div>;
}

function Elevation({ settings, result }) {
  const { landing, drop, tread, opening } = settings;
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
    <svg viewBox="0 0 690 496" role="img" aria-labelledby="elevation-title elevation-description">
      <title id="elevation-title">Staircase side elevation</title>
      <desc id="elevation-description">The horizontal floor opening measures {opening} inches from the landing start. The family room floor is blue and the upper landing is amber. Estimated vertical clearance there is {inches(result.headroom)}.</desc>
      <defs>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M 20 0 H 0 V 20" fill="none" stroke="#dfe7e7" /></pattern>
      </defs>
      <rect width="690" height="496" fill="#f5f9f9" />
      <rect x="19" y="19" width="652" height="459" fill="url(#grid)" />
      <path d={`M 20 ${y(0)} H 666`} className="floor" />
      <path d={`M ${x(closet)} 25 V 447`} className="closet" />
      <text x={x(closet)} y="470" textAnchor="middle">Closet edge · 128″</text>
      <rect x={openingX} y={y(rise)} width={666 - openingX} height={headTop - y(rise)} className="slab" />
      <path d={`M ${x(0)} ${rulerY} H ${openingX} M ${x(0)} ${rulerY - 5} V ${y(rise)} M ${openingX} ${rulerY - 5} V ${y(rise)}`} className="opening-rule" />
      <text x={(x(0) + openingX) / 2} y={rulerY - 9} textAnchor="middle" className="opening-label">Floor opening · {inches(opening)}</text>
      <path d={stairs} className="stairs" />
      <path d={`M 20 ${y(rise)} H ${x(0)}`} className="family-floor-line" />
      <text x="24" y={y(rise) + 22} className="family-floor-label"><tspan x="24">Family room</tspan><tspan x="24" dy="17">floor level</tspan></text>
      <path d={`M ${x(0)} ${y(rise - drop)} H ${x(landing)}`} className="landing-line" />
      <path d={`M ${x(landing)} ${y(treads * result.flightRiser)} L ${x(result.footprint)} ${y(0)}`} className="nosing" />
      <path d={`M ${openingX} ${headTop} V ${headBottom} M ${openingX - 5} ${headTop} h 10 M ${openingX - 5} ${headBottom} h 10`} className="measure" />
      <text x={heightLabel} y={(headTop + headBottom) / 2} textAnchor={opening > 118 ? "end" : "start"} className="measure-label">{inches(result.headroom)}</text>
      <text x={x(0) + 11} y={y(rise - drop) + 23} className="landing-label">Upper landing</text>
      <text x="31" y="438">Basement floor</text>
    </svg>
    <figcaption><span className="legend-line" /> Nosing line <span className="legend-line clearance" /> Vertical clearance</figcaption>
  </figure>;
}

export default function Page() {
  const [settings, setSettings] = useState(defaults);
  const result = calculate(settings);
  const selectObstruction = (overhead) => {
    setSettings((current) => ({ ...current, overhead, customOverhead: null }));
  };
  const toggleCustomOverhead = (event) => {
    const enabled = event.target.checked;
    setSettings((current) => ({ ...current, customOverhead: enabled ? current.overhead : null }));
  };
  const change = (name, value) => setSettings((current) => ({ ...current, [name]: value }));

  return <main>
    <header className="masthead">
      <div><p className="address">228 Fulton · Option 1</p><h1>Staircase study</h1></div>
      <button type="button" onClick={() => window.print()}>Print / save PDF</button>
    </header>
    <div className="workspace">
      <section className="panel controls" aria-labelledby="controls-title">
        <h2 id="controls-title">Dimensions</h2>
        <Slider name="landing" label="Upper landing depth" min={24} max={36} step={1} value={settings.landing} change={change} />
        <Slider name="drop" label="Landing drop below upper floor" min={0} max={12} step={0.01} value={settings.drop} change={change} />
        <Slider name="tread" label="Tread depth" min={7} max={10} step={0.05} value={settings.tread} change={change} />
        <Slider name="opening" label="Floor opening length" min={100} max={154} step={1} value={settings.opening} change={change} />
        <fieldset><legend>Overhead obstruction</legend>
          <div className="choices">{[[86, "Ceiling"], [78, "Beam"]].map(([height, label]) =>
            <label key={height}><input type="radio" name="overhead" value={height} checked={settings.overhead === height} onChange={() => selectObstruction(height)} /><span>{inches(height)} {label}</span></label>
          )}</div>
          <label className="custom-overhead"><input type="checkbox" checked={settings.customOverhead !== null} onChange={toggleCustomOverhead} /> Adjust obstruction height</label>
          {settings.customOverhead !== null && <Slider name="customOverhead" label="Obstruction height" min={settings.overhead} max={rise} step={0.5} value={settings.customOverhead} change={change} />}
        </fieldset>
        <button className="reset" type="button" onClick={() => setSettings(defaults)}>Reset dimensions</button>
      </section>
      <section className="panel elevation" aria-labelledby="elevation-heading">
        <h2 id="elevation-heading">Side elevation</h2>
        <Elevation settings={settings} result={result} />
      </section>
    </div>
    <dl className="results" aria-label="Calculated dimensions">
      <div className="primary"><dt>Estimated headroom</dt><dd>{inches(result.headroom)}</dd><small>{(result.headroom * 2.54).toFixed(2)} cm</small></div>
      <div><dt>Headroom shortfall</dt><dd>{inches(result.shortfall)}</dd><small>Against {inches(benchmark)} benchmark</small></div>
      <div><dt>Beyond closet</dt><dd>{inches(result.extension)}</dd><small>{inches(closet)} closet length</small></div>
      <div><dt>Total footprint</dt><dd>{inches(result.footprint)}</dd><small>Excludes bottom landing</small></div>
      <div><dt>Upper landing</dt><dd>{inches(settings.landing)} × 36″</dd><small>{settings.drop === 0 ? "Flush with upper floor" : `${inches(settings.drop)} below upper floor`}</small></div>
      <div><dt>Stair inclination</dt><dd>{result.inclination.toFixed(1)}°</dd></div>
    </dl>
    <footer>{flightRisers} risers below the landing at {inches(result.flightRiser)} each. {settings.drop > 0 && `Step onto landing: ${inches(settings.drop)}. `} {inches(rise)} floor-to-floor rise. Preliminary geometry for design discussion. Verify opening dimensions and clearances on site.</footer>
  </main>;
}
