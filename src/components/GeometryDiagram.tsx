import React, { useId } from 'react';
import type { DiagramRole, DiagramSpec, PointSpec } from '../types/diagram';

interface Vec2 {
  x: number;
  y: number;
}

interface NormalizedPoint extends Vec2 {
  name: string;
  label: string;
  labelOffset?: [number, number];
  role: DiagramRole;
  hidden: boolean;
}

const ROLE_COLOR: Record<DiagramRole, string> = {
  base: 'var(--diag-base)',
  given: 'var(--diag-given)',
  conclusion: 'var(--diag-conclusion)',
  aux: 'var(--diag-aux)',
};

const ROLE_FILL: Record<DiagramRole, string> = {
  base: 'var(--diag-base-fill)',
  given: 'var(--diag-given-fill)',
  conclusion: 'var(--diag-conclusion-fill)',
  aux: 'var(--diag-aux-fill)',
};

function normalizePoint(name: string, spec: PointSpec): NormalizedPoint {
  if (Array.isArray(spec)) {
    return { name, label: name, x: spec[0], y: spec[1], role: 'base', hidden: false };
  }
  return {
    name,
    label: spec.label ?? name,
    x: spec.x,
    y: spec.y,
    labelOffset: spec.labelOffset,
    role: spec.role ?? 'base',
    hidden: spec.hidden ?? false,
  };
}

function dist2(a: Vec2, b: Vec2): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/**
 * Render tick marks perpendicular to a segment at its midpoint.
 */
function renderTicks(a: Vec2, b: Vec2, count: number, color: string, keyPrefix: string) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const len = dist2(a, b) || 1;
  const dx = (b.x - a.x) / len;
  const dy = (b.y - a.y) / len;
  const nx = -dy;
  const ny = dx;
  const halfLen = 5;
  const spacing = 4.5;

  const lines: React.ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const shift = (i - (count - 1) / 2) * spacing;
    const cx = mx + dx * shift;
    const cy = my + dy * shift;
    lines.push(
      <line
        key={`${keyPrefix}-t-${i}`}
        x1={cx - nx * halfLen}
        y1={cy - ny * halfLen}
        x2={cx + nx * halfLen}
        y2={cy + ny * halfLen}
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
    );
  }
  return lines;
}

/**
 * Render parallel arrow chevrons along a segment/line at its midpoint.
 */
function renderParallelMarks(a: Vec2, b: Vec2, count: number, color: string, keyPrefix: string) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const len = dist2(a, b) || 1;
  const dx = (b.x - a.x) / len;
  const dy = (b.y - a.y) / len;
  const nx = -dy;
  const ny = dx;
  const size = 5.5;
  const spacing = 5;

  const paths: React.ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const shift = (i - (count - 1) / 2) * spacing;
    const tipX = mx + dx * (shift + size * 0.45);
    const tipY = my + dy * (shift + size * 0.45);
    const backX = mx + dx * (shift - size * 0.55);
    const backY = my + dy * (shift - size * 0.55);
    const p1x = backX + nx * size * 0.65;
    const p1y = backY + ny * size * 0.65;
    const p2x = backX - nx * size * 0.65;
    const p2y = backY - ny * size * 0.65;
    paths.push(
      <path
        key={`${keyPrefix}-p-${i}`}
        d={`M ${p1x} ${p1y} L ${tipX} ${tipY} L ${p2x} ${p2y}`}
        fill="none"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  }
  return paths;
}

export interface GeometryDiagramProps {
  spec: DiagramSpec;
  width?: number;
  height?: number;
  interactive?: boolean;
  onClick?: () => void;
}

export const GeometryDiagram: React.FC<GeometryDiagramProps> = ({
  spec,
  width = 320,
  height = 200,
  interactive = false,
  onClick,
}) => {
  const clipId = useId().replace(/:/g, '');

  const pointMap = new Map<string, NormalizedPoint>();
  for (const [name, pSpec] of Object.entries(spec.points)) {
    pointMap.set(name, normalizePoint(name, pSpec));
  }

  // Compute world bounding box across points, circles, and free labels
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  const includeWorld = (x: number, y: number) => {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  };

  for (const pt of pointMap.values()) {
    includeWorld(pt.x, pt.y);
  }
  for (const c of spec.circles ?? []) {
    const center = pointMap.get(c.center);
    if (!center) continue;
    const through = c.through ? pointMap.get(c.through) : undefined;
    const r = through ? dist2(center, through) : c.radius ?? 1;
    includeWorld(center.x - r, center.y - r);
    includeWorld(center.x + r, center.y + r);
  }
  for (const lbl of spec.labels ?? []) {
    includeWorld(lbl.x, lbl.y);
  }

  if (!Number.isFinite(minX)) {
    minX = 0;
    maxX = 4;
    minY = 0;
    maxY = 2;
  }

  // Ensure non-degenerate span for purely collinear diagrams (e.g. Sbtw)
  const rawSpanX = Math.max(maxX - minX, 1.5);
  const rawSpanY = Math.max(maxY - minY, 1.4);
  const padX = 34;
  const padY = 28;
  const availW = width - padX * 2;
  const availH = height - padY * 2;
  const scale = Math.min(availW / rawSpanX, availH / rawSpanY);

  const worldCenterX = (minX + maxX) / 2;
  const worldCenterY = (minY + maxY) / 2;

  const toSvg = (p: Vec2): Vec2 => ({
    x: width / 2 + (p.x - worldCenterX) * scale,
    y: height / 2 - (p.y - worldCenterY) * scale,
  });

  const svgPoint = (name: string): Vec2 | null => {
    const p = pointMap.get(name);
    return p ? toSvg(p) : null;
  };

  // Centroid of visible points for automatic outward label placement
  const visiblePts = Array.from(pointMap.values()).filter((p) => !p.hidden);
  const svgCentroid = visiblePts.reduce(
    (acc, pt) => {
      const s = toSvg(pt);
      return { x: acc.x + s.x / visiblePts.length, y: acc.y + s.y / visiblePts.length };
    },
    { x: width / 2, y: height / 2 }
  );

  const extendExtent = Math.max(width, height) * 1.6;

  return (
    <div
      className={`diagram-wrapper ${interactive ? 'diagram-interactive' : ''}`}
      onClick={onClick}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={
        interactive && onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      title={interactive ? 'Click to enlarge diagram' : undefined}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        className="diagram-svg"
        aria-label={spec.caption ?? 'Geometry diagram'}
      >
        <defs>
          <clipPath id={`clip-${clipId}`}>
            <rect x={4} y={4} width={width - 8} height={height - 8} rx={6} />
          </clipPath>
        </defs>

        <g clipPath={`url(#clip-${clipId})`}>
          {/* 1. Shaded half-planes */}
          {(spec.halfPlanes ?? []).map((hp, idx) => {
            const p1 = svgPoint(hp.p1);
            const p2 = svgPoint(hp.p2);
            if (!p1 || !p2) return null;
            const len = dist2(p1, p2) || 1;
            const dx = (p2.x - p1.x) / len;
            const dy = (p2.y - p1.y) / len;
            // In math y-up coords, left of (p1->p2) is (-dy_math, dx_math).
            // Since SVG y is inverted (dy_svg = -dy_math), math-left corresponds to (dy_svg, -dx_svg).
            const sign = hp.side === 'left' ? 1 : -1;
            const nx = sign * dy;
            const ny = sign * -dx;

            const a = { x: p1.x - dx * extendExtent, y: p1.y - dy * extendExtent };
            const b = { x: p2.x + dx * extendExtent, y: p2.y + dy * extendExtent };
            const c = { x: b.x + nx * extendExtent, y: b.y + ny * extendExtent };
            const d = { x: a.x + nx * extendExtent, y: a.y + ny * extendExtent };
            const role = hp.role ?? 'given';

            return (
              <polygon
                key={`hp-${idx}`}
                points={`${a.x},${a.y} ${b.x},${b.y} ${c.x},${c.y} ${d.x},${d.y}`}
                fill={ROLE_FILL[role]}
              />
            );
          })}

          {/* 2. Polygons */}
          {(spec.polygons ?? []).map((poly, idx) => {
            const pts = poly.vertices.map(svgPoint).filter((p): p is Vec2 => p !== null);
            if (pts.length < 3) return null;
            const role = poly.role ?? 'base';
            return (
              <polygon
                key={`poly-${idx}`}
                points={pts.map((p) => `${p.x},${p.y}`).join(' ')}
                fill={ROLE_FILL[role]}
                fillOpacity={poly.opacity ?? 1}
                stroke={ROLE_COLOR[role]}
                strokeOpacity={0.35}
                strokeWidth={1}
              />
            );
          })}

          {/* 3. Circles */}
          {(spec.circles ?? []).map((circle, idx) => {
            const center = svgPoint(circle.center);
            const wCenter = pointMap.get(circle.center);
            if (!center || !wCenter) return null;
            const wThrough = circle.through ? pointMap.get(circle.through) : undefined;
            const worldR = wThrough ? dist2(wCenter, wThrough) : circle.radius ?? 1;
            const svgR = worldR * scale;
            const role = circle.role ?? 'base';
            const color = ROLE_COLOR[role];
            const isDashed = circle.dashed ?? (role === 'conclusion' || role === 'aux');

            return (
              <circle
                key={`circle-${idx}`}
                cx={center.x}
                cy={center.y}
                r={svgR}
                fill="none"
                stroke={color}
                strokeWidth={role === 'base' ? 1.5 : 1.9}
                strokeDasharray={isDashed ? '5 4' : undefined}
              />
            );
          })}

          {/* 4. Infinite lines */}
          {(spec.lines ?? []).map((line, idx) => {
            const p1 = svgPoint(line.p1);
            const p2 = svgPoint(line.p2);
            if (!p1 || !p2) return null;
            const len = dist2(p1, p2) || 1;
            const dx = (p2.x - p1.x) / len;
            const dy = (p2.y - p1.y) / len;
            const a = { x: p1.x - dx * extendExtent, y: p1.y - dy * extendExtent };
            const b = { x: p2.x + dx * extendExtent, y: p2.y + dy * extendExtent };
            const role = line.role ?? 'base';
            const color = ROLE_COLOR[role];
            const isDashed = line.dashed ?? (role === 'aux');

            return (
              <g key={`line-${idx}`}>
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={color}
                  strokeWidth={role === 'base' ? 1.5 : 2}
                  strokeDasharray={isDashed ? '5 4' : undefined}
                />
                {line.parallelMarks &&
                  renderParallelMarks(p1, p2, line.parallelMarks, color, `line-${idx}`)}
                {line.label && (
                  <text
                    x={p2.x + dx * 22 - dy * 10}
                    y={p2.y + dy * 22 + dx * 10}
                    fill={color}
                    fontSize={12}
                    fontStyle="italic"
                    fontWeight={600}
                    textAnchor="middle"
                  >
                    {line.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* 5. Rays */}
          {(spec.rays ?? []).map((ray, idx) => {
            const p1 = svgPoint(ray.from);
            const p2 = svgPoint(ray.through);
            if (!p1 || !p2) return null;
            const len = dist2(p1, p2) || 1;
            const dx = (p2.x - p1.x) / len;
            const dy = (p2.y - p1.y) / len;
            const end = { x: p1.x + dx * extendExtent, y: p1.y + dy * extendExtent };
            const role = ray.role ?? 'base';
            const color = ROLE_COLOR[role];
            const isDashed = ray.dashed ?? role === 'aux';

            return (
              <line
                key={`ray-${idx}`}
                x1={p1.x}
                y1={p1.y}
                x2={end.x}
                y2={end.y}
                stroke={color}
                strokeWidth={role === 'base' ? 1.5 : 2}
                strokeDasharray={isDashed ? '5 4' : undefined}
              />
            );
          })}

          {/* 6. Segments */}
          {(spec.segments ?? []).map((seg, idx) => {
            const a = svgPoint(seg.from);
            const b = svgPoint(seg.to);
            if (!a || !b) return null;
            const role = seg.role ?? 'base';
            const color = ROLE_COLOR[role];
            const isDashed = seg.dashed ?? role === 'aux';
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2;
            const len = dist2(a, b) || 1;
            const nx = -(b.y - a.y) / len;
            const ny = (b.x - a.x) / len;

            return (
              <g key={`seg-${idx}`}>
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={color}
                  strokeWidth={role === 'base' ? 1.7 : 2.1}
                  strokeDasharray={isDashed ? '5 4' : undefined}
                  strokeLinecap="round"
                />
                {seg.arrow && (() => {
                  const dx = (b.x - a.x) / len;
                  const dy = (b.y - a.y) / len;
                  const tipX = b.x - dx * 5;
                  const tipY = b.y - dy * 5;
                  const backX = tipX - dx * 8;
                  const backY = tipY - dy * 8;
                  return (
                    <path
                      d={`M ${backX - dy * 4.2} ${backY + dx * 4.2} L ${tipX} ${tipY} L ${backX + dy * 4.2} ${backY - dx * 4.2}`}
                      fill="none"
                      stroke={color}
                      strokeWidth={1.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  );
                })()}
                {seg.ticks && renderTicks(a, b, seg.ticks, color, `seg-${idx}`)}
                {seg.parallelMarks &&
                  renderParallelMarks(a, b, seg.parallelMarks, color, `seg-${idx}`)}
                {seg.label && (
                  <text
                    x={mx + nx * 11}
                    y={my + ny * 11}
                    fill={color}
                    fontSize={11}
                    fontStyle="italic"
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    {seg.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* 7. Angles */}
          {(spec.angles ?? []).map((ang, idx) => {
            const pa = svgPoint(ang.a);
            const pv = svgPoint(ang.vertex);
            const pc = svgPoint(ang.c);
            if (!pa || !pv || !pc) return null;

            const role = ang.role ?? 'given';
            const color = ROLE_COLOR[role];

            const ua = {
              x: (pa.x - pv.x) / (dist2(pv, pa) || 1),
              y: (pa.y - pv.y) / (dist2(pv, pa) || 1),
            };
            const uc = {
              x: (pc.x - pv.x) / (dist2(pv, pc) || 1),
              y: (pc.y - pv.y) / (dist2(pv, pc) || 1),
            };

            if (ang.rightAngle) {
              const s = ang.radius ?? 12;
              const p1 = { x: pv.x + ua.x * s, y: pv.y + ua.y * s };
              const p2 = { x: pv.x + (ua.x + uc.x) * s, y: pv.y + (ua.y + uc.y) * s };
              const p3 = { x: pv.x + uc.x * s, y: pv.y + uc.y * s };
              return (
                <path
                  key={`ang-${idx}`}
                  d={`M ${p1.x} ${p1.y} L ${p2.x} ${p2.y} L ${p3.x} ${p3.y}`}
                  fill="none"
                  stroke={color}
                  strokeWidth={1.6}
                />
              );
            }

            const a1 = Math.atan2(ua.y, ua.x);
            const a2 = Math.atan2(uc.y, uc.x);
            let diff = a2 - a1;
            while (diff <= -Math.PI) diff += 2 * Math.PI;
            while (diff > Math.PI) diff -= 2 * Math.PI;

            const sweep = diff >= 0 ? 1 : 0;
            const baseR = ang.radius ?? 19;
            const arcCount = ang.arcs ?? 1;
            const midAngle = a1 + diff / 2;

            return (
              <g key={`ang-${idx}`}>
                {/* Subtle filled wedge */}
                <path
                  d={`M ${pv.x} ${pv.y} L ${pv.x + Math.cos(a1) * baseR} ${pv.y + Math.sin(a1) * baseR} A ${baseR} ${baseR} 0 0 ${sweep} ${pv.x + Math.cos(a2) * baseR} ${pv.y + Math.sin(a2) * baseR} Z`}
                  fill={ROLE_FILL[role]}
                />
                {Array.from({ length: arcCount }).map((_, k) => {
                  const r = baseR + k * 4;
                  const sx = pv.x + Math.cos(a1) * r;
                  const sy = pv.y + Math.sin(a1) * r;
                  const ex = pv.x + Math.cos(a2) * r;
                  const ey = pv.y + Math.sin(a2) * r;
                  return (
                    <path
                      key={`arc-${k}`}
                      d={`M ${sx} ${sy} A ${r} ${r} 0 0 ${sweep} ${ex} ${ey}`}
                      fill="none"
                      stroke={color}
                      strokeWidth={1.7}
                      strokeDasharray={role === 'conclusion' ? '4 2' : undefined}
                    />
                  );
                })}
                {ang.label && (
                  <text
                    x={pv.x + Math.cos(midAngle) * (baseR + (arcCount - 1) * 4 + 12)}
                    y={pv.y + Math.sin(midAngle) * (baseR + (arcCount - 1) * 4 + 12)}
                    fill={color}
                    fontSize={10.5}
                    fontWeight={600}
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    {ang.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* 8. Betweenness brackets (System E Sbtw) */}
          {(spec.betweenBrackets ?? []).map((br, idx) => {
            const pFrom = svgPoint(br.from);
            const pMid = svgPoint(br.mid);
            const pTo = svgPoint(br.to);
            if (!pFrom || !pMid || !pTo) return null;
            const role = br.role ?? 'given';
            const color = ROLE_COLOR[role];
            const offset = br.offset ?? -26; // negative = above in SVG
            const mx = (pFrom.x + pTo.x) / 2;
            const my = (pFrom.y + pTo.y) / 2 + offset;
            const ctrlY = (pFrom.y + pTo.y) / 2 + offset * 1.45;

            return (
              <g key={`br-${idx}`}>
                <path
                  d={`M ${pFrom.x} ${pFrom.y + (offset < 0 ? -7 : 7)} Q ${mx} ${ctrlY} ${pTo.x} ${pTo.y + (offset < 0 ? -7 : 7)}`}
                  fill="none"
                  stroke={color}
                  strokeWidth={1.7}
                  strokeDasharray={role === 'conclusion' ? '5 3' : undefined}
                />
                <circle cx={pMid.x} cy={pMid.y} r={5.5} fill="none" stroke={color} strokeWidth={1.4} />
                {br.label && (
                  <text
                    x={mx}
                    y={my + (offset < 0 ? -4 : 11)}
                    fill={color}
                    fontSize={10}
                    fontWeight={600}
                    textAnchor="middle"
                  >
                    {br.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* 9. Points & Labels */}
          {visiblePts.map((pt) => {
            const s = toSvg(pt);
            const color = ROLE_COLOR[pt.role];

            let lx: number;
            let ly: number;
            if (pt.labelOffset) {
              lx = s.x + pt.labelOffset[0];
              ly = s.y + pt.labelOffset[1];
            } else {
              const vx = s.x - svgCentroid.x;
              const vy = s.y - svgCentroid.y;
              const len = Math.hypot(vx, vy);
              if (len > 4) {
                lx = s.x + (vx / len) * 14;
                ly = s.y + (vy / len) * 14;
              } else {
                lx = s.x + 10;
                ly = s.y - 11;
              }
            }

            return (
              <g key={`pt-${pt.name}`}>
                <circle
                  cx={s.x}
                  cy={s.y}
                  r={3.6}
                  fill={pt.role === 'base' ? 'var(--diag-point-fill)' : color}
                  stroke="var(--diag-point-stroke)"
                  strokeWidth={1.4}
                />
                <text
                  x={lx}
                  y={ly}
                  fill={pt.role === 'base' ? 'var(--diag-label-fill)' : color}
                  fontSize={12.5}
                  fontWeight={700}
                  fontStyle="italic"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  paintOrder="stroke"
                  stroke="var(--diag-label-halo)"
                  strokeWidth={3.2}
                  strokeLinejoin="round"
                >
                  {pt.label}
                </text>
              </g>
            );
          })}

          {/* 10. Free annotations */}
          {(spec.labels ?? []).map((lbl, idx) => {
            const s = toSvg({ x: lbl.x, y: lbl.y });
            const color = ROLE_COLOR[lbl.role ?? 'base'];
            return (
              <text
                key={`lbl-${idx}`}
                x={s.x}
                y={s.y}
                fill={color}
                fontSize={11}
                fontWeight={600}
                textAnchor="middle"
                dominantBaseline="middle"
              >
                {lbl.text}
              </text>
            );
          })}
        </g>
      </svg>

      {spec.caption && (
        <div className="diagram-caption">
          <span>{spec.caption}</span>
        </div>
      )}
    </div>
  );
};
