import { alternatives, closetWidth, fitLabels, overrun, overrunAlong } from "./alternatives.mjs";
import { statusLabels } from "./code.mjs";
import { closet } from "./geometry.mjs";

const scale = 3;
const X = (inchesAlong) => 112 + inchesAlong * scale;
const Y = (inchesAcross) => 40 + (96 - inchesAcross) * scale; // across grows upward, away from the closet door
const steps = (from, to, step) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, index) => from + index * step);

// Outline and tread lines for each layout, in inches from the closet corner beside the door.
// Along runs away from the entry landing; across runs north from the door wall toward the adjoining closet.
function shape(id) {
  const entry = { text: "Entry landing", x: 18, y: 16 };
  if (id === "quarter") return {
    outline: `M ${X(0)} ${Y(0)} H ${X(122)} V ${Y(96)} H ${X(86)} V ${Y(36)} H ${X(0)} Z`,
    lines: steps(36, 86, 10).map((x) => `M ${X(x)} ${Y(0)} V ${Y(36)}`).join(" ") + " " + steps(46, 86, 10).map((y) => `M ${X(86)} ${Y(y)} H ${X(122)}`).join(" "),
    labels: [entry, { text: "Turn landing", x: 104, y: 16 }],
  };
  if (id === "switchback") return {
    outline: `M ${X(0)} ${Y(0)} H ${X(132)} V ${Y(75)} H ${X(46)} V ${Y(39)} H ${X(96)} V ${Y(36)} H ${X(0)} Z`,
    lines: steps(36, 96, 10).map((x) => `M ${X(x)} ${Y(0)} V ${Y(36)}`).join(" ") + " " + steps(56, 96, 10).map((x) => `M ${X(x)} ${Y(39)} V ${Y(75)}`).join(" "),
    labels: [entry, { text: "Half landing", x: 114, y: 16 }],
  };
  if (id === "spiral") {
    const radius = 30 * scale;
    return {
      outline: `M ${X(0)} ${Y(30)} a ${radius} ${radius} 0 1 0 ${radius * 2} 0 a ${radius} ${radius} 0 1 0 ${-radius * 2} 0 Z`,
      lines: steps(0, 11, 1).map((spoke) => `M ${X(30)} ${Y(30)} L ${X(30 + 30 * Math.cos(spoke * Math.PI / 6))} ${Y(30 + 30 * Math.sin(spoke * Math.PI / 6))}`).join(" "),
      labels: [],
    };
  }
  return {
    outline: `M ${X(0)} ${Y(0)} H ${X(96)} V ${Y(36)} H ${X(0)} Z`,
    lines: `M ${X(36)} ${Y(0)} V ${Y(36)} M ${X(36)} ${Y(18)} H ${X(96)} ` + steps(42, 90, 6).map((x, index) => `M ${X(x)} ${Y(index % 2 ? 0 : 18)} V ${Y(index % 2 ? 18 : 36)}`).join(" "),
    labels: [entry],
  };
}

function Plan({ id, alternative }) {
  const { outline, lines, labels } = shape(id);
  const over = overrun(alternative);
  const overAlong = overrunAlong(alternative, closet);
  const extent = alternative.along ?? 60;
  return <figure>
    <svg viewBox="0 0 640 392" role="img" aria-labelledby="plan-title plan-description">
      <title id="plan-title">{alternative.title} plan view</title>
      <desc id="plan-description">The closet is {closetWidth} inches wide and {closet} inches long. {over > 0 ? `This layout needs ${alternative.across} inches across, ${over} inches past the north wall into the adjoining closet${overAlong > 0 ? `, and runs ${overAlong} inches past the end of the closet` : ""}.` : `This layout fits within the ${closetWidth} inch width.`}</desc>
      <defs>
        <clipPath id="plan-inside"><rect x="0" y={Y(closetWidth)} width={X(closet)} height="400" /></clipPath>
        <clipPath id="plan-outside"><rect x="0" y="0" width="640" height={Y(closetWidth)} /><rect x={X(closet)} y="0" width="640" height="400" /></clipPath>
      </defs>
      <rect width="640" height="392" fill="#f5f9f9" />
      <path d={outline} className="plan-fits" clipPath="url(#plan-inside)" />
      <path d={outline} className="plan-over" clipPath="url(#plan-outside)" />
      <path d={lines} className="plan-lines" />
      {labels.map((label) => <text key={label.text} x={X(label.x)} y={Y(label.y)} textAnchor="middle" className="plan-note">{label.text}</text>)}
      <rect x={X(0)} y={Y(closetWidth)} width={closet * scale} height={closetWidth * scale} className="plan-closet" />
      <path d={`M ${X(0)} ${Y(closetWidth)} H ${X(closet)}`} className="plan-window" />
      <text x={X(0) - 9} y={Y(closetWidth) + 5} textAnchor="end" className="plan-window-label">North wall</text>
      <text x={X(0)} y="24" className="plan-note">North ↑ · adjoining closet beyond the north wall; family room and windows to the south</text>
      <text x={X(closet)} y={Y(0) + 22} textAnchor="end">Closet · {closetWidth}″ × {closet}″</text>
      {overAlong > 0 && <text x={X(closet) + 8} y={Y(0) + 22} className="plan-over-label">+{overAlong}″</text>}
      <path d={`M ${X(17)} ${Y(0) + 36} V ${Y(0) + 6} m -6 9 l 6 -9 l 6 9`} className="plan-arrow" />
      <text x={X(0)} y={Y(0) + 52}>Closet door from the family room</text>
      {over > 0 && <>
        <path d={`M ${X(extent) + 14} ${Y(closetWidth)} V ${Y(alternative.across)} m -5 0 h 10 M ${X(extent) + 9} ${Y(closetWidth)} h 10`} className="plan-dimension" />
        <text x={X(extent) + 24} y={Y((closetWidth + alternative.across) / 2) + 5} className="plan-over-label">+{over}″</text>
      </>}
    </svg>
    <figcaption><span className="legend-status"><span className="swatch plan-swatch-fits" /> Inside the closet</span><span className="legend-status"><span className="swatch no" /> Cut through the closet to the north</span> Plan view, illustrative. Entry is through the closet door in the south wall, onto the landing at the left.</figcaption>
  </figure>;
}

export function Alternative({ id }) {
  const alternative = alternatives[id];
  const over = overrun(alternative);
  return <div className="workspace">
    <section className="panel" aria-labelledby="alternative-title">
      <div className="code-heading"><h2 id="alternative-title">{alternative.title}</h2></div>
      <p><span className={`badge ${alternative.status}`}>{fitLabels[alternative.status]}</span></p>
      <dl className="facts">
        <div><dt>Footprint</dt><dd>{alternative.footprint}</dd></div>
        <div><dt>Across the closet</dt><dd className={alternative.status}>{over > 0 ? `${alternative.across}″ needed · ${over}″ too wide` : `${alternative.across}″ · fits ${closetWidth}″`}</dd></div>
        {alternative.along && <div><dt>Along the closet</dt><dd className={overrunAlong(alternative, closet) > 0 ? "no" : ""}>{overrunAlong(alternative, closet) > 0 ? `${alternative.along}″ needed · ${overrunAlong(alternative, closet)}″ too long` : `${alternative.along}″ · fits ${closet}″`}</dd></div>}
      </dl>
      <p className="hint">{alternative.basis}</p>
      <h3>Constraints</h3>
      <ul className="constraints">{alternative.constraints.map((constraint) => <li key={constraint}>{constraint}</li>)}</ul>
      <p className="hint">The closet cannot be made wider than {closetWidth}″. To the north the floor would have to be cut open through the adjoining closet; to the south are the family room and its windows.</p>
    </section>
    <section className="panel elevation" aria-labelledby="plan-heading">
      <h2 id="plan-heading">Plan view against the closet</h2>
      <Plan id={id} alternative={alternative} />
    </section>
  </div>;
}

export function Summary({ result, verdict }) {
  return <section className="panel summary" aria-labelledby="summary-title">
    <h2 id="summary-title">Alternatives considered</h2>
    <div className="table-scroll"><table>
      <thead><tr><th>Layout</th><th>Footprint</th><th>Against the {closetWidth}″ × {closet}″ closet</th><th>Finding</th><th>Main constraint</th></tr></thead>
      <tbody>
        <tr className="preferred"><th scope="row">Conventional straight flight</th><td>{closetWidth}″ × {Number(result.footprint.toFixed(2))}″</td><td>Fits</td>
          <td><span className="badge ok">{fitLabels.ok}</span></td>
          <td>Stays within the closet width. Code check for the current settings: {statusLabels[verdict.overall].toLowerCase()}{result.extension > 0 ? `; runs ${Number(result.extension.toFixed(2))}″ past the ${closet}″ closet length` : ""}.</td></tr>
        {Object.entries(alternatives).map(([id, alternative]) => <tr key={id}><th scope="row">{alternative.title}</th><td>{alternative.footprint}</td>
          <td>{overrun(alternative) > 0 ? `${overrun(alternative)}″ too wide${overrunAlong(alternative, closet) > 0 ? `, ${overrunAlong(alternative, closet)}″ too long` : ""}` : "Fits"}</td>
          <td><span className={`badge ${alternative.status}`}>{fitLabels[alternative.status]}</span></td>
          <td>{alternative.constraints[0]}</td></tr>)}
      </tbody>
    </table></div>
    <p className="hint">The closet is {closetWidth}″ wide. Every layout that turns or doubles back needs the floor cut open through the adjoining closet to the north; widening to the south would take space from the family room and reach its windows. The conventional straight flight is retained as the preferred design. Alternative footprints are approximate studies from sheet SK-03 of the owner concept study, not code minimums; they show the obstacles, and the architect should confirm them before they are cited in a permit application.</p>
  </section>;
}
