import { memo } from 'react';

/**
 * The picture on the Home card: the field, cut from flat paper shapes (no gradients, no photo), drawn for THIS field:
 * rice stands in water and other crops on dry ridges, the plants are as tall as the growth stage, and rain falls only
 * when the plan's own forecast has rain today. It is a drawing, and the label says so.
 *
 * Motion (transform and opacity only): the plants rise once when the card arrives (the crop has grown to this stage),
 * and rain falls while rain is forecast. Both stop under reduced motion and lite mode (kit.css).
 */
const STAGE: Record<string, number> = { seedling: 0, vegetative: 0, tillering: 1, grain_fill: 2, flowering: 2, harvest: 2 };

/** A tuft's blades: [angle from upright in degrees, length]. Taller and fuller as the crop grows. */
const BLADES: [number, number][][] = [
  [[-26, 18], [-8, 24], [8, 25], [26, 19]],
  [[-48, 22], [-31, 30], [-15, 36], [0, 39], [15, 36], [31, 30], [48, 22]],
  [[-52, 26], [-36, 36], [-21, 43], [-7, 47], [8, 47], [22, 42], [37, 35], [53, 26]],
];

const r1 = (n: number) => Math.round(n * 10) / 10;

/** One leaf blade from the plant's foot (0,0): two curves that meet at the tip, bent a little outwards. */
function blade(angle: number, len: number, width: number): string {
  const a = (angle * Math.PI) / 180;
  const tx = len * Math.sin(a);
  const ty = -len * Math.cos(a);
  const px = Math.cos(a);
  const py = Math.sin(a);
  const bend = angle / 7;
  const mx = tx * 0.5;
  const my = ty * 0.5;
  return `M0 0Q${r1(mx + px * (bend + width))} ${r1(my + py * (bend + width))} ${r1(tx)} ${r1(ty)}Q${r1(mx + px * (bend - width))} ${r1(my + py * (bend - width))} 0 0Z`;
}

function Tuft({ x, y, scale, level, bush, i, grain }: { x: number; y: number; scale: number; level: number; bush: boolean; i: number; grain: boolean }) {
  const blades = BLADES[level]!;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className="fs-tuft" style={{ ['--i' as string]: i }}>
        {blades.map(([angle, len], k) => (
          <path key={k} d={blade(bush ? angle * 1.25 : angle, bush ? len * 0.62 : len, bush ? 5.2 : 1.5)} />
        ))}
        {grain &&
          !bush &&
          [1, blades.length - 2].map((k) => {
            const [angle, len] = blades[k]!;
            const a = (angle * Math.PI) / 180;
            const tx = len * Math.sin(a);
            const ty = -len * Math.cos(a);
            const side = angle < 0 ? -1 : 1;
            return (
              <g key={`g${k}`} className="fs-grain">
                {[0, 1, 2, 3].map((n) => (
                  <ellipse key={n} cx={r1(tx + side * (2 + n * 2.4))} cy={r1(ty + n * 3.4 + 1)} rx="1.7" ry="2.9" transform={`rotate(${side * 28} ${r1(tx + side * (2 + n * 2.4))} ${r1(ty + n * 3.4 + 1)})`} />
                ))}
              </g>
            );
          })}
      </g>
    </g>
  );
}

const ROWS = [
  { y: 128, scale: 0.5, n: 15, cls: 'fs-r1' },
  { y: 155, scale: 0.8, n: 10, cls: 'fs-r2' },
  { y: 192, scale: 1.12, n: 7, cls: 'fs-r3' },
];

const PALMS = [
  { x: 54, y: 92, s: 1 },
  { x: 236, y: 84, s: 0.8 },
  { x: 362, y: 90, s: 1.1 },
];

export const FieldScene = memo(function FieldScene({ crop, stage, rain, label }: { crop: string; stage: string; rain: boolean; label: string }) {
  const level = STAGE[stage] ?? 1;
  const bush = crop !== 'rice';
  let i = 0;
  return (
    <svg className="fs" viewBox="0 0 400 190" preserveAspectRatio="xMidYMax slice" role="img" aria-label={label} data-rain={rain || undefined} data-testid="m-scene">
      <rect className="fs-sky" width="400" height="190" />
      {rain ? (
        <g className="fs-cloud">
          <path className="fs-cloud-shade" d="M228 66h112a17 17 0 0 0 0-34 24 24 0 0 0-45-9 20 20 0 0 0-37 10 16.500 16.500 0 0 0-30 33z" transform="translate(4 5)" />
          <path d="M228 66h112a17 17 0 0 0 0-34 24 24 0 0 0-45-9 20 20 0 0 0-37 10 16.500 16.500 0 0 0-30 33z" />
          <path className="fs-cloud-shade" d="M44 50h74a12 12 0 0 0 0-24 17 17 0 0 0-32-6 14 14 0 0 0-26 7 11.500 11.500 0 0 0-16 23z" transform="translate(3 4)" />
          <path d="M44 50h74a12 12 0 0 0 0-24 17 17 0 0 0-32-6 14 14 0 0 0-26 7 11.500 11.500 0 0 0-16 23z" />
        </g>
      ) : (
        <circle className="fs-sun" cx="312" cy="56" r="25" />
      )}
      <path className="fs-far" d="M0 98C38 84 78 92 120 86S204 74 250 88s92-10 150 4v40H0z" />
      {PALMS.map((p) => (
        <g key={p.x} className="fs-palm" transform={`translate(${p.x} ${p.y}) scale(${p.s})`}>
          <path className="fs-trunk" d="M0 10Q3-10 1-30" />
          {[-150, -108, -70, -30, 10].map((a) => (
            <path key={a} d="M0 0Q11-7 24 0Q11 3 0 0Z" transform={`translate(1 -30) rotate(${a})`} />
          ))}
        </g>
      ))}
      {bush ? (
        <>
          <rect className="fs-soil" y="112" width="400" height="78" />
          <path className="fs-ridge" d="M0 131h400M0 158h400" />
        </>
      ) : (
        <>
          <rect className="fs-water" y="112" width="400" height="78" />
          <path className="fs-ripple" d="M18 137h30M96 141h44M212 136h36M318 142h48M40 166h52M168 169h60M286 165h40" />
        </>
      )}
      {ROWS.map((row, r) => (
        <g key={row.cls} className={row.cls}>
          {Array.from({ length: row.n }, (_, k) => {
            // evenly spaced, each row shifted by half a step, with a small fixed wobble so it does not look ruled
            const step = 400 / row.n;
            const x = r1(step * (k + (r % 2 ? 0.2 : 0.62)) + ((k * 37 + r * 11) % 9) - 4);
            return <Tuft key={k} x={x} y={row.y} scale={row.scale} level={level} bush={bush} i={i++} grain={level === 2 && k % 2 === r % 2} />;
          })}
        </g>
      ))}
      {rain && <path className="fs-rain" d="M30 74l-5 13M74 96l-5 13M122 70l-5 13M160 100l-5 13M204 82l-5 13M246 104l-5 13M288 86l-5 13M330 106l-5 13M372 84l-5 13M52 122l-5 13M140 128l-5 13M226 126l-5 13M312 132l-5 13M388 120l-5 13" />}
    </svg>
  );
});
