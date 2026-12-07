import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ZONES } from '@campushub/shared';
import { useLang } from '../i18n.jsx';


const TILT = 0.866; 
const projector = (cx, cy) => (x, y, z) => [cx + (x - y) * TILT, cy + (x + y) * 0.5 - z];

const poly = (list, P) => list.map((p) => P(...p).map((n) => n.toFixed(1)).join(',')).join(' ');

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * f))));
  return '#' + ch.map((v) => v.toString(16).padStart(2, '0')).join('');
}
function Box({ cx, cy, w, d, h, color, roof }) {
  const P = projector(cx, cy);
  const a = w / 2, b = d / 2;
  const left = [[-a, b, 0], [a, b, 0], [a, b, h], [-a, b, h]];
  const right = [[a, -b, 0], [a, b, 0], [a, b, h], [a, -b, h]];
  const top = [[-a, -b, h], [a, -b, h], [a, b, h], [-a, b, h]];
  return (
    <>
      <polygon points={poly(left, P)} fill={shade(color, 0.8)} />
      <polygon points={poly(right, P)} fill={shade(color, 0.63)} />
      <polygon points={poly(top, P)} fill={roof || color} />
    </>
  );
}

function Windows({ cx, cy, w, d, h, rows, cols, color }) {
  const P = projector(cx, cy);
  const a = w / 2, b = d / 2;
  const out = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x0 = -a + ((c + 0.25) * w) / cols;
      const x1 = -a + ((c + 0.75) * w) / cols;
      const z0 = (h * (r + 0.3)) / rows;
      const z1 = (h * (r + 0.7)) / rows;
      out.push(<polygon key={`${r}-${c}`} points={poly([[x0, b, z0], [x1, b, z0], [x1, b, z1], [x0, b, z1]], P)} fill={color} />);
    }
  }
  return out;
}

function Tree({ x, y, s = 1 }) {
  return (
    <g className="tree">
      <rect x={x - 2 * s} y={y - 8 * s} width={4 * s} height={10 * s} fill="#7a4b2a" />
      <circle cx={x} cy={y - 18 * s} r={12 * s} fill="#2f9e6b" />
      <circle cx={x + 6 * s} cy={y - 14 * s} r={8 * s} fill="#47b985" />
    </g>
  );
}

const SHAPES = {
  library: { x: 300, y: 300, w: 130, d: 90, h: 80, tip: [300, 165] },
  labs: { x: 640, y: 210, w: 110, d: 100, h: 110, tip: [640, 55] },
  cafe: { x: 900, y: 360, w: 140, d: 80, h: 48, tip: [900, 255] },
  dorms: { x: 270, y: 560, w: 120, d: 90, h: 100, tip: [270, 425] },
  studio: { x: 620, y: 560, w: 110, d: 80, h: 60, tip: [620, 445] },
  gate: { x: 960, y: 600, w: 110, d: 40, h: 70, tip: [960, 495] },
};

function Building({ zone, index, hovered, onHover, tx, t }) {
  const s = SHAPES[zone.id];
  const { x, y, w, d, h } = s;
  const active = hovered === zone.id;
  return (
    <Link
      to={`/services?zone=${zone.id}`}
      className={`zone ${active ? 'is-active' : ''}`}
      style={{ '--zone': zone.color, animationDelay: `${index * 90}ms` }}
      aria-label={`${tx(zone.name)}: ${tx(zone.category)}, ${zone.count}`}
      onMouseEnter={() => onHover(zone.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(zone.id)}
      onBlur={() => onHover(null)}
    >
      <ellipse cx={x} cy={y + d * 0.55 + 10} rx={w * 0.95} ry={d * 0.6} fill="#14183D" opacity="0.1" />
      <g className="bld">
        {zone.id === 'gate' ? (
          <>
            <Box cx={x - 70} cy={y} w={26} d={26} h={h} color={zone.color} />
            <Box cx={x + 70} cy={y} w={26} d={26} h={h} color={zone.color} />
            <path
              d={`M${x - 70} ${y - 66} Q ${x} ${y - 118} ${x + 70} ${y - 66}`}
              stroke={shade(zone.color, 0.95)}
              strokeWidth="10"
              fill="none"
              strokeLinecap="round"
            />
            <text x={x} y={y - 30} textAnchor="middle" className="gate-label">
              {t('home.gate')}
            </text>
          </>
        ) : (
          <>
            <Box cx={x} cy={y} w={w} d={d} h={h} color={zone.color} />
            <Windows cx={x} cy={y} w={w} d={d} h={h} rows={zone.id === 'cafe' ? 1 : 3} cols={zone.id === 'cafe' ? 5 : 3} color="rgba(255,255,255,.72)" />
          </>
        )}
        {zone.id === 'labs' && (
          <>
            <Box cx={x + 78} cy={y - 24} w={22} d={22} h={h + 44} color={shade(zone.color, 0.92)} />
            <circle cx={x + 78} cy={y - 24 - (h + 54)} r="6" fill="#FFC93C" className="blink" />
          </>
        )}
        {zone.id === 'dorms' && <Box cx={x - 78} cy={y + 26} w={46} d={36} h={h - 34} color="#FFC94D" />}
        {zone.id === 'studio' && <Box cx={x + 22} cy={y - 46} w={32} d={18} h={26} color={shade(zone.color, 0.85)} />}

      </g>
      <g className="pill" transform={`translate(${x},${y + d * 0.55 + 46})`}>
        <rect x="-86" y="-15" width="172" height="28" rx="14" fill="#fff" stroke="#14183D" strokeWidth="2.5" />
        <text y="5" textAnchor="middle" className="pill-text">
          {tx(zone.category)}
        </text>
      </g>
      <g className="tip" transform={`translate(${s.tip[0]},${s.tip[1]})`} aria-hidden="true">
        <rect x="-108" y="-36" width="216" height="66" rx="16" fill="#14183D" />
        <polygon points="-10,30 10,30 0,44" fill="#14183D" />
        <text y="-9" textAnchor="middle" className="tip-name">{tx(zone.name)}</text>
        <text y="17" textAnchor="middle" className="tip-count">{zone.count} {t('home.offers')}</text>
      </g>
    </Link>
  );
}

export default function CampusMap({ zones }) {
  const { tx, t } = useLang();
  const [hovered, setHovered] = useState(
    () => new URLSearchParams(window.location.search).get('hover')
  );
  const ordered = [...zones].sort((a, b) => SHAPES[a.id].y - SHAPES[b.id].y);
  return (
    <svg viewBox="0 0 1200 740" className="map" role="group" aria-label={t('home.mapLabel')}>
      <rect width="1200" height="740" rx="40" fill="#BDEBD3" />
      <circle cx="1050" cy="110" r="90" fill="#A6E1C4" />
      <circle cx="130" cy="130" r="60" fill="#A6E1C4" />
      <path d="M0 470 C 300 430, 500 400, 760 430 S 1100 480, 1200 440" stroke="#FFF4E0" strokeWidth="46" fill="none" strokeLinecap="round" />
      <path d="M0 470 C 300 430, 500 400, 760 430 S 1100 480, 1200 440" stroke="#14183D" strokeWidth="3" fill="none" strokeDasharray="14 14" opacity="0.3" />
      {[[100, 250, 1.2], [150, 300, 1], [480, 330, 1], [790, 360, 1.1], [1090, 230, 1.3], [80, 640, 1.2], [450, 650, 1], [800, 660, 1.2], [1120, 420, 1]].map(([x, y, s], i) => (
        <Tree key={i} x={x} y={y} s={s} />
      ))}
      {ordered.map((z, i) => (
        <Building key={z.id} zone={z} index={i} hovered={hovered} onHover={setHovered} tx={tx} t={t} />
      ))}
    </svg>
  );
}
