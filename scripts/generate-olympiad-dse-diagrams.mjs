import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outPath = path.resolve(__dirname, '..', 'src', 'data', 'diagrams', 'olympiadDse.json');

const pt = (x, y, labelOffset = [0, -14], role = 'base', extra = {}) => ({
  x: Number(x.toFixed(3)),
  y: Number(y.toFixed(3)),
  labelOffset,
  role,
  ...extra,
});

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const onCirc = (r, deg, ox = 0, oy = 0) => [
  ox + r * Math.cos((deg * Math.PI) / 180),
  oy + r * Math.sin((deg * Math.PI) / 180),
];

function circumcenter(A, B, C) {
  const [ax, ay] = A, [bx, by] = B, [cx, cy] = C;
  const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
  const a2 = ax * ax + ay * ay;
  const b2 = bx * bx + by * by;
  const c2 = cx * cx + cy * cy;
  return [
    (a2 * (by - cy) + b2 * (cy - ay) + c2 * (ay - by)) / d,
    (a2 * (cx - bx) + b2 * (ax - cx) + c2 * (bx - ax)) / d,
  ];
}

function incenterAndRadius(A, B, C) {
  const a = dist(B, C);
  const b = dist(C, A);
  const c = dist(A, B);
  const s = a + b + c;
  const I = [(a * A[0] + b * B[0] + c * C[0]) / s, (a * A[1] + b * B[1] + c * C[1]) / s];
  const area = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])) / 2;
  return { I, r: (2 * area) / s };
}

function circleIntersections(O1, r1, O2, r2) {
  const d = dist(O1, O2);
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const xm = O1[0] + (a * (O2[0] - O1[0])) / d;
  const ym = O1[1] + (a * (O2[1] - O1[1])) / d;
  const rx = (-(O2[1] - O1[1]) * h) / d;
  const ry = ((O2[0] - O1[0]) * h) / d;
  return [
    [xm + rx, ym + ry],
    [xm - rx, ym - ry],
  ];
}

function radicalAxisLine(O1, r1, O2, r2, halfLen = 2.6) {
  const vx = O2[0] - O1[0];
  const vy = O2[1] - O1[1];
  const d2 = vx * vx + vy * vy;
  const d = Math.sqrt(d2);
  const t = (d2 + r1 * r1 - r2 * r2) / (2 * d2);
  const mx = O1[0] + t * vx;
  const my = O1[1] + t * vy;
  const nx = -vy / d;
  const ny = vx / d;
  return {
    M: [mx, my],
    L1: [mx - halfLen * nx, my - halfLen * ny],
    L2: [mx + halfLen * nx, my + halfLen * ny],
  };
}

function lineInter(p1, p2, p3, p4) {
  const x1 = p1[0], y1 = p1[1], x2 = p2[0], y2 = p2[1];
  const x3 = p3[0], y3 = p3[1], x4 = p4[0], y4 = p4[1];
  const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  const px = ((x1 * y2 - y1 * x2) * (x3 - x4) - (x1 - x2) * (x3 * y4 - y3 * x4)) / den;
  const py = ((x1 * y2 - y1 * x2) * (y3 - y4) - (y1 - y2) * (x3 * y4 - y3 * x4)) / den;
  return [px, py];
}

function tangentFromExternal(O, r, P, sign = 1) {
  const dx = P[0] - O[0];
  const dy = P[1] - O[1];
  const d = Math.hypot(dx, dy);
  const baseAng = Math.atan2(dy, dx);
  const alpha = Math.acos(r / d);
  const th = baseAng + sign * alpha;
  return [O[0] + r * Math.cos(th), O[1] + r * Math.sin(th)];
}

// Precompute exact Euler triangle (scalene non-equilateral so O != I cleanly!)
const E_A = [0, 0];
const E_B = [5.2, 0];
const E_C = [1.4, 3.8];
const E_O = circumcenter(E_A, E_B, E_C);
const E_R = dist(E_O, E_A);
const { I: E_I, r: E_r } = incenterAndRadius(E_A, E_B, E_C);

// Precompute exact Miquel configuration
const MQ_A = [1.8, 3.6];
const MQ_B = [0, 0];
const MQ_C = [5.0, 0];
const MQ_D = [2.4, 0]; // on BC
const MQ_E = [MQ_C[0] + 0.48 * (MQ_A[0] - MQ_C[0]), MQ_C[1] + 0.48 * (MQ_A[1] - MQ_C[1])]; // on CA
const MQ_F = [MQ_A[0] + 0.56 * (MQ_B[0] - MQ_A[0]), MQ_A[1] + 0.56 * (MQ_B[1] - MQ_A[1])]; // on AB
const MQ_OA = circumcenter(MQ_A, MQ_E, MQ_F);
const MQ_OB = circumcenter(MQ_B, MQ_F, MQ_D);
const MQ_OC = circumcenter(MQ_C, MQ_D, MQ_E);
const [mqP1, mqP2] = circleIntersections(MQ_OA, dist(MQ_OA, MQ_F), MQ_OB, dist(MQ_OB, MQ_F));
const MQ_M = dist(mqP1, MQ_F) > dist(mqP2, MQ_F) ? mqP1 : mqP2;

// Precompute exact Miquel Complete Quadrilateral (D, E, F collinear!)
const CQ_A = [1.6, 3.2];
const CQ_B = [0, 0];
const CQ_C = [4.4, 0];
// Line through F on AB (t=0.45 from A) and E on AC (t=0.65 from A), meets BC extended at D!
const CQ_F = [CQ_A[0] + 0.42 * (CQ_B[0] - CQ_A[0]), CQ_A[1] + 0.42 * (CQ_B[1] - CQ_A[1])];
const CQ_E = [CQ_A[0] + 0.68 * (CQ_C[0] - CQ_A[0]), CQ_A[1] + 0.68 * (CQ_C[1] - CQ_A[1])];
const CQ_D = lineInter(CQ_F, CQ_E, CQ_B, CQ_C);
const CQ_OABC = circumcenter(CQ_A, CQ_B, CQ_C);
const CQ_OAEF = circumcenter(CQ_A, CQ_E, CQ_F);
const CQ_OBFD = circumcenter(CQ_B, CQ_F, CQ_D);
const CQ_OCDE = circumcenter(CQ_C, CQ_D, CQ_E);
const [cqP1, cqP2] = circleIntersections(CQ_OABC, dist(CQ_OABC, CQ_A), CQ_OAEF, dist(CQ_OAEF, CQ_A));
const CQ_M = dist(cqP1, CQ_A) > dist(cqP2, CQ_A) ? cqP1 : cqP2;

// Precompute Radical Center of 3 non-collinear circles
const RC_O1 = [-1.9, -0.6], RC_r1 = 1.45;
const RC_O2 = [1.8, -0.4], RC_r2 = 1.3;
const RC_O3 = [-0.1, 2.2], RC_r3 = 1.2;
const ra12 = radicalAxisLine(RC_O1, RC_r1, RC_O2, RC_r2, 2.5);
const ra23 = radicalAxisLine(RC_O2, RC_r2, RC_O3, RC_r3, 2.5);
const ra31 = radicalAxisLine(RC_O3, RC_r3, RC_O1, RC_r1, 2.5);
const RC_R = lineInter(ra12.L1, ra12.L2, ra23.L1, ra23.L2);

// Two intersecting circles for radical axis theorems
const I2_O1 = [-1.2, 0], I2_r1 = 1.8;
const I2_O2 = [1.4, 0], I2_r2 = 1.5;
const [I2_A, I2_B] = circleIntersections(I2_O1, I2_r1, I2_O2, I2_r2);
const I2_ra = radicalAxisLine(I2_O1, I2_r1, I2_O2, I2_r2, 2.3);
const I2_P = [I2_ra.M[0], 2.5];
const I2_T1 = tangentFromExternal(I2_O1, I2_r1, I2_P, 1);
const I2_T2 = tangentFromExternal(I2_O2, I2_r2, I2_P, -1);

// Two-tangent external point C23
const TP_O = [0, 0], TP_r = 1.6, TP_T = [3.4, 0];
const TP_P = tangentFromExternal(TP_O, TP_r, TP_T, 1);
const TP_Q = tangentFromExternal(TP_O, TP_r, TP_T, -1);

// Secant & Tangent Power of a Point
const POP_O = [0, 0], POP_r = 1.75;
const POP_Pext = [-3.3, -0.2];
const POP_T = tangentFromExternal(POP_O, POP_r, POP_Pext, 1);
// Secant 1 through Pext at angle +10 deg -> exact circle intersections
function lineCircleInter(O, r, P, dirDeg) {
  const th = (dirDeg * Math.PI) / 180;
  const ux = Math.cos(th), uy = Math.sin(th);
  const fx = P[0] - O[0], fy = P[1] - O[1];
  const b = 2 * (fx * ux + fy * uy);
  const c = fx * fx + fy * fy - r * r;
  const disc = Math.sqrt(Math.max(0, b * b - 4 * c));
  const t1 = (-b - disc) / 2;
  const t2 = (-b + disc) / 2;
  return [
    [P[0] + t1 * ux, P[1] + t1 * uy],
    [P[0] + t2 * ux, P[1] + t2 * uy],
  ];
}
const [POP_A, POP_B] = lineCircleInter(POP_O, POP_r, POP_Pext, 10);
const [POP_C, POP_D] = lineCircleInter(POP_O, POP_r, POP_Pext, -16);
// Internal chords through Pint
const POP_Pint = [-0.45, -0.2];
const [CH_A, CH_B] = lineCircleInter(POP_O, POP_r, POP_Pint, 22);
const [CH_C, CH_D] = lineCircleInter(POP_O, POP_r, POP_Pint, -48);

const diagrams = {
  // ==================== DSEReasons.BasicTheorems (22) ====================
  'Theory.DSEReasons.BasicTheorems::corr_angs_equal': {
    caption: 'R05. Equal corresponding angles (∠ABD = ∠CDE) imply AB ∥ CD.',
    points: {
      B: pt(1.5, 2.2, [-14, -8], 'base'),
      A: pt(4.4, 2.2, [14, -6], 'conclusion'),
      D: pt(0.9, 0.8, [-14, 10], 'base'),
      C: pt(4.0, 0.8, [14, 10], 'conclusion'),
      E: pt(0.4, -0.37, [-14, 10], 'given'),
    },
    lines: [
      { p1: 'B', p2: 'A', role: 'conclusion', parallelMarks: 1 },
      { p1: 'D', p2: 'C', role: 'conclusion', parallelMarks: 1 },
      { p1: 'E', p2: 'B', role: 'base' },
    ],
    angles: [
      { a: 'A', vertex: 'B', c: 'D', role: 'given', arcs: 1 },
      { a: 'C', vertex: 'D', c: 'E', role: 'given', arcs: 1 },
    ],
  },

  'Theory.DSEReasons.BasicTheorems::alt_angs_equal': {
    caption: 'R07. Equal alternate angles (∠ABC = ∠BCD, DiffSide A D B C) imply AB ∥ CD.',
    points: {
      A: pt(0.2, 2.4, [-14, -8], 'conclusion'),
      B: pt(2.9, 2.4, [14, -8], 'base'),
      C: pt(1.8, 0.4, [-14, 12], 'base'),
      D: pt(4.5, 0.4, [14, 12], 'conclusion'),
    },
    lines: [
      { p1: 'A', p2: 'B', role: 'conclusion', parallelMarks: 1 },
      { p1: 'C', p2: 'D', role: 'conclusion', parallelMarks: 1 },
    ],
    segments: [{ from: 'B', to: 'C', role: 'base' }],
    angles: [
      { a: 'A', vertex: 'B', c: 'C', role: 'given', arcs: 1 },
      { a: 'B', vertex: 'C', c: 'D', role: 'given', arcs: 1 },
    ],
  },

  'Theory.DSEReasons.BasicTheorems::int_angs_supp': {
    caption: 'R09. Supplementary interior angles (∠ABD + ∠BDC = 180°) imply AB ∥ CD.',
    points: {
      B: pt(1.2, 2.4, [-14, -8], 'base'),
      A: pt(4.5, 2.4, [14, -8], 'conclusion'),
      D: pt(0.5, 0.4, [-14, 12], 'base'),
      C: pt(4.2, 0.4, [14, 12], 'conclusion'),
    },
    lines: [
      { p1: 'B', p2: 'A', role: 'conclusion', parallelMarks: 1 },
      { p1: 'D', p2: 'C', role: 'conclusion', parallelMarks: 1 },
    ],
    segments: [{ from: 'B', to: 'D', role: 'base' }],
    angles: [
      { a: 'A', vertex: 'B', c: 'D', role: 'given', arcs: 1, label: 'α' },
      { a: 'B', vertex: 'D', c: 'C', role: 'given', arcs: 2, label: '180°−α' },
    ],
  },

  'Theory.DSEReasons.BasicTheorems::prop_of_isos_tri': {
    caption: 'R13. In isosceles △ABC (AB = AC), median, altitude, and angle bisector from A coincide.',
    points: {
      A: pt(2.2, 3.3, [0, -14], 'given'),
      B: pt(0, 0, [-14, 12], 'given'),
      C: pt(4.4, 0, [14, 12], 'given'),
      D: pt(2.2, 0, [0, 16], 'conclusion'),
    },
    segments: [
      { from: 'A', to: 'B', role: 'given', ticks: 2 },
      { from: 'A', to: 'C', role: 'given', ticks: 2 },
      { from: 'B', to: 'D', role: 'conclusion', ticks: 1 },
      { from: 'D', to: 'C', role: 'conclusion', ticks: 1 },
      { from: 'A', to: 'D', role: 'conclusion' },
    ],
    angles: [
      { a: 'C', vertex: 'D', c: 'A', role: 'conclusion', rightAngle: true },
      { a: 'B', vertex: 'A', c: 'D', role: 'conclusion', arcs: 1 },
      { a: 'D', vertex: 'A', c: 'C', role: 'conclusion', arcs: 1 },
    ],
  },

  'Theory.DSEReasons.BasicTheorems::cong_AAS': {
    caption: 'R22. AAS congruence: ∠B = ∠E, ∠C = ∠F, AB = DE ⟹ △ABC ≅ △DEF.',
    points: {
      A: pt(0.5, 2.3, [0, -14], 'base'),
      B: pt(0, 0, [-12, 12], 'base'),
      C: pt(2.1, 0, [12, 12], 'base'),
      D: pt(3.5, 2.3, [0, -14], 'base'),
      E: pt(3.0, 0, [-12, 12], 'base'),
      F: pt(5.1, 0, [12, 12], 'base'),
    },
    polygons: [
      { vertices: ['A', 'B', 'C'], role: 'conclusion', opacity: 0.12 },
      { vertices: ['D', 'E', 'F'], role: 'conclusion', opacity: 0.12 },
    ],
    segments: [
      { from: 'A', to: 'B', role: 'given', ticks: 1 },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'D', to: 'E', role: 'given', ticks: 1 },
      { from: 'E', to: 'F', role: 'base' },
      { from: 'F', to: 'D', role: 'base' },
    ],
    angles: [
      { a: 'C', vertex: 'B', c: 'A', role: 'given', arcs: 1 },
      { a: 'A', vertex: 'C', c: 'B', role: 'given', arcs: 2 },
      { a: 'F', vertex: 'E', c: 'D', role: 'given', arcs: 1 },
      { a: 'D', vertex: 'F', c: 'E', role: 'given', arcs: 2 },
    ],
  },

  'Theory.DSEReasons.BasicTheorems::cong_RHS': {
    caption: 'R23. RHS congruence: ∠B = ∠E = 90°, hypotenuse AC = DF, leg AB = DE ⟹ △ABC ≅ △DEF.',
    points: {
      A: pt(0, 2.2, [-12, -10], 'base'),
      B: pt(0, 0, [-12, 12], 'base'),
      C: pt(2.0, 0, [12, 12], 'base'),
      D: pt(3.2, 2.2, [-12, -10], 'base'),
      E: pt(3.2, 0, [-12, 12], 'base'),
      F: pt(5.2, 0, [12, 12], 'base'),
    },
    polygons: [
      { vertices: ['A', 'B', 'C'], role: 'conclusion', opacity: 0.12 },
      { vertices: ['D', 'E', 'F'], role: 'conclusion', opacity: 0.12 },
    ],
    segments: [
      { from: 'A', to: 'B', role: 'given', ticks: 1 },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'given', ticks: 2 },
      { from: 'D', to: 'E', role: 'given', ticks: 1 },
      { from: 'E', to: 'F', role: 'base' },
      { from: 'F', to: 'D', role: 'given', ticks: 2 },
    ],
    angles: [
      { a: 'C', vertex: 'B', c: 'A', role: 'given', rightAngle: true },
      { a: 'F', vertex: 'E', c: 'D', role: 'given', rightAngle: true },
    ],
  },

  'Theory.DSEReasons.BasicTheorems::three_sides_prop': {
    caption: 'R27. Three sides proportional (AB/DE = BC/EF = CA/FD = k) ⟹ △ABC ~ △DEF.',
    points: {
      A: pt(0.8, 2.6, [0, -14], 'base'),
      B: pt(0, 0, [-12, 12], 'base'),
      C: pt(2.4, 0, [12, 12], 'base'),
      D: pt(3.9, 1.73, [0, -14], 'base'),
      E: pt(3.4, 0, [-12, 12], 'base'),
      F: pt(5.0, 0, [12, 12], 'base'),
    },
    polygons: [
      { vertices: ['A', 'B', 'C'], role: 'conclusion', opacity: 0.12 },
      { vertices: ['D', 'E', 'F'], role: 'conclusion', opacity: 0.12 },
    ],
    segments: [
      { from: 'A', to: 'B', role: 'given', label: 'kc' },
      { from: 'B', to: 'C', role: 'given', label: 'ka' },
      { from: 'C', to: 'A', role: 'given', label: 'kb' },
      { from: 'D', to: 'E', role: 'given', label: 'c' },
      { from: 'E', to: 'F', role: 'given', label: 'a' },
      { from: 'F', to: 'D', role: 'given', label: 'b' },
    ],
  },

  'Theory.DSEReasons.BasicTheorems::ratio_of_2_sides_inc_ang': {
    caption: 'R28. Two sides proportional with equal included angle ∠B = ∠E ⟹ △ABC ~ △DEF.',
    points: {
      A: pt(0.7, 2.6, [0, -14], 'base'),
      B: pt(0, 0, [-12, 12], 'base'),
      C: pt(2.4, 0, [12, 12], 'base'),
      D: pt(3.85, 1.73, [0, -14], 'base'),
      E: pt(3.4, 0, [-12, 12], 'base'),
      F: pt(5.0, 0, [12, 12], 'base'),
    },
    polygons: [
      { vertices: ['A', 'B', 'C'], role: 'conclusion', opacity: 0.12 },
      { vertices: ['D', 'E', 'F'], role: 'conclusion', opacity: 0.12 },
    ],
    segments: [
      { from: 'A', to: 'B', role: 'given', label: 'kc' },
      { from: 'B', to: 'C', role: 'given', label: 'ka' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'D', to: 'E', role: 'given', label: 'c' },
      { from: 'E', to: 'F', role: 'given', label: 'a' },
      { from: 'F', to: 'D', role: 'base' },
    ],
    angles: [
      { a: 'C', vertex: 'B', c: 'A', role: 'given', arcs: 1 },
      { a: 'F', vertex: 'E', c: 'D', role: 'given', arcs: 1 },
    ],
  },

  'Theory.DSEReasons.BasicTheorems::Similar.corr_sides_AB_BC': {
    caption: 'R29. Similar △ABC ~ △DEF ⟹ AB / DE = BC / EF.',
    points: {
      A: pt(0.7, 2.5, [0, -14], 'base'),
      B: pt(0, 0, [-12, 12], 'base'),
      C: pt(2.4, 0, [12, 12], 'base'),
      D: pt(3.85, 1.67, [0, -14], 'base'),
      E: pt(3.4, 0, [-12, 12], 'base'),
      F: pt(5.0, 0, [12, 12], 'base'),
    },
    polygons: [
      { vertices: ['A', 'B', 'C'], role: 'given', opacity: 0.1 },
      { vertices: ['D', 'E', 'F'], role: 'given', opacity: 0.1 },
    ],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion' },
      { from: 'B', to: 'C', role: 'conclusion' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'D', to: 'E', role: 'conclusion' },
      { from: 'E', to: 'F', role: 'conclusion' },
      { from: 'F', to: 'D', role: 'base' },
    ],
  },

  'Theory.DSEReasons.BasicTheorems::Similar.corr_sides_BC_CA': {
    caption: 'Similar △ABC ~ △DEF ⟹ BC / EF = CA / FD.',
    points: {
      A: pt(0.7, 2.5, [0, -14], 'base'),
      B: pt(0, 0, [-12, 12], 'base'),
      C: pt(2.4, 0, [12, 12], 'base'),
      D: pt(3.85, 1.67, [0, -14], 'base'),
      E: pt(3.4, 0, [-12, 12], 'base'),
      F: pt(5.0, 0, [12, 12], 'base'),
    },
    polygons: [
      { vertices: ['A', 'B', 'C'], role: 'given', opacity: 0.1 },
      { vertices: ['D', 'E', 'F'], role: 'given', opacity: 0.1 },
    ],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'conclusion' },
      { from: 'C', to: 'A', role: 'conclusion' },
      { from: 'D', to: 'E', role: 'base' },
      { from: 'E', to: 'F', role: 'conclusion' },
      { from: 'F', to: 'D', role: 'conclusion' },
    ],
  },

  'Theory.DSEReasons.BasicTheorems::Similar.corr_sides_CA_AB': {
    caption: 'Similar △ABC ~ △DEF ⟹ CA / FD = AB / DE.',
    points: {
      A: pt(0.7, 2.5, [0, -14], 'base'),
      B: pt(0, 0, [-12, 12], 'base'),
      C: pt(2.4, 0, [12, 12], 'base'),
      D: pt(3.85, 1.67, [0, -14], 'base'),
      E: pt(3.4, 0, [-12, 12], 'base'),
      F: pt(5.0, 0, [12, 12], 'base'),
    },
    polygons: [
      { vertices: ['A', 'B', 'C'], role: 'given', opacity: 0.1 },
      { vertices: ['D', 'E', 'F'], role: 'given', opacity: 0.1 },
    ],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'conclusion' },
      { from: 'D', to: 'E', role: 'conclusion' },
      { from: 'E', to: 'F', role: 'base' },
      { from: 'F', to: 'D', role: 'conclusion' },
    ],
  },

  'Theory.DSEReasons.BasicTheorems::triangle_inequality': {
    caption: 'R31. Triangle inequality: AB + BC > AC (and cyclic permutations) for non-collinear A, B, C.',
    points: {
      A: pt(0, 0, [-14, 12], 'given'),
      B: pt(1.9, 2.6, [0, -14], 'given'),
      C: pt(4.8, 0, [14, 12], 'given'),
    },
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', label: 'c' },
      { from: 'B', to: 'C', role: 'conclusion', label: 'a' },
      { from: 'A', to: 'C', role: 'given', label: 'b < a + c' },
    ],
  },

  'Theory.DSEReasons.BasicTheorems::prop_of_incenter': {
    caption: 'R32. Incenter I lies on all three internal angle bisectors of △ABC.',
    points: {
      A: pt(...E_A, [-14, 12], 'given'),
      B: pt(...E_B, [14, 12], 'given'),
      C: pt(...E_C, [0, -14], 'given'),
      I: pt(...E_I, [14, -8], 'given'),
    },
    circles: [{ center: 'I', radius: Number(E_r.toFixed(3)), role: 'aux', dashed: true }],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'A', to: 'I', role: 'conclusion' },
      { from: 'B', to: 'I', role: 'conclusion' },
      { from: 'C', to: 'I', role: 'conclusion' },
    ],
    angles: [
      { a: 'B', vertex: 'A', c: 'I', role: 'conclusion', arcs: 1 },
      { a: 'I', vertex: 'A', c: 'C', role: 'conclusion', arcs: 1 },
    ],
  },

  'Theory.DSEReasons.BasicTheorems::prop_of_centroid': {
    caption: 'R33. Centroid G: cevian through G hits the opposite side at its midpoint (X, Y, Z).',
    points: {
      A: pt(1.6, 3.6, [0, -14], 'given'),
      B: pt(0, 0, [-14, 12], 'given'),
      C: pt(5.0, 0, [14, 12], 'given'),
      G: pt(2.2, 1.2, [14, -6], 'given'),
      X: pt(2.5, 0, [0, 16], 'conclusion'),
      Y: pt(3.3, 1.8, [14, -6], 'conclusion'),
      Z: pt(0.8, 1.8, [-14, -6], 'conclusion'),
    },
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'A', to: 'X', role: 'conclusion' },
      { from: 'B', to: 'Y', role: 'conclusion' },
      { from: 'C', to: 'Z', role: 'conclusion' },
    ],
  },

  'Theory.DSEReasons.BasicTheorems::prop_of_orthocenter': {
    caption: 'R34. Orthocenter H: lines AH, BH, CH are perpendicular to opposite sides BC, CA, AB.',
    points: {
      A: pt(0, 0, [-14, 12], 'given'),
      B: pt(1.8, 3.6, [0, -14], 'given'),
      C: pt(5.0, 0, [14, 12], 'given'),
      H: pt(1.8, 1.6, [14, -6], 'given'),
      Q: pt(1.8, 0, [0, 16], 'aux', { label: '' }),
      R: pt(1.0, 2.0, [-14, -6], 'aux', { label: '' }),
    },
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'B', to: 'Q', role: 'conclusion' },
      { from: 'C', to: 'R', role: 'conclusion' },
      { from: 'A', to: 'H', role: 'conclusion', dashed: true },
    ],
    angles: [
      { a: 'C', vertex: 'Q', c: 'B', role: 'conclusion', rightAngle: true },
      { a: 'B', vertex: 'R', c: 'C', role: 'conclusion', rightAngle: true },
    ],
  },

  'Theory.DSEReasons.BasicTheorems::prop_of_circumcenter': {
    caption: 'R35. Circumcenter O lies on the perpendicular bisectors of all three sides.',
    points: {
      A: pt(...E_A, [-14, 12], 'given'),
      B: pt(...E_B, [14, 12], 'given'),
      C: pt(...E_C, [0, -14], 'given'),
      O: pt(...E_O, [14, -6], 'given'),
      Mab: pt(2.6, 0, [0, 15], 'aux', { label: '' }),
    },
    circles: [{ center: 'O', through: 'A', role: 'aux', dashed: true }],
    segments: [
      { from: 'A', to: 'Mab', role: 'base', ticks: 1 },
      { from: 'Mab', to: 'B', role: 'base', ticks: 1 },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'O', to: 'Mab', role: 'conclusion' },
      { from: 'O', to: 'A', role: 'aux', dashed: true },
      { from: 'O', to: 'B', role: 'aux', dashed: true },
      { from: 'O', to: 'C', role: 'aux', dashed: true },
    ],
    angles: [{ a: 'B', vertex: 'Mab', c: 'O', role: 'conclusion', rightAngle: true }],
  },

  'Theory.DSEReasons.BasicTheorems::opp_sides_equal': {
    caption: 'R38. Opposite sides equal (AB = CD and BC = DA) ⟹ ABCD is a parallelogram.',
    points: {
      A: pt(0, 0, [-14, 12], 'base'),
      B: pt(3.6, 0, [14, 12], 'base'),
      C: pt(4.6, 2.4, [14, -10], 'base'),
      D: pt(1.0, 2.4, [-14, -10], 'base'),
    },
    polygons: [{ vertices: ['A', 'B', 'C', 'D'], role: 'conclusion', opacity: 0.12 }],
    segments: [
      { from: 'A', to: 'B', role: 'given', ticks: 1, parallelMarks: 1 },
      { from: 'C', to: 'D', role: 'given', ticks: 1, parallelMarks: 1 },
      { from: 'B', to: 'C', role: 'given', ticks: 2, parallelMarks: 2 },
      { from: 'D', to: 'A', role: 'given', ticks: 2, parallelMarks: 2 },
    ],
  },

  'Theory.DSEReasons.BasicTheorems::isConvexQuad_rot': {
    caption: 'Cyclic rotation of vertices preserves convexity: IsConvexQuad A B C D → IsConvexQuad B C D A.',
    points: {
      A: pt(0.2, 0.2, [-14, 12], 'given'),
      B: pt(4.2, 0, [14, 12], 'conclusion'),
      C: pt(4.8, 2.6, [14, -10], 'given'),
      D: pt(1.0, 3.0, [-14, -10], 'given'),
    },
    polygons: [{ vertices: ['A', 'B', 'C', 'D'], role: 'conclusion', opacity: 0.12 }],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion' },
      { from: 'B', to: 'C', role: 'conclusion' },
      { from: 'C', to: 'D', role: 'conclusion' },
      { from: 'D', to: 'A', role: 'conclusion' },
    ],
  },

  'Theory.DSEReasons.BasicTheorems::convexQuad_opp_cross_neg': {
    caption: 'In convex quad ABCD, cross2(A−B, C−B) and cross2(A−D, C−D) have opposite signs (B, D across AC).',
    points: {
      A: pt(0.2, 0.2, [-14, 12], 'given'),
      B: pt(4.2, 0.2, [14, 12], 'conclusion'),
      C: pt(4.7, 2.7, [14, -10], 'given'),
      D: pt(0.9, 2.9, [-14, -10], 'conclusion'),
    },
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'D', role: 'base' },
      { from: 'D', to: 'A', role: 'base' },
      { from: 'A', to: 'C', role: 'given' },
    ],
  },

  'Theory.DSEReasons.BasicTheorems::opp_angs_equal': {
    caption: 'R39. Opposite angles equal (∠B = ∠D and ∠C = ∠A) in convex quad ⟹ parallelogram.',
    points: {
      A: pt(0, 0, [-14, 12], 'base'),
      B: pt(3.6, 0, [14, 12], 'base'),
      C: pt(4.6, 2.4, [14, -10], 'base'),
      D: pt(1.0, 2.4, [-14, -10], 'base'),
    },
    polygons: [{ vertices: ['A', 'B', 'C', 'D'], role: 'conclusion', opacity: 0.12 }],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', parallelMarks: 1 },
      { from: 'C', to: 'D', role: 'conclusion', parallelMarks: 1 },
      { from: 'B', to: 'C', role: 'conclusion', parallelMarks: 2 },
      { from: 'D', to: 'A', role: 'conclusion', parallelMarks: 2 },
    ],
    angles: [
      { a: 'B', vertex: 'A', c: 'D', role: 'given', arcs: 1 },
      { a: 'D', vertex: 'C', c: 'B', role: 'given', arcs: 1 },
      { a: 'C', vertex: 'B', c: 'A', role: 'given', arcs: 2 },
      { a: 'A', vertex: 'D', c: 'C', role: 'given', arcs: 2 },
    ],
  },

  'Theory.DSEReasons.BasicTheorems::diags_bisect_each_other': {
    caption: 'R40. Diagonals AC and BD bisecting each other at E ⟹ ABCD is a parallelogram.',
    points: {
      A: pt(0, 0, [-14, 12], 'base'),
      B: pt(3.6, 0, [14, 12], 'base'),
      C: pt(4.6, 2.4, [14, -10], 'base'),
      D: pt(1.0, 2.4, [-14, -10], 'base'),
      E: pt(2.3, 1.2, [0, -16], 'given'),
    },
    polygons: [{ vertices: ['A', 'B', 'C', 'D'], role: 'conclusion', opacity: 0.12 }],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion' },
      { from: 'B', to: 'C', role: 'conclusion' },
      { from: 'C', to: 'D', role: 'conclusion' },
      { from: 'D', to: 'A', role: 'conclusion' },
      { from: 'A', to: 'E', role: 'given', ticks: 1 },
      { from: 'E', to: 'C', role: 'given', ticks: 1 },
      { from: 'B', to: 'E', role: 'given', ticks: 2 },
      { from: 'E', to: 'D', role: 'given', ticks: 2 },
    ],
  },

  'Theory.DSEReasons.BasicTheorems::opp_sides_equal_and_prll': {
    caption: 'R41. One pair of opposite sides equal and parallel (AB = CD, AB ∥ CD) ⟹ parallelogram.',
    points: {
      A: pt(0, 0, [-14, 12], 'base'),
      B: pt(3.6, 0, [14, 12], 'base'),
      C: pt(4.6, 2.4, [14, -10], 'base'),
      D: pt(1.0, 2.4, [-14, -10], 'base'),
    },
    polygons: [{ vertices: ['A', 'B', 'C', 'D'], role: 'conclusion', opacity: 0.12 }],
    segments: [
      { from: 'A', to: 'B', role: 'given', ticks: 1, parallelMarks: 1 },
      { from: 'C', to: 'D', role: 'given', ticks: 1, parallelMarks: 1 },
      { from: 'B', to: 'C', role: 'conclusion' },
      { from: 'D', to: 'A', role: 'conclusion' },
    ],
  },

  // ==================== DSEReasons.CircleTheorems (16) ====================
  'Theory.DSEReasons.CircleTheorems::perp_from_center_to_chord_bisects_chord': {
    caption: 'C01. Perpendicular OM from center O to chord AB bisects AB (AM = MB).',
    points: {
      O: pt(0, 0, [0, -14], 'given'),
      A: pt(-1.6, -1.2, [-14, 10], 'given'),
      B: pt(1.6, -1.2, [14, 10], 'given'),
      M: pt(0, -1.2, [0, 16], 'conclusion'),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    segments: [
      { from: 'A', to: 'M', role: 'conclusion', ticks: 1 },
      { from: 'M', to: 'B', role: 'conclusion', ticks: 1 },
      { from: 'O', to: 'M', role: 'given' },
    ],
    angles: [{ a: 'B', vertex: 'M', c: 'O', role: 'given', rightAngle: true }],
  },

  'Theory.DSEReasons.CircleTheorems::line_joining_center_to_midpt_of_chord_perp_chord': {
    caption: 'C02. Segment joining center O to midpoint M of chord AB is perpendicular to AB.',
    points: {
      O: pt(0, 0, [0, -14], 'given'),
      A: pt(-1.6, -1.2, [-14, 10], 'given'),
      B: pt(1.6, -1.2, [14, 10], 'given'),
      M: pt(0, -1.2, [0, 16], 'given'),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    segments: [
      { from: 'A', to: 'M', role: 'given', ticks: 1 },
      { from: 'M', to: 'B', role: 'given', ticks: 1 },
      { from: 'O', to: 'M', role: 'conclusion' },
    ],
    angles: [{ a: 'B', vertex: 'M', c: 'O', role: 'conclusion', rightAngle: true }],
  },

  'Theory.DSEReasons.CircleTheorems::perp_bisector_of_chord_passes_through_center': {
    caption: 'C03. Perpendicular bisector of chord AB passes through the circle center O.',
    points: {
      O: pt(0, 0, [14, -4], 'conclusion'),
      A: pt(-1.6, -1.2, [-14, 10], 'given'),
      B: pt(1.6, -1.2, [14, 10], 'given'),
      M: pt(0, -1.2, [14, 12], 'given'),
      T: pt(0, 2.2, [0, 0], 'aux', { hidden: true }),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    lines: [{ p1: 'M', p2: 'T', role: 'conclusion' }],
    segments: [
      { from: 'A', to: 'M', role: 'given', ticks: 1 },
      { from: 'M', to: 'B', role: 'given', ticks: 1 },
    ],
    angles: [{ a: 'B', vertex: 'M', c: 'O', role: 'given', rightAngle: true }],
  },

  'Theory.DSEReasons.CircleTheorems::ang_at_center_twice_ang_at_circum': {
    caption: 'C06. Angle at center ∠AOB = 2 · ∠APB for P on the major arc.',
    points: {
      O: pt(0, 0, [14, -2], 'given'),
      A: pt(...onCirc(2.1, 215), [-14, 10], 'given'),
      B: pt(...onCirc(2.1, 325), [14, 10], 'given'),
      P: pt(...onCirc(2.1, 105), [0, -14], 'given'),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    segments: [
      { from: 'O', to: 'A', role: 'conclusion' },
      { from: 'O', to: 'B', role: 'conclusion' },
      { from: 'P', to: 'A', role: 'given' },
      { from: 'P', to: 'B', role: 'given' },
    ],
    angles: [
      { a: 'A', vertex: 'O', c: 'B', role: 'conclusion', arcs: 2, label: '2θ' },
      { a: 'A', vertex: 'P', c: 'B', role: 'given', arcs: 1, label: 'θ' },
    ],
  },

  'Theory.DSEReasons.CircleTheorems::ang_at_center_twice_ang_at_circum_reflex': {
    caption: 'C06b. Reflex angle at center reflex∠AOB = 2 · ∠APB for P on the minor arc.',
    points: {
      O: pt(0, 0, [0, -16], 'given'),
      A: pt(...onCirc(2.1, 200), [-14, 8], 'given'),
      B: pt(...onCirc(2.1, 340), [14, 8], 'given'),
      P: pt(...onCirc(2.1, 270), [0, 16], 'given'),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    segments: [
      { from: 'O', to: 'A', role: 'conclusion' },
      { from: 'O', to: 'B', role: 'conclusion' },
      { from: 'P', to: 'A', role: 'given' },
      { from: 'P', to: 'B', role: 'given' },
    ],
    angles: [
      { a: 'A', vertex: 'P', c: 'B', role: 'given', arcs: 1, label: 'θ' },
    ],
    labels: [{ x: 0, y: 1.0, text: 'reflex∠AOB = 2θ', role: 'conclusion' }],
  },

  'Theory.DSEReasons.CircleTheorems::ang_in_semi_circle': {
    caption: 'C07. Angle in a semicircle: diameter AB subtends ∠ACB = 90°.',
    points: {
      O: pt(0, 0, [0, 15], 'given'),
      A: pt(-2.1, 0, [-14, 4], 'given'),
      B: pt(2.1, 0, [14, 4], 'given'),
      C: pt(...onCirc(2.1, 118), [-6, -14], 'given'),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    segments: [
      { from: 'A', to: 'B', role: 'given' },
      { from: 'A', to: 'C', role: 'conclusion' },
      { from: 'C', to: 'B', role: 'conclusion' },
    ],
    angles: [{ a: 'A', vertex: 'C', c: 'B', role: 'conclusion', rightAngle: true }],
  },

  'Theory.DSEReasons.CircleTheorems::converse_of_ang_in_semi_circle': {
    caption: 'C08. Converse of angle in a semicircle: ∠ACB = 90° on Ω ⟹ AB is a diameter.',
    points: {
      O: pt(0, 0, [0, 15], 'conclusion'),
      A: pt(-2.1, 0, [-14, 4], 'given'),
      B: pt(2.1, 0, [14, 4], 'given'),
      C: pt(...onCirc(2.1, 62), [8, -14], 'given'),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    segments: [
      { from: 'A', to: 'O', role: 'conclusion', ticks: 1 },
      { from: 'O', to: 'B', role: 'conclusion', ticks: 1 },
      { from: 'A', to: 'C', role: 'given' },
      { from: 'C', to: 'B', role: 'given' },
    ],
    angles: [{ a: 'A', vertex: 'C', c: 'B', role: 'given', rightAngle: true }],
  },

  'Theory.DSEReasons.CircleTheorems::ang_in_the_same_segment': {
    caption: 'C09. Angles in the same segment: C, D on same side of chord AB ⟹ ∠ACB = ∠ADB.',
    points: {
      O: pt(0, 0, [0, 0], 'aux', { hidden: true }),
      A: pt(...onCirc(2.1, 210), [-14, 10], 'given'),
      B: pt(...onCirc(2.1, 330), [14, 10], 'given'),
      C: pt(...onCirc(2.1, 125), [-12, -12], 'given'),
      D: pt(...onCirc(2.1, 58), [12, -12], 'given'),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    segments: [
      { from: 'A', to: 'B', role: 'given' },
      { from: 'A', to: 'C', role: 'conclusion' },
      { from: 'C', to: 'B', role: 'conclusion' },
      { from: 'A', to: 'D', role: 'conclusion' },
      { from: 'D', to: 'B', role: 'conclusion' },
    ],
    angles: [
      { a: 'A', vertex: 'C', c: 'B', role: 'conclusion', arcs: 1 },
      { a: 'A', vertex: 'D', c: 'B', role: 'conclusion', arcs: 1 },
    ],
  },

  'Theory.DSEReasons.CircleTheorems::tangent_perp_radius': {
    caption: 'C21. Tangent line l at T ∈ Ω is perpendicular to radius OT.',
    points: {
      O: pt(0, 0, [0, 15], 'given'),
      T: pt(0, 1.9, [-12, -14], 'given'),
      L1: pt(-2.8, 1.9, [0, 0], 'aux', { hidden: true }),
      L2: pt(2.8, 1.9, [0, 0], 'aux', { hidden: true }),
    },
    circles: [{ center: 'O', through: 'T', role: 'given' }],
    lines: [{ p1: 'L1', p2: 'L2', role: 'given', label: 'l' }],
    segments: [{ from: 'O', to: 'T', role: 'conclusion' }],
    angles: [{ a: 'L2', vertex: 'T', c: 'O', role: 'conclusion', rightAngle: true }],
  },

  'Theory.DSEReasons.CircleTheorems::converse_of_tangent_perp_radius': {
    caption: 'C22. Converse: line l through T ∈ Ω with l ⟂ OT is tangent to Ω at T.',
    points: {
      O: pt(0, 0, [0, 15], 'given'),
      T: pt(0, 1.9, [-12, -14], 'given'),
      L1: pt(-2.8, 1.9, [0, 0], 'aux', { hidden: true }),
      L2: pt(2.8, 1.9, [0, 0], 'aux', { hidden: true }),
    },
    circles: [{ center: 'O', through: 'T', role: 'given' }],
    lines: [{ p1: 'L1', p2: 'L2', role: 'conclusion', label: 'l' }],
    segments: [{ from: 'O', to: 'T', role: 'given' }],
    angles: [{ a: 'L2', vertex: 'T', c: 'O', role: 'given', rightAngle: true }],
  },

  'Theory.DSEReasons.CircleTheorems::tangent_prop': {
    caption: 'C23. Two tangents from T to Ω: TP = TQ, ∠TOP = ∠TOQ, and ∠OTP = ∠OTQ.',
    points: {
      O: pt(...TP_O, [-14, 0], 'given'),
      T: pt(...TP_T, [14, 0], 'given'),
      P: pt(...TP_P, [4, -14], 'given'),
      Q: pt(...TP_Q, [4, 16], 'given'),
    },
    circles: [{ center: 'O', through: 'P', role: 'given' }],
    segments: [
      { from: 'T', to: 'P', role: 'conclusion', ticks: 1 },
      { from: 'T', to: 'Q', role: 'conclusion', ticks: 1 },
      { from: 'O', to: 'P', role: 'aux', dashed: true },
      { from: 'O', to: 'Q', role: 'aux', dashed: true },
      { from: 'O', to: 'T', role: 'conclusion', dashed: true },
    ],
    angles: [
      { a: 'P', vertex: 'T', c: 'O', role: 'conclusion', arcs: 1 },
      { a: 'O', vertex: 'T', c: 'Q', role: 'conclusion', arcs: 1 },
      { a: 'T', vertex: 'O', c: 'P', role: 'conclusion', arcs: 2 },
      { a: 'Q', vertex: 'O', c: 'T', role: 'conclusion', arcs: 2 },
    ],
  },

  'Theory.DSEReasons.CircleTheorems::ang_in_alt_segment': {
    caption: 'C24. Alternate segment theorem: tangent l at A, chord AB ⟹ ∠BAP = ∠BCA.',
    points: {
      O: pt(0, 0, [0, 0], 'aux', { hidden: true }),
      A: pt(0, -1.9, [0, 16], 'given'),
      B: pt(...onCirc(1.9, 25), [14, -6], 'given'),
      C: pt(...onCirc(1.9, 130), [-12, -12], 'given'),
      P: pt(2.6, -1.9, [10, 14], 'given'),
      L1: pt(-2.4, -1.9, [0, 0], 'aux', { hidden: true }),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    lines: [{ p1: 'L1', p2: 'P', role: 'given' }],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
    ],
    angles: [
      { a: 'P', vertex: 'A', c: 'B', role: 'conclusion', arcs: 1 },
      { a: 'A', vertex: 'C', c: 'B', role: 'conclusion', arcs: 1 },
    ],
  },

  'Theory.DSEReasons.CircleTheorems::converse_of_ang_in_alt_segment': {
    caption: 'C25. Converse: if ∠BAP = ∠BCA (P, C opposite sides of AB), then AP is tangent to Ω at A.',
    points: {
      O: pt(0, 0, [0, 0], 'aux', { hidden: true }),
      A: pt(0, -1.9, [0, 16], 'given'),
      B: pt(...onCirc(1.9, 25), [14, -6], 'given'),
      C: pt(...onCirc(1.9, 130), [-12, -12], 'given'),
      P: pt(2.6, -1.9, [10, 14], 'given'),
      L1: pt(-2.4, -1.9, [0, 0], 'aux', { hidden: true }),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    lines: [{ p1: 'L1', p2: 'P', role: 'conclusion', label: 'l' }],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
    ],
    angles: [
      { a: 'P', vertex: 'A', c: 'B', role: 'given', arcs: 1 },
      { a: 'A', vertex: 'C', c: 'B', role: 'given', arcs: 1 },
    ],
  },

  'Theory.DSEReasons.CircleTheorems::prop_of_two_touching_circles': {
    caption: 'C26. Centers O₁, O₂ and tangency point A of two touching circles are collinear.',
    points: {
      O1: pt(-1.7, 0, [0, 16], 'given', { label: 'O₁' }),
      O2: pt(1.2, 0, [0, 16], 'given', { label: 'O₂' }),
      A: pt(0, 0, [0, -15], 'given'),
    },
    circles: [
      { center: 'O1', through: 'A', role: 'given' },
      { center: 'O2', through: 'A', role: 'given' },
    ],
    lines: [{ p1: 'O1', p2: 'O2', role: 'conclusion' }],
  },

  'Theory.DSEReasons.CircleTheorems::prop_of_two_touching_circles_ext': {
    caption: 'C26 (external). Externally tangent circles satisfy Sbtw O₁ A O₂.',
    points: {
      O1: pt(-1.7, 0, [0, 16], 'given', { label: 'O₁' }),
      O2: pt(1.2, 0, [0, 16], 'given', { label: 'O₂' }),
      A: pt(0, 0, [0, -15], 'conclusion'),
    },
    circles: [
      { center: 'O1', through: 'A', role: 'given' },
      { center: 'O2', through: 'A', role: 'given' },
    ],
    segments: [{ from: 'O1', to: 'O2', role: 'conclusion' }],
    betweenBrackets: [{ from: 'O1', mid: 'A', to: 'O2', role: 'conclusion', offset: -22 }],
  },

  'Theory.DSEReasons.CircleTheorems::prop_of_two_touching_circles_int': {
    caption: 'C26 (internal). Internally tangent circles: smaller center lies strictly between larger center and A.',
    points: {
      O1: pt(0, 0, [-14, 14], 'given', { label: 'O₁' }),
      O2: pt(0.9, 0, [0, 16], 'conclusion', { label: 'O₂' }),
      A: pt(2.1, 0, [14, 0], 'given'),
    },
    circles: [
      { center: 'O1', through: 'A', role: 'given' },
      { center: 'O2', through: 'A', role: 'given' },
    ],
    segments: [{ from: 'O1', to: 'A', role: 'conclusion' }],
    betweenBrackets: [{ from: 'O1', mid: 'O2', to: 'A', role: 'conclusion', offset: 20 }],
  },

  // ==================== Olympiad.Circles (41) ====================
  'Theory.Olympiad.Circles::power': {
    caption: 'power P Ω = OP² − R² (positive outside, 0 on Ω, negative inside).',
    points: {
      O: pt(0, 0, [0, 15], 'given'),
      P: pt(3.2, 0.8, [12, -8], 'conclusion'),
      R: pt(1.8, 0, [0, 0], 'aux', { hidden: true }),
    },
    circles: [{ center: 'O', radius: 1.8, role: 'given' }],
    segments: [{ from: 'O', to: 'P', role: 'conclusion', label: 'OP² − R²' }],
  },

  'Theory.Olympiad.Circles::power_eq_zero_iff': {
    caption: 'power P Ω = 0 ↔ P ∈ Ω.',
    points: {
      O: pt(0, 0, [0, 15], 'given'),
      P: pt(...onCirc(1.8, 42), [14, -8], 'conclusion'),
    },
    circles: [{ center: 'O', through: 'P', role: 'given' }],
    segments: [{ from: 'O', to: 'P', role: 'conclusion', label: 'OP = R' }],
  },

  'Theory.Olympiad.Circles::power_pos_iff': {
    caption: 'power P Ω > 0 ↔ P lies strictly outside Ω (R < dist O P).',
    points: {
      O: pt(0, 0, [0, 15], 'given'),
      P: pt(3.1, 0.9, [12, -8], 'conclusion'),
    },
    circles: [{ center: 'O', radius: 1.7, role: 'given' }],
    segments: [{ from: 'O', to: 'P', role: 'conclusion', label: 'OP > R' }],
  },

  'Theory.Olympiad.Circles::power_neg_iff': {
    caption: 'power P Ω < 0 ↔ P lies strictly inside Ω (dist O P < R).',
    points: {
      O: pt(0, 0, [-14, 10], 'given'),
      P: pt(0.95, 0.55, [12, -8], 'conclusion'),
    },
    circles: [{ center: 'O', radius: 1.9, role: 'given' }],
    segments: [{ from: 'O', to: 'P', role: 'conclusion', label: 'OP < R' }],
  },

  'Theory.Olympiad.Circles::power_of_point': {
    caption: 'Unified Power of a Point: ⟨A − P, B − P⟩ = power P Ω for any secant, chord, or tangent.',
    points: {
      O: pt(...POP_O, [0, 14], 'aux'),
      P: pt(...POP_Pext, [-14, 6], 'given'),
      A: pt(...POP_A, [-8, -14], 'given'),
      B: pt(...POP_B, [14, -6], 'given'),
    },
    circles: [{ center: 'O', radius: POP_r, role: 'given' }],
    segments: [{ from: 'P', to: 'B', role: 'conclusion' }],
    labels: [{ x: 0, y: -2.2, text: '⟨A−P, B−P⟩ = power P Ω', role: 'conclusion' }],
  },

  'Theory.Olympiad.Circles::dist_mul_dist_eq_abs_power': {
    caption: 'Unsigned Power of a Point: PA · PB = |power P Ω|.',
    points: {
      O: pt(...POP_O, [0, 14], 'aux'),
      P: pt(...POP_Pext, [-14, 6], 'given'),
      A: pt(...POP_A, [-8, -14], 'given'),
      B: pt(...POP_B, [14, -6], 'given'),
    },
    circles: [{ center: 'O', radius: POP_r, role: 'given' }],
    segments: [
      { from: 'P', to: 'A', role: 'conclusion' },
      { from: 'A', to: 'B', role: 'given' },
    ],
    labels: [{ x: 0, y: -2.2, text: 'PA · PB = |power P Ω|', role: 'conclusion' }],
  },

  'Theory.Olympiad.Circles::power_of_point_inner_eq': {
    caption: 'Two-line Power of a Point (signed): ⟨A − P, B − P⟩ = ⟨C − P, D − P⟩.',
    points: {
      O: pt(...POP_O, [0, 0], 'aux', { hidden: true }),
      P: pt(...POP_Pext, [-14, 4], 'given'),
      A: pt(...POP_A, [-8, -14], 'given'),
      B: pt(...POP_B, [14, -6], 'given'),
      C: pt(...POP_C, [-10, 14], 'given'),
      D: pt(...POP_D, [14, 10], 'given'),
    },
    circles: [{ center: 'O', radius: POP_r, role: 'given' }],
    segments: [
      { from: 'P', to: 'B', role: 'conclusion' },
      { from: 'P', to: 'D', role: 'conclusion' },
    ],
  },

  'Theory.Olympiad.Circles::power_of_point_eq': {
    caption: 'Two-line Power of a Point (unsigned): PA · PB = PC · PD (covers chord, secant, tangent).',
    points: {
      O: pt(...POP_O, [0, 0], 'aux', { hidden: true }),
      P: pt(...POP_Pext, [-14, 4], 'given'),
      A: pt(...POP_A, [-8, -14], 'given'),
      B: pt(...POP_B, [14, -6], 'given'),
      C: pt(...POP_C, [-10, 14], 'given'),
      D: pt(...POP_D, [14, 10], 'given'),
    },
    circles: [{ center: 'O', radius: POP_r, role: 'given' }],
    segments: [
      { from: 'P', to: 'B', role: 'conclusion' },
      { from: 'P', to: 'D', role: 'conclusion' },
    ],
    labels: [{ x: -0.2, y: -2.25, text: 'PA · PB = PC · PD', role: 'conclusion' }],
  },

  'Theory.Olympiad.Circles::power_of_point_tangent': {
    caption: 'Tangent case of Power of a Point: PT² = power P Ω.',
    points: {
      O: pt(...POP_O, [0, 14], 'given'),
      P: pt(...POP_Pext, [-14, 6], 'given'),
      T: pt(...POP_T, [-4, -15], 'conclusion'),
    },
    circles: [{ center: 'O', radius: POP_r, role: 'given' }],
    segments: [
      { from: 'P', to: 'T', role: 'conclusion', label: 'PT² = power' },
      { from: 'O', to: 'T', role: 'aux', dashed: true },
    ],
    angles: [{ a: 'P', vertex: 'T', c: 'O', role: 'aux', rightAngle: true }],
  },

  'Theory.Olympiad.Circles::power_of_point_chord': {
    caption: 'Intersecting chord case (Sbtw A P B): PA · PB = −power P Ω.',
    points: {
      O: pt(...POP_O, [12, 12], 'aux'),
      P: pt(...POP_Pint, [0, -15], 'given'),
      A: pt(...CH_A, [-14, 8], 'given'),
      B: pt(...CH_B, [14, -8], 'given'),
      C: pt(...CH_C, [-12, -12], 'aux'),
      D: pt(...CH_D, [12, 12], 'aux'),
    },
    circles: [{ center: 'O', radius: POP_r, role: 'given' }],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion' },
      { from: 'C', to: 'D', role: 'aux', dashed: true },
    ],
  },

  'Theory.Olympiad.Circles::power_of_point_secant': {
    caption: 'External secant case (Sbtw P A B): PA · PB = power P Ω.',
    points: {
      O: pt(...POP_O, [0, 14], 'aux'),
      P: pt(...POP_Pext, [-14, 6], 'given'),
      A: pt(...POP_A, [-8, -14], 'given'),
      B: pt(...POP_B, [14, -6], 'given'),
    },
    circles: [{ center: 'O', radius: POP_r, role: 'given' }],
    segments: [{ from: 'P', to: 'B', role: 'conclusion' }],
  },

  'Theory.Olympiad.Circles::concyclic_of_power_of_point': {
    caption: 'Converse of Power of a Point: ⟨A−P, B−P⟩ = ⟨C−P, D−P⟩ ⟹ A, B, C, D are concyclic.',
    points: {
      O: pt(...POP_O, [0, 0], 'aux', { hidden: true }),
      P: pt(...POP_Pext, [-14, 4], 'given'),
      A: pt(...POP_A, [-8, -14], 'given'),
      B: pt(...POP_B, [14, -6], 'given'),
      C: pt(...POP_C, [-10, 14], 'given'),
      D: pt(...POP_D, [14, 10], 'given'),
    },
    circles: [{ center: 'O', radius: POP_r, role: 'conclusion' }],
    segments: [
      { from: 'P', to: 'B', role: 'given' },
      { from: 'P', to: 'D', role: 'given' },
    ],
  },

  'Theory.Olympiad.Circles::IsRadicalAxis': {
    caption: 'IsRadicalAxis L Ω₁ Ω₂: locus of points P with power P Ω₁ = power P Ω₂.',
    points: {
      O1: pt(...I2_O1, [-12, 14], 'given', { label: 'O₁' }),
      O2: pt(...I2_O2, [12, 14], 'given', { label: 'O₂' }),
      L1: pt(...I2_ra.L1, [0, 0], 'aux', { hidden: true }),
      L2: pt(...I2_ra.L2, [0, 0], 'aux', { hidden: true }),
      P: pt(I2_ra.M[0], 2.1, [14, 0], 'conclusion'),
    },
    circles: [
      { center: 'O1', radius: I2_r1, role: 'given' },
      { center: 'O2', radius: I2_r2, role: 'given' },
    ],
    lines: [{ p1: 'L1', p2: 'L2', role: 'conclusion', label: 'L' }],
  },

  'Theory.Olympiad.Circles::radicalAxis': {
    caption: 'radicalAxis Ω₁ Ω₂: explicit line constructor for the radical axis of Ω₁ and Ω₂.',
    points: {
      O1: pt(...I2_O1, [-12, 14], 'given', { label: 'O₁' }),
      O2: pt(...I2_O2, [12, 14], 'given', { label: 'O₂' }),
      M: pt(...I2_ra.M, [14, 12], 'aux'),
      L1: pt(...I2_ra.L1, [0, 0], 'aux', { hidden: true }),
      L2: pt(...I2_ra.L2, [0, 0], 'aux', { hidden: true }),
    },
    circles: [
      { center: 'O1', radius: I2_r1, role: 'given' },
      { center: 'O2', radius: I2_r2, role: 'given' },
    ],
    lines: [{ p1: 'L1', p2: 'L2', role: 'conclusion', label: 'radAxis' }],
    segments: [{ from: 'O1', to: 'O2', role: 'aux', dashed: true }],
  },

  'Theory.Olympiad.Circles::isRadicalAxis_radicalAxis': {
    caption: 'If O₁ ≠ O₂, then radicalAxis Ω₁ Ω₂ satisfies IsRadicalAxis.',
    points: {
      O1: pt(...I2_O1, [-12, 14], 'given', { label: 'O₁' }),
      O2: pt(...I2_O2, [12, 14], 'given', { label: 'O₂' }),
      L1: pt(...I2_ra.L1, [0, 0], 'aux', { hidden: true }),
      L2: pt(...I2_ra.L2, [0, 0], 'aux', { hidden: true }),
    },
    circles: [
      { center: 'O1', radius: I2_r1, role: 'given' },
      { center: 'O2', radius: I2_r2, role: 'given' },
    ],
    lines: [{ p1: 'L1', p2: 'L2', role: 'conclusion', label: 'L' }],
  },

  'Theory.Olympiad.Circles::IsRadicalAxis.unique': {
    caption: 'Uniqueness: two radical axes of Ω₁, Ω₂ must coincide (L₁ = L₂).',
    points: {
      O1: pt(...I2_O1, [-12, 14], 'given', { label: 'O₁' }),
      O2: pt(...I2_O2, [12, 14], 'given', { label: 'O₂' }),
      L1: pt(...I2_ra.L1, [0, 0], 'aux', { hidden: true }),
      L2: pt(...I2_ra.L2, [0, 0], 'aux', { hidden: true }),
    },
    circles: [
      { center: 'O1', radius: I2_r1, role: 'given' },
      { center: 'O2', radius: I2_r2, role: 'given' },
    ],
    lines: [{ p1: 'L1', p2: 'L2', role: 'conclusion', label: 'L₁ = L₂' }],
  },

  'Theory.Olympiad.Circles::IsRadicalAxis.eq_radicalAxis': {
    caption: 'Any radical axis L of Ω₁, Ω₂ equals radicalAxis Ω₁ Ω₂.',
    points: {
      O1: pt(...I2_O1, [-12, 14], 'given', { label: 'O₁' }),
      O2: pt(...I2_O2, [12, 14], 'given', { label: 'O₂' }),
      L1: pt(...I2_ra.L1, [0, 0], 'aux', { hidden: true }),
      L2: pt(...I2_ra.L2, [0, 0], 'aux', { hidden: true }),
    },
    circles: [
      { center: 'O1', radius: I2_r1, role: 'given' },
      { center: 'O2', radius: I2_r2, role: 'given' },
    ],
    lines: [{ p1: 'L1', p2: 'L2', role: 'conclusion' }],
  },

  'Theory.Olympiad.Circles::exists_unique_radicalAxis': {
    caption: 'Two non-concentric circles Ω₁, Ω₂ have a unique radical axis (∃! L).',
    points: {
      O1: pt(...I2_O1, [-12, 14], 'given', { label: 'O₁' }),
      O2: pt(...I2_O2, [12, 14], 'given', { label: 'O₂' }),
      L1: pt(...I2_ra.L1, [0, 0], 'aux', { hidden: true }),
      L2: pt(...I2_ra.L2, [0, 0], 'aux', { hidden: true }),
    },
    circles: [
      { center: 'O1', radius: I2_r1, role: 'given' },
      { center: 'O2', radius: I2_r2, role: 'given' },
    ],
    lines: [{ p1: 'L1', p2: 'L2', role: 'conclusion', label: '∃! L' }],
  },

  'Theory.Olympiad.Circles::IsRadicalAxis.symm': {
    caption: 'Symmetry: IsRadicalAxis L Ω₁ Ω₂ → IsRadicalAxis L Ω₂ Ω₁.',
    points: {
      O1: pt(...I2_O1, [-12, 14], 'given', { label: 'O₁' }),
      O2: pt(...I2_O2, [12, 14], 'given', { label: 'O₂' }),
      L1: pt(...I2_ra.L1, [0, 0], 'aux', { hidden: true }),
      L2: pt(...I2_ra.L2, [0, 0], 'aux', { hidden: true }),
    },
    circles: [
      { center: 'O1', radius: I2_r1, role: 'given' },
      { center: 'O2', radius: I2_r2, role: 'given' },
    ],
    lines: [{ p1: 'L1', p2: 'L2', role: 'conclusion' }],
  },

  'Theory.Olympiad.Circles::radicalAxis_comm': {
    caption: 'radicalAxis Ω₁ Ω₂ = radicalAxis Ω₂ Ω₁.',
    points: {
      O1: pt(...I2_O1, [-12, 14], 'given', { label: 'O₁' }),
      O2: pt(...I2_O2, [12, 14], 'given', { label: 'O₂' }),
      L1: pt(...I2_ra.L1, [0, 0], 'aux', { hidden: true }),
      L2: pt(...I2_ra.L2, [0, 0], 'aux', { hidden: true }),
    },
    circles: [
      { center: 'O1', radius: I2_r1, role: 'given' },
      { center: 'O2', radius: I2_r2, role: 'given' },
    ],
    lines: [{ p1: 'L1', p2: 'L2', role: 'conclusion' }],
  },

  'Theory.Olympiad.Circles::IsRadicalAxis.mem_of_mem_inter': {
    caption: 'Any intersection point A ∈ Ω₁ ∩ Ω₂ lies on the radical axis L.',
    points: {
      O1: pt(...I2_O1, [-12, 14], 'given', { label: 'O₁' }),
      O2: pt(...I2_O2, [12, 14], 'given', { label: 'O₂' }),
      A: pt(...I2_A, [14, -10], 'conclusion'),
      L1: pt(...I2_ra.L1, [0, 0], 'aux', { hidden: true }),
      L2: pt(...I2_ra.L2, [0, 0], 'aux', { hidden: true }),
    },
    circles: [
      { center: 'O1', radius: I2_r1, role: 'given' },
      { center: 'O2', radius: I2_r2, role: 'given' },
    ],
    lines: [{ p1: 'L1', p2: 'L2', role: 'conclusion', label: 'L' }],
  },

  'Theory.Olympiad.Circles::IsRadicalAxis.eq_line_of_inter': {
    caption: 'For two intersecting circles meeting at A ≠ B, their radical axis is the line AB.',
    points: {
      O1: pt(...I2_O1, [-12, 14], 'given', { label: 'O₁' }),
      O2: pt(...I2_O2, [12, 14], 'given', { label: 'O₂' }),
      A: pt(...I2_A, [14, -10], 'given'),
      B: pt(...I2_B, [14, 12], 'given'),
    },
    circles: [
      { center: 'O1', radius: I2_r1, role: 'given' },
      { center: 'O2', radius: I2_r2, role: 'given' },
    ],
    lines: [{ p1: 'A', p2: 'B', role: 'conclusion', label: 'L = A—B' }],
  },

  'Theory.Olympiad.Circles::IsRadicalAxis.perp_centers': {
    caption: 'The radical axis L of Ω₁, Ω₂ is perpendicular to the line of centers O₁O₂.',
    points: {
      O1: pt(...I2_O1, [-12, 14], 'given', { label: 'O₁' }),
      O2: pt(...I2_O2, [12, 14], 'given', { label: 'O₂' }),
      M: pt(...I2_ra.M, [-14, 14], 'aux', { label: '' }),
      L1: pt(...I2_ra.L1, [0, 0], 'aux', { hidden: true }),
      L2: pt(...I2_ra.L2, [0, 0], 'aux', { hidden: true }),
    },
    circles: [
      { center: 'O1', radius: I2_r1, role: 'given' },
      { center: 'O2', radius: I2_r2, role: 'given' },
    ],
    lines: [
      { p1: 'L1', p2: 'L2', role: 'conclusion' },
      { p1: 'O1', p2: 'O2', role: 'given' },
    ],
    angles: [{ a: 'O2', vertex: 'M', c: 'L2', role: 'conclusion', rightAngle: true }],
  },

  'Theory.Olympiad.Circles::IsRadicalAxis.dist_tangent_eq': {
    caption: 'Tangents from any point P on the radical axis to Ω₁ and Ω₂ have equal length (PT₁ = PT₂).',
    points: {
      O1: pt(...I2_O1, [-12, 14], 'given', { label: 'O₁' }),
      O2: pt(...I2_O2, [12, 14], 'given', { label: 'O₂' }),
      P: pt(...I2_P, [14, -8], 'given'),
      T1: pt(...I2_T1, [-14, -10], 'conclusion', { label: 'T₁' }),
      T2: pt(...I2_T2, [14, -10], 'conclusion', { label: 'T₂' }),
      L1: pt(...I2_ra.L1, [0, 0], 'aux', { hidden: true }),
    },
    circles: [
      { center: 'O1', radius: I2_r1, role: 'given' },
      { center: 'O2', radius: I2_r2, role: 'given' },
    ],
    lines: [{ p1: 'L1', p2: 'P', role: 'aux', dashed: true }],
    segments: [
      { from: 'P', to: 'T1', role: 'conclusion', ticks: 1 },
      { from: 'P', to: 'T2', role: 'conclusion', ticks: 1 },
    ],
  },

  'Theory.Olympiad.Circles::radical_center_theorem': {
    caption: 'Radical Center Theorem: three pairwise radical axes concur at a unique radical center R.',
    points: {
      O1: pt(...RC_O1, [-14, 12], 'given', { label: 'O₁' }),
      O2: pt(...RC_O2, [14, 12], 'given', { label: 'O₂' }),
      O3: pt(...RC_O3, [0, -14], 'given', { label: 'O₃' }),
      R: pt(...RC_R, [14, -8], 'conclusion'),
      A1: pt(...ra12.L1, [0, 0], 'aux', { hidden: true }),
      A2: pt(...ra12.L2, [0, 0], 'aux', { hidden: true }),
      B1: pt(...ra23.L1, [0, 0], 'aux', { hidden: true }),
      B2: pt(...ra23.L2, [0, 0], 'aux', { hidden: true }),
      C1: pt(...ra31.L1, [0, 0], 'aux', { hidden: true }),
      C2: pt(...ra31.L2, [0, 0], 'aux', { hidden: true }),
    },
    circles: [
      { center: 'O1', radius: RC_r1, role: 'given' },
      { center: 'O2', radius: RC_r2, role: 'given' },
      { center: 'O3', radius: RC_r3, role: 'given' },
    ],
    lines: [
      { p1: 'A1', p2: 'A2', role: 'conclusion' },
      { p1: 'B1', p2: 'B2', role: 'conclusion' },
      { p1: 'C1', p2: 'C2', role: 'conclusion' },
    ],
  },

  'Theory.Olympiad.Circles::radical_axes_concurrent': {
    caption: 'For circles Ω₁, Ω₂, Ω₃ with non-collinear centers, radicalAxis Ωᵢ Ωⱼ concur at unique R.',
    points: {
      O1: pt(...RC_O1, [-14, 12], 'given', { label: 'O₁' }),
      O2: pt(...RC_O2, [14, 12], 'given', { label: 'O₂' }),
      O3: pt(...RC_O3, [0, -14], 'given', { label: 'O₃' }),
      R: pt(...RC_R, [14, -8], 'conclusion'),
      A1: pt(...ra12.L1, [0, 0], 'aux', { hidden: true }),
      A2: pt(...ra12.L2, [0, 0], 'aux', { hidden: true }),
      B1: pt(...ra23.L1, [0, 0], 'aux', { hidden: true }),
      B2: pt(...ra23.L2, [0, 0], 'aux', { hidden: true }),
      C1: pt(...ra31.L1, [0, 0], 'aux', { hidden: true }),
      C2: pt(...ra31.L2, [0, 0], 'aux', { hidden: true }),
    },
    circles: [
      { center: 'O1', radius: RC_r1, role: 'given' },
      { center: 'O2', radius: RC_r2, role: 'given' },
      { center: 'O3', radius: RC_r3, role: 'given' },
    ],
    lines: [
      { p1: 'A1', p2: 'A2', role: 'conclusion' },
      { p1: 'B1', p2: 'B2', role: 'conclusion' },
      { p1: 'C1', p2: 'C2', role: 'conclusion' },
    ],
  },

  'Theory.Olympiad.Circles::radical_axes_parallel_of_collinear': {
    caption: 'If three circles have collinear centers O₁, O₂, O₃, their three radical axes are mutually parallel.',
    points: {
      O1: pt(-2.2, 0, [0, 15], 'given', { label: 'O₁' }),
      O2: pt(0, 0, [0, 15], 'given', { label: 'O₂' }),
      O3: pt(2.2, 0, [0, 15], 'given', { label: 'O₃' }),
      L1a: pt(-1.0, -1.9, [0, 0], 'aux', { hidden: true }),
      L1b: pt(-1.0, 1.9, [0, 0], 'aux', { hidden: true }),
      L2a: pt(1.15, -1.9, [0, 0], 'aux', { hidden: true }),
      L2b: pt(1.15, 1.9, [0, 0], 'aux', { hidden: true }),
      L3a: pt(0.08, -1.9, [0, 0], 'aux', { hidden: true }),
      L3b: pt(0.08, 1.9, [0, 0], 'aux', { hidden: true }),
    },
    circles: [
      { center: 'O1', radius: 1.0, role: 'given' },
      { center: 'O2', radius: 0.85, role: 'given' },
      { center: 'O3', radius: 0.95, role: 'given' },
    ],
    lines: [
      { p1: 'O1', p2: 'O3', role: 'aux', dashed: true },
      { p1: 'L1a', p2: 'L1b', role: 'conclusion', parallelMarks: 1 },
      { p1: 'L2a', p2: 'L2b', role: 'conclusion', parallelMarks: 1 },
      { p1: 'L3a', p2: 'L3b', role: 'conclusion', parallelMarks: 1 },
    ],
  },

  'Theory.Olympiad.Circles::circumradius': {
    caption: 'circumradius A B C = dist (circumcenter A B C) A = R.',
    points: {
      A: pt(...E_A, [-14, 12], 'given'),
      B: pt(...E_B, [14, 12], 'given'),
      C: pt(...E_C, [0, -14], 'given'),
      O: pt(...E_O, [12, -8], 'given'),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'O', to: 'A', role: 'conclusion', label: 'R' },
    ],
  },

  'Theory.Olympiad.Circles::inradius': {
    caption: 'inradius A B C = 2 · △ABC / (a + b + c) = r.',
    points: {
      A: pt(...E_A, [-14, 12], 'given'),
      B: pt(...E_B, [14, 12], 'given'),
      C: pt(...E_C, [0, -14], 'given'),
      I: pt(...E_I, [12, -8], 'given'),
      T: pt(E_I[0], 0, [0, 15], 'aux', { label: '' }),
    },
    circles: [{ center: 'I', radius: Number(E_r.toFixed(3)), role: 'conclusion' }],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'I', to: 'T', role: 'conclusion', label: 'r' },
    ],
    angles: [{ a: 'B', vertex: 'T', c: 'I', role: 'conclusion', rightAngle: true }],
  },

  'Theory.Olympiad.Circles::circumradius_eq_of_isCircumcenter': {
    caption: 'If O is the circumcenter of △ABC, then dist O A = circumradius A B C.',
    points: {
      A: pt(...E_A, [-14, 12], 'given'),
      B: pt(...E_B, [14, 12], 'given'),
      C: pt(...E_C, [0, -14], 'given'),
      O: pt(...E_O, [12, -8], 'given'),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    segments: [
      { from: 'O', to: 'A', role: 'conclusion', label: 'R' },
      { from: 'O', to: 'B', role: 'aux', dashed: true },
      { from: 'O', to: 'C', role: 'aux', dashed: true },
    ],
  },

  'Theory.Olympiad.Circles::inradius_pos': {
    caption: 'For non-collinear A, B, C, inradius A B C > 0.',
    points: {
      A: pt(...E_A, [-14, 12], 'given'),
      B: pt(...E_B, [14, 12], 'given'),
      C: pt(...E_C, [0, -14], 'given'),
      I: pt(...E_I, [12, -8], 'conclusion'),
    },
    circles: [{ center: 'I', radius: Number(E_r.toFixed(3)), role: 'conclusion' }],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
    ],
    labels: [{ x: E_I[0], y: E_I[1] - 0.65, text: 'r > 0', role: 'conclusion' }],
  },

  'Theory.Olympiad.Circles::circumradius_area_eq': {
    caption: '4 · R · △ABC = a · b · c.',
    points: {
      A: pt(...E_A, [-14, 12], 'given'),
      B: pt(...E_B, [14, 12], 'given'),
      C: pt(...E_C, [0, -14], 'given'),
      O: pt(...E_O, [12, -8], 'given'),
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'conclusion', opacity: 0.14 }],
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    segments: [
      { from: 'A', to: 'B', role: 'base', label: 'c' },
      { from: 'B', to: 'C', role: 'base', label: 'a' },
      { from: 'C', to: 'A', role: 'base', label: 'b' },
      { from: 'O', to: 'A', role: 'conclusion', label: 'R' },
    ],
  },

  'Theory.Olympiad.Circles::inradius_eq_of_isTangent': {
    caption: 'Circle ω centered at incenter I and tangent to sideline BC has radius r = inradius A B C.',
    points: {
      A: pt(...E_A, [-14, 12], 'given'),
      B: pt(...E_B, [14, 12], 'given'),
      C: pt(...E_C, [0, -14], 'given'),
      I: pt(...E_I, [-12, -10], 'given'),
      T: pt(E_I[0], 0, [0, 15], 'conclusion', { label: '' }),
    },
    circles: [{ center: 'I', radius: Number(E_r.toFixed(3)), role: 'conclusion' }],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'given' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'I', to: 'T', role: 'conclusion', label: 'r' },
    ],
  },

  'Theory.Olympiad.Circles::euler_OI_sq': {
    caption: "Euler's Theorem: OI² = R(R − 2r) for circumcenter O and incenter I.",
    points: {
      A: pt(...E_A, [-14, 12], 'base'),
      B: pt(...E_B, [14, 12], 'base'),
      C: pt(...E_C, [0, -14], 'base'),
      O: pt(...E_O, [14, -8], 'given'),
      I: pt(...E_I, [-14, 6], 'given'),
    },
    circles: [
      { center: 'O', through: 'A', role: 'given' },
      { center: 'I', radius: Number(E_r.toFixed(3)), role: 'given' },
    ],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'O', to: 'I', role: 'conclusion', label: 'OI' },
    ],
  },

  "Theory.Olympiad.Circles::euler_OI_sq'": {
    caption: "Euler's Theorem (circumradius/inradius form): OI² = R(R − 2r).",
    points: {
      A: pt(...E_A, [-14, 12], 'base'),
      B: pt(...E_B, [14, 12], 'base'),
      C: pt(...E_C, [0, -14], 'base'),
      O: pt(...E_O, [14, -8], 'given'),
      I: pt(...E_I, [-14, 6], 'given'),
    },
    circles: [
      { center: 'O', through: 'A', role: 'given' },
      { center: 'I', radius: Number(E_r.toFixed(3)), role: 'given' },
    ],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'O', to: 'I', role: 'conclusion' },
      { from: 'O', to: 'C', role: 'aux', dashed: true, label: 'R' },
    ],
  },

  'Theory.Olympiad.Circles::euler_OI_sq_circles': {
    caption: "Euler's Theorem for circumcircle Ω and incircle ω: dist(Ω.center, ω.center)² = R(R − 2r).",
    points: {
      A: pt(...E_A, [-14, 12], 'given'),
      B: pt(...E_B, [14, 12], 'given'),
      C: pt(...E_C, [0, -14], 'given'),
      O: pt(...E_O, [14, -8], 'given'),
      I: pt(...E_I, [-14, 6], 'given'),
    },
    circles: [
      { center: 'O', through: 'A', role: 'given' },
      { center: 'I', radius: Number(E_r.toFixed(3)), role: 'given' },
    ],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'O', to: 'I', role: 'conclusion', label: 'OI' },
    ],
  },

  'Theory.Olympiad.Circles::euler_inequality': {
    caption: "Euler's Inequality: 2r ≤ R (since OI² = R(R − 2r) ≥ 0).",
    points: {
      A: pt(...E_A, [-14, 12], 'base'),
      B: pt(...E_B, [14, 12], 'base'),
      C: pt(...E_C, [0, -14], 'base'),
      O: pt(...E_O, [14, -8], 'given'),
      I: pt(...E_I, [-14, 6], 'given'),
    },
    circles: [
      { center: 'O', through: 'A', role: 'conclusion' },
      { center: 'I', radius: Number(E_r.toFixed(3)), role: 'given' },
    ],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
    ],
    labels: [{ x: E_O[0], y: -1.4, text: '2r ≤ R', role: 'conclusion' }],
  },

  'Theory.Olympiad.Circles::miquel_point_circles': {
    caption: "Miquel's Theorem: circles ωA(AEF), ωB(BFD), ωC(CDE) concur at a unique Miquel point M.",
    points: {
      A: pt(...MQ_A, [0, -14], 'given'),
      B: pt(...MQ_B, [-14, 12], 'given'),
      C: pt(...MQ_C, [14, 12], 'given'),
      D: pt(...MQ_D, [0, 15], 'given'),
      E: pt(...MQ_E, [14, -6], 'given'),
      F: pt(...MQ_F, [-14, -6], 'given'),
      M: pt(...MQ_M, [14, -10], 'conclusion'),
      OA: pt(...MQ_OA, [0, 0], 'aux', { hidden: true }),
      OB: pt(...MQ_OB, [0, 0], 'aux', { hidden: true }),
      OC: pt(...MQ_OC, [0, 0], 'aux', { hidden: true }),
    },
    circles: [
      { center: 'OA', through: 'A', role: 'given' },
      { center: 'OB', through: 'B', role: 'given' },
      { center: 'OC', through: 'C', role: 'given' },
    ],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
    ],
  },

  'Theory.Olympiad.Circles::miquel_point_exists_unique': {
    caption: "Miquel's Theorem (unique M): circumcircles of △AEF, △BFD, △CDE meet at a unique point M.",
    points: {
      A: pt(...MQ_A, [0, -14], 'given'),
      B: pt(...MQ_B, [-14, 12], 'given'),
      C: pt(...MQ_C, [14, 12], 'given'),
      D: pt(...MQ_D, [0, 15], 'given'),
      E: pt(...MQ_E, [14, -6], 'given'),
      F: pt(...MQ_F, [-14, -6], 'given'),
      M: pt(...MQ_M, [14, -10], 'conclusion'),
      OA: pt(...MQ_OA, [0, 0], 'aux', { hidden: true }),
      OB: pt(...MQ_OB, [0, 0], 'aux', { hidden: true }),
      OC: pt(...MQ_OC, [0, 0], 'aux', { hidden: true }),
    },
    circles: [
      { center: 'OA', through: 'A', role: 'conclusion' },
      { center: 'OB', through: 'B', role: 'conclusion' },
      { center: 'OC', through: 'C', role: 'conclusion' },
    ],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
    ],
  },

  'Theory.Olympiad.Circles::miquel_point_exists': {
    caption: "Miquel's Theorem (existence): there exists M lying on circumcircles of AEF, BFD, CDE.",
    points: {
      A: pt(...MQ_A, [0, -14], 'given'),
      B: pt(...MQ_B, [-14, 12], 'given'),
      C: pt(...MQ_C, [14, 12], 'given'),
      D: pt(...MQ_D, [0, 15], 'given'),
      E: pt(...MQ_E, [14, -6], 'given'),
      F: pt(...MQ_F, [-14, -6], 'given'),
      M: pt(...MQ_M, [14, -10], 'conclusion'),
      OA: pt(...MQ_OA, [0, 0], 'aux', { hidden: true }),
      OB: pt(...MQ_OB, [0, 0], 'aux', { hidden: true }),
      OC: pt(...MQ_OC, [0, 0], 'aux', { hidden: true }),
    },
    circles: [
      { center: 'OA', through: 'A', role: 'given' },
      { center: 'OB', through: 'B', role: 'given' },
      { center: 'OC', through: 'C', role: 'given' },
    ],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
    ],
  },

  'Theory.Olympiad.Circles::miquel_point_complete_quad': {
    caption: 'Complete Quadrilateral Miquel Point: collinear D, E, F ⟹ all 4 circumcircles (ABC, AEF, BFD, CDE) concur at M.',
    points: {
      A: pt(...CQ_A, [0, -14], 'given'),
      B: pt(...CQ_B, [-14, 12], 'given'),
      C: pt(...CQ_C, [8, 15], 'given'),
      D: pt(...CQ_D, [14, 12], 'given'),
      E: pt(...CQ_E, [14, -6], 'given'),
      F: pt(...CQ_F, [-14, -6], 'given'),
      M: pt(...CQ_M, [-14, -10], 'conclusion'),
      O0: pt(...CQ_OABC, [0, 0], 'aux', { hidden: true }),
      OA: pt(...CQ_OAEF, [0, 0], 'aux', { hidden: true }),
      OB: pt(...CQ_OBFD, [0, 0], 'aux', { hidden: true }),
      OC: pt(...CQ_OCDE, [0, 0], 'aux', { hidden: true }),
    },
    circles: [
      { center: 'O0', through: 'A', role: 'conclusion' },
      { center: 'OA', through: 'A', role: 'given' },
      { center: 'OB', through: 'B', role: 'aux', dashed: true },
      { center: 'OC', through: 'C', role: 'given' },
    ],
    lines: [{ p1: 'F', p2: 'D', role: 'given' }],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'D', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
    ],
  },
};

fs.writeFileSync(outPath, JSON.stringify(diagrams, null, 2) + '\n', 'utf8');
console.log(`Wrote ${Object.keys(diagrams).length} diagrams -> ${outPath}`);
