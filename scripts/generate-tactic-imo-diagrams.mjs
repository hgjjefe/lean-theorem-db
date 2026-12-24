import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outPath = path.resolve(__dirname, '..', 'src', 'data', 'diagrams', 'tacticImo.json');

const pt = (x, y, labelOffset = [0, -14], role = 'base', extra = {}) => ({
  x: Number(x.toFixed(3)),
  y: Number(y.toFixed(3)),
  labelOffset,
  role,
  ...extra,
});

const onCirc = (r, deg, ox = 0, oy = 0) => [
  ox + r * Math.cos((deg * Math.PI) / 180),
  oy + r * Math.sin((deg * Math.PI) / 180),
];

function foot(P, A, B) {
  const dx = B[0] - A[0], dy = B[1] - A[1];
  const t = ((P[0] - A[0]) * dx + (P[1] - A[1]) * dy) / (dx * dx + dy * dy);
  return [A[0] + t * dx, A[1] + t * dy];
}

function lineInter(p1, p2, p3, p4) {
  const x1 = p1[0], y1 = p1[1], x2 = p2[0], y2 = p2[1];
  const x3 = p3[0], y3 = p3[1], x4 = p4[0], y4 = p4[1];
  const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  return [
    ((x1 * y2 - y1 * x2) * (x3 - x4) - (x1 - x2) * (x3 * y4 - y3 * x4)) / den,
    ((x1 * y2 - y1 * x2) * (y3 - y4) - (y1 - y2) * (x3 * y4 - y3 * x4)) / den,
  ];
}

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

// Exact IMO 2013 Problem 4 configuration
const IMO_A = [1.65, 3.6];
const IMO_B = [0, 0];
const IMO_C = [5.0, 0];
const IMO_W = [2.15, 0];
const IMO_M = foot(IMO_B, IMO_A, IMO_C); // foot of B on AC
const IMO_N = foot(IMO_C, IMO_A, IMO_B); // foot of C on AB
const IMO_H = lineInter(IMO_B, IMO_M, IMO_C, IMO_N); // orthocenter
const IMO_O1 = circumcenter(IMO_B, IMO_W, IMO_N);
const IMO_O2 = circumcenter(IMO_C, IMO_W, IMO_M);
const IMO_X = [2 * IMO_O1[0] - IMO_W[0], 2 * IMO_O1[1] - IMO_W[1]]; // diameter WX of ω₁
const IMO_Y = [2 * IMO_O2[0] - IMO_W[0], 2 * IMO_O2[1] - IMO_W[1]]; // diameter WY of ω₂
const crossCheck =
  (IMO_Y[0] - IMO_X[0]) * (IMO_H[1] - IMO_X[1]) -
  (IMO_Y[1] - IMO_X[1]) * (IMO_H[0] - IMO_X[0]);
if (Math.abs(crossCheck) > 1e-6) {
  throw new Error(`IMO 2013 P4 collinearity check failed: ${crossCheck}`);
}

// Helper for VecPerp generic diagram
function vecPerpDiag(caption, { role1 = 'given', role2 = 'conclusion', label = 'VecPerp' } = {}) {
  return {
    caption,
    points: {
      A: pt(0.5, 1.5, [-14, 0], role1),
      B: pt(4.5, 1.5, [14, 0], role1),
      C: pt(2.4, 0.1, [14, 6], role2),
      D: pt(2.4, 3.1, [14, -4], role2),
      O: pt(2.4, 1.5, [0, 0], 'aux', { hidden: true }),
    },
    segments: [
      { from: 'B', to: 'A', role: role1, arrow: true },
      { from: 'D', to: 'C', role: role2, arrow: true },
    ],
    angles: [{ a: 'B', vertex: 'O', c: 'D', role: 'conclusion', rightAngle: true }],
    labels: label ? [{ x: 3.7, y: 2.7, text: label, role: 'conclusion' }] : undefined,
  };
}

// Helper for VecPara generic diagram
function vecParaDiag(caption, { role1 = 'given', role2 = 'conclusion', label = 'VecPara' } = {}) {
  return {
    caption,
    points: {
      A: pt(0.4, 2.2, [-14, -6], role1),
      B: pt(3.9, 2.8, [14, -6], role1),
      C: pt(0.9, 0.5, [-14, 10], role2),
      D: pt(4.4, 1.1, [14, 10], role2),
    },
    segments: [
      { from: 'B', to: 'A', role: role1, arrow: true, parallelMarks: 1 },
      { from: 'D', to: 'C', role: role2, arrow: true, parallelMarks: 1 },
    ],
    labels: label ? [{ x: 2.4, y: 1.65, text: label, role: 'conclusion' }] : undefined,
  };
}

// Acute triangle A(0,0), B(1.8,3.6), C(5,0) with orthocenter H(1.8,1.6)
// Foot of B on AC: Q_B(1.8, 0). Foot of C on AB: Q_C(1.0, 2.0).
// Foot of A on BC:
const T_A = [0, 0], T_B = [1.8, 3.6], T_C = [5.0, 0];
const T_H = [1.8, 1.6];
const T_QA = foot(T_A, T_B, T_C);
const T_QB = [1.8, 0];
const T_QC = [1.0, 2.0];
const T_MidBC = [3.4, 1.8];

const diagrams = {
  // ==================== IMO 2013 Problem 4 ====================
  'Problems.IMO::imo_2013_p4': {
    caption: 'IMO 2013 P4: acute △ABC with orthocenter H, altitude feet M, N, W ∈ BC, diameters WX of ω₁=(BWN) and WY of ω₂=(CWM) ⟹ X, Y, H are collinear.',
    points: {
      A: pt(...IMO_A, [-12, -12], 'given'),
      B: pt(...IMO_B, [-14, 10], 'given'),
      C: pt(...IMO_C, [14, 10], 'given'),
      W: pt(...IMO_W, [0, 16], 'given'),
      M: pt(...IMO_M, [14, -6], 'given'),
      N: pt(...IMO_N, [-14, -6], 'given'),
      H: pt(...IMO_H, [12, 12], 'conclusion'),
      X: pt(...IMO_X, [-14, -10], 'conclusion'),
      Y: pt(...IMO_Y, [14, -10], 'conclusion'),
      O1: pt(...IMO_O1, [0, 0], 'aux', { hidden: true }),
      O2: pt(...IMO_O2, [0, 0], 'aux', { hidden: true }),
    },
    circles: [
      { center: 'O1', through: 'W', role: 'given' },
      { center: 'O2', through: 'W', role: 'given' },
    ],
    lines: [{ p1: 'X', p2: 'Y', role: 'conclusion' }],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'B', to: 'M', role: 'aux', dashed: true },
      { from: 'C', to: 'N', role: 'aux', dashed: true },
      { from: 'W', to: 'X', role: 'given', dashed: true },
      { from: 'W', to: 'Y', role: 'given', dashed: true },
    ],
  },

  // ==================== Construct.Circle (2) ====================
  'Theory.Construct.Circle::Construct.mem_diamCircle_iff_ang_eq_90': {
    caption: "Thales' theorem for diamCircle A B: P ∈ diamCircle A B ↔ ∠APB = 90°.",
    points: {
      A: pt(-2.2, 0, [-14, 4], 'given'),
      B: pt(2.2, 0, [14, 4], 'given'),
      M: pt(0, 0, [0, 15], 'aux'),
      P: pt(...onCirc(2.2, 118), [-8, -14], 'conclusion'),
    },
    circles: [{ center: 'M', through: 'A', role: 'conclusion' }],
    segments: [
      { from: 'A', to: 'B', role: 'given' },
      { from: 'P', to: 'A', role: 'conclusion' },
      { from: 'P', to: 'B', role: 'conclusion' },
    ],
    angles: [{ a: 'A', vertex: 'P', c: 'B', role: 'conclusion', rightAngle: true }],
  },

  'Theory.Construct.Circle::Construct.isDiameter_iff_ang_eq_90': {
    caption: "Thales' theorem & converse: for A, B, C ∈ Ω (C ≠ A, B), IsDiameter A B Ω ↔ ∠ACB = 90°.",
    points: {
      O: pt(0, 0, [0, 15], 'conclusion'),
      A: pt(-2.1, 0, [-14, 4], 'given'),
      B: pt(2.1, 0, [14, 4], 'given'),
      C: pt(...onCirc(2.1, 64), [8, -14], 'given'),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion' },
      { from: 'A', to: 'C', role: 'conclusion' },
      { from: 'C', to: 'B', role: 'conclusion' },
    ],
    angles: [{ a: 'A', vertex: 'C', c: 'B', role: 'conclusion', rightAngle: true }],
  },

  // ==================== Core.Basic (4) ====================
  'Theory.Core.Basic::inner_pos_of_ang_le_90': {
    caption: '∠PQR < 90° (with P ≠ Q, R ≠ Q) implies ⟨P − Q, R − Q⟩ > 0.',
    points: {
      Q: pt(0, 0, [-14, 12], 'base'),
      R: pt(4.2, 0, [14, 10], 'given'),
      P: pt(2.5, 2.7, [0, -14], 'given'),
    },
    segments: [
      { from: 'Q', to: 'P', role: 'given', arrow: true },
      { from: 'Q', to: 'R', role: 'given', arrow: true },
    ],
    angles: [{ a: 'R', vertex: 'Q', c: 'P', role: 'given', arcs: 1, label: '<90°' }],
    labels: [{ x: 2.7, y: 1.7, text: '⟨P−Q, R−Q⟩ > 0', role: 'conclusion' }],
  },

  'Theory.Core.Basic::ang_eq_90_iff_inner_eq_zero': {
    caption: '∠PQR = 90° ↔ ⟨P − Q, R − Q⟩ = 0.',
    points: {
      Q: pt(0, 0, [-14, 12], 'base'),
      R: pt(4.0, 0, [14, 10], 'given'),
      P: pt(0, 3.0, [-14, -6], 'given'),
    },
    segments: [
      { from: 'Q', to: 'P', role: 'conclusion' },
      { from: 'Q', to: 'R', role: 'conclusion' },
    ],
    angles: [{ a: 'R', vertex: 'Q', c: 'P', role: 'conclusion', rightAngle: true }],
  },

  'Theory.Core.Basic::ne_of_ang_ne_90': {
    caption: 'If ∠PQR ≠ 90°, then P ≠ Q and R ≠ Q (since zero-vector angle defaults to π/2).',
    points: {
      Q: pt(0, 0, [-14, 12], 'conclusion'),
      R: pt(4.0, 0, [14, 10], 'conclusion'),
      P: pt(2.6, 2.3, [0, -14], 'conclusion'),
    },
    segments: [
      { from: 'Q', to: 'P', role: 'given' },
      { from: 'Q', to: 'R', role: 'given' },
    ],
    angles: [{ a: 'R', vertex: 'Q', c: 'P', role: 'given', arcs: 1, label: '≠90°' }],
  },

  'Theory.Core.Basic::foot_ne_of_ang_ne_90': {
    caption: 'If ∠BAP ≠ 90° and Q is the foot of P on AB, then Q ≠ A.',
    points: {
      A: pt(0, 0, [-14, 14], 'given'),
      B: pt(4.8, 0, [14, 14], 'given'),
      P: pt(2.2, 2.7, [0, -14], 'given'),
      Q: pt(2.2, 0, [0, 16], 'conclusion'),
    },
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
    segments: [
      { from: 'A', to: 'P', role: 'aux', dashed: true },
      { from: 'P', to: 'Q', role: 'given' },
    ],
    angles: [
      { a: 'B', vertex: 'Q', c: 'P', role: 'given', rightAngle: true },
      { a: 'B', vertex: 'A', c: 'P', role: 'given', arcs: 1, label: '≠90°' },
    ],
  },

  // ==================== Core.Triangle (9) ====================
  'Theory.Core.Triangle::Acute.nonCollinear': {
    caption: 'An acute triangle △ABC is NonCollinear.',
    points: {
      A: pt(...T_A, [-14, 12], 'given'),
      B: pt(...T_B, [0, -14], 'given'),
      C: pt(...T_C, [14, 12], 'given'),
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'conclusion', opacity: 0.14 }],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion' },
      { from: 'B', to: 'C', role: 'conclusion' },
      { from: 'C', to: 'A', role: 'conclusion' },
    ],
  },

  'Theory.Core.Triangle::IsFoot.inner_right_eq_zero': {
    caption: 'If Q is the foot of P on line AB, then ⟨P − Q, B − Q⟩ = 0.',
    points: {
      A: pt(0, 0, [-14, 14], 'given'),
      B: pt(4.8, 0, [14, 14], 'given'),
      P: pt(2.2, 2.6, [0, -14], 'given'),
      Q: pt(2.2, 0, [0, 16], 'given'),
    },
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
    segments: [
      { from: 'Q', to: 'P', role: 'conclusion', arrow: true },
      { from: 'Q', to: 'B', role: 'conclusion', arrow: true },
    ],
    angles: [{ a: 'B', vertex: 'Q', c: 'P', role: 'conclusion', rightAngle: true }],
  },

  'Theory.Core.Triangle::IsFoot.symm': {
    caption: 'Symmetry of base line: IsFoot Q P A B ⟹ IsFoot Q P B A.',
    points: {
      A: pt(0, 0, [-14, 14], 'given'),
      B: pt(4.8, 0, [14, 14], 'given'),
      P: pt(2.3, 2.5, [0, -14], 'given'),
      Q: pt(2.3, 0, [0, 16], 'conclusion'),
    },
    lines: [{ p1: 'A', p2: 'B', role: 'conclusion' }],
    segments: [{ from: 'P', to: 'Q', role: 'conclusion' }],
    angles: [{ a: 'A', vertex: 'Q', c: 'P', role: 'conclusion', rightAngle: true }],
  },

  'Theory.Core.Triangle::IsFoot.ang_right_eq_90': {
    caption: 'If Q is the foot of P on AB, then ∠BQP = 90°.',
    points: {
      A: pt(0, 0, [-14, 14], 'given'),
      B: pt(4.8, 0, [14, 14], 'given'),
      P: pt(2.2, 2.6, [0, -14], 'given'),
      Q: pt(2.2, 0, [0, 16], 'given'),
    },
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
    segments: [{ from: 'P', to: 'Q', role: 'given' }],
    angles: [{ a: 'B', vertex: 'Q', c: 'P', role: 'conclusion', rightAngle: true }],
  },

  'Theory.Core.Triangle::IsFoot.ang_left_eq_90': {
    caption: 'If Q is the foot of P on AB, then ∠AQP = 90°.',
    points: {
      A: pt(0, 0, [-14, 14], 'given'),
      B: pt(4.8, 0, [14, 14], 'given'),
      P: pt(2.2, 2.6, [0, -14], 'given'),
      Q: pt(2.2, 0, [0, 16], 'given'),
    },
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
    segments: [{ from: 'P', to: 'Q', role: 'given' }],
    angles: [{ a: 'A', vertex: 'Q', c: 'P', role: 'conclusion', rightAngle: true }],
  },

  'Theory.Core.Triangle::IsOrthocenter.rot': {
    caption: 'Cyclic rotation preserves orthocenter: IsOrthocenter H A B C ⟹ IsOrthocenter H B C A.',
    points: {
      A: pt(...T_A, [-14, 12], 'given'),
      B: pt(...T_B, [0, -14], 'conclusion'),
      C: pt(...T_C, [14, 12], 'given'),
      H: pt(...T_H, [14, -6], 'conclusion'),
    },
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'A', to: 'H', role: 'conclusion', dashed: true },
      { from: 'B', to: 'H', role: 'conclusion', dashed: true },
      { from: 'C', to: 'H', role: 'conclusion', dashed: true },
    ],
  },

  'Theory.Core.Triangle::IsOrthocenter.swap23': {
    caption: 'Swapping B and C preserves orthocenter: IsOrthocenter H A B C ⟹ IsOrthocenter H A C B.',
    points: {
      A: pt(...T_A, [-14, 12], 'given'),
      B: pt(...T_B, [0, -14], 'conclusion'),
      C: pt(...T_C, [14, 12], 'conclusion'),
      H: pt(...T_H, [14, -6], 'conclusion'),
    },
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'A', to: 'H', role: 'aux', dashed: true },
      { from: 'B', to: 'H', role: 'conclusion', dashed: true },
      { from: 'C', to: 'H', role: 'conclusion', dashed: true },
    ],
  },

  'Theory.Core.Triangle::IsOrthocenter.isFoot': {
    caption: 'If H is the orthocenter of △ABC and Q is the foot of A on BC, then Q is also the foot of H on BC.',
    points: {
      A: pt(...T_A, [-14, 12], 'given'),
      B: pt(...T_B, [0, -14], 'given'),
      C: pt(...T_C, [14, 12], 'given'),
      H: pt(...T_H, [-14, -6], 'given'),
      Q: pt(...T_QA, [14, -8], 'conclusion'),
    },
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'given' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'A', to: 'Q', role: 'aux', dashed: true },
      { from: 'H', to: 'Q', role: 'conclusion' },
    ],
    angles: [{ a: 'C', vertex: 'Q', c: 'H', role: 'conclusion', rightAngle: true }],
  },

  'Theory.Core.Triangle::concyclic_altitude_feet': {
    caption: 'Feet M (of B on AC) and N (of C on AB) are concyclic with B, C on the diameter circle of BC.',
    points: {
      A: pt(...T_A, [-14, 12], 'base'),
      B: pt(...T_B, [0, -14], 'given'),
      C: pt(...T_C, [14, 12], 'given'),
      M: pt(...T_QB, [0, 16], 'conclusion'),
      N: pt(...T_QC, [-16, -6], 'conclusion'),
      Mid: pt(...T_MidBC, [0, 0], 'aux', { hidden: true }),
    },
    circles: [{ center: 'Mid', through: 'B', role: 'conclusion' }],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'given' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'B', to: 'M', role: 'given', dashed: true },
      { from: 'C', to: 'N', role: 'given', dashed: true },
    ],
    angles: [
      { a: 'C', vertex: 'M', c: 'B', role: 'given', rightAngle: true },
      { a: 'B', vertex: 'N', c: 'C', role: 'given', rightAngle: true },
    ],
  },

  // ==================== Tactic.Perp (44) ====================
  'Theory.Tactic.Perp::GeoPerp.VecPerp': vecPerpDiag(
    'VecPerp A B C D: (A − B) ⊥ (C − D), i.e., ⟨A − B, C − D⟩ = 0 (allows zero vectors).',
    { role1: 'conclusion', role2: 'conclusion', label: '(A−B) ⊥ (C−D)' }
  ),

  'Theory.Tactic.Perp::GeoPerp.VecPara': vecParaDiag(
    'VecPara A B C D: (A − B) ∥ (C − D), i.e., cross2(A − B, C − D) = 0 (allows zero vectors).',
    { role1: 'conclusion', role2: 'conclusion', label: '(A−B) ∥ (C−D)' }
  ),

  'Theory.Tactic.Perp::GeoPerp.VecPerp.symm_left': vecPerpDiag(
    'Reversing first vector preserves perpendicularity: VecPerp A B C D ⟹ VecPerp B A C D.',
    { role1: 'conclusion', role2: 'given', label: 'A ↔ B' }
  ),

  'Theory.Tactic.Perp::GeoPerp.VecPerp.symm_right': vecPerpDiag(
    'Reversing second vector preserves perpendicularity: VecPerp A B C D ⟹ VecPerp A B D C.',
    { role1: 'given', role2: 'conclusion', label: 'C ↔ D' }
  ),

  'Theory.Tactic.Perp::GeoPerp.VecPerp.symm': vecPerpDiag(
    'Symmetry of VecPerp: VecPerp A B C D ⟹ VecPerp C D A B.',
    { role1: 'conclusion', role2: 'conclusion', label: '(A,B) ↔ (C,D)' }
  ),

  'Theory.Tactic.Perp::GeoPerp.VecPerp.refl_left': {
    caption: 'Zero vector is perpendicular to every vector: VecPerp A A C D.',
    points: {
      A: pt(1.0, 1.4, [0, -14], 'conclusion'),
      C: pt(2.6, 0.4, [-12, 12], 'given'),
      D: pt(4.4, 2.2, [12, -10], 'given'),
    },
    segments: [{ from: 'C', to: 'D', role: 'given', arrow: true }],
    labels: [{ x: 1.0, y: 0.6, text: '0 ⊥ (C−D)', role: 'conclusion' }],
  },

  'Theory.Tactic.Perp::GeoPerp.VecPerp.refl_right': {
    caption: 'Every vector is perpendicular to the zero vector: VecPerp A B C C.',
    points: {
      A: pt(0.6, 0.5, [-12, 12], 'given'),
      B: pt(2.6, 2.3, [12, -10], 'given'),
      C: pt(4.1, 1.4, [0, -14], 'conclusion'),
    },
    segments: [{ from: 'A', to: 'B', role: 'given', arrow: true }],
    labels: [{ x: 4.1, y: 0.6, text: '(A−B) ⊥ 0', role: 'conclusion' }],
  },

  'Theory.Tactic.Perp::GeoPerp.VecPara.symm_left': vecParaDiag(
    'Reversing first vector preserves parallelism: VecPara A B C D ⟹ VecPara B A C D.',
    { role1: 'conclusion', role2: 'given', label: 'A ↔ B' }
  ),

  'Theory.Tactic.Perp::GeoPerp.VecPara.symm_right': vecParaDiag(
    'Reversing second vector preserves parallelism: VecPara A B C D ⟹ VecPara A B D C.',
    { role1: 'given', role2: 'conclusion', label: 'C ↔ D' }
  ),

  'Theory.Tactic.Perp::GeoPerp.VecPara.symm': vecParaDiag(
    'Symmetry of VecPara: VecPara A B C D ⟹ VecPara C D A B.',
    { role1: 'conclusion', role2: 'conclusion', label: '(A,B) ↔ (C,D)' }
  ),

  'Theory.Tactic.Perp::GeoPerp.VecPara.refl': {
    caption: 'Reflexivity: every vector is parallel to itself (VecPara A B A B).',
    points: {
      A: pt(0.8, 0.8, [-14, 12], 'conclusion'),
      B: pt(4.2, 2.1, [14, -10], 'conclusion'),
    },
    segments: [{ from: 'A', to: 'B', role: 'conclusion', arrow: true, label: 'v ∥ v' }],
  },

  'Theory.Tactic.Perp::GeoPerp.VecPara.refl_left': {
    caption: 'Zero vector is parallel to every vector: VecPara A A C D.',
    points: {
      A: pt(1.0, 1.4, [0, -14], 'conclusion'),
      C: pt(2.6, 0.5, [-12, 12], 'given'),
      D: pt(4.4, 2.2, [12, -10], 'given'),
    },
    segments: [{ from: 'C', to: 'D', role: 'given', arrow: true }],
    labels: [{ x: 1.0, y: 0.6, text: '0 ∥ (C−D)', role: 'conclusion' }],
  },

  'Theory.Tactic.Perp::GeoPerp.VecPara.refl_right': {
    caption: 'Every vector is parallel to the zero vector: VecPara A B C C.',
    points: {
      A: pt(0.6, 0.5, [-12, 12], 'given'),
      B: pt(2.6, 2.3, [12, -10], 'given'),
      C: pt(4.1, 1.4, [0, -14], 'conclusion'),
    },
    segments: [{ from: 'A', to: 'B', role: 'given', arrow: true }],
    labels: [{ x: 4.1, y: 0.6, text: '(A−B) ∥ 0', role: 'conclusion' }],
  },

  'Theory.Tactic.Perp::GeoPerp.VecPerp.add_left': {
    caption: 'Chaining: (A−B) ⊥ (E−F) and (B−C) ⊥ (E−F) ⟹ (A−C) ⊥ (E−F).',
    points: {
      A: pt(0.4, 0.4, [-12, 14], 'given'),
      B: pt(2.2, 0.4, [0, 16], 'given'),
      C: pt(4.4, 0.4, [12, 14], 'given'),
      E: pt(2.2, 1.3, [14, 0], 'given'),
      F: pt(2.2, 3.2, [14, -4], 'given'),
    },
    segments: [
      { from: 'A', to: 'B', role: 'given' },
      { from: 'B', to: 'C', role: 'given' },
      { from: 'E', to: 'F', role: 'given', arrow: true },
    ],
    betweenBrackets: [{ from: 'A', mid: 'B', to: 'C', role: 'conclusion', offset: -20, label: '(A−C) ⊥ (E−F)' }],
  },

  'Theory.Tactic.Perp::GeoPerp.VecPara.add_left': {
    caption: 'Chaining: (A−B) ∥ (E−F) and (B−C) ∥ (E−F) ⟹ (A−C) ∥ (E−F).',
    points: {
      A: pt(0.4, 0.4, [0, 16], 'given'),
      B: pt(2.2, 0.4, [0, 16], 'given'),
      C: pt(4.4, 0.4, [0, 16], 'given'),
      E: pt(1.0, 2.2, [-14, -8], 'given'),
      F: pt(3.8, 2.2, [14, -8], 'given'),
    },
    segments: [
      { from: 'A', to: 'B', role: 'given', parallelMarks: 1 },
      { from: 'B', to: 'C', role: 'given', parallelMarks: 1 },
      { from: 'E', to: 'F', role: 'given', parallelMarks: 1 },
    ],
    betweenBrackets: [{ from: 'A', mid: 'B', to: 'C', role: 'conclusion', offset: -20, label: '(A−C) ∥ (E−F)' }],
  },

  'Theory.Tactic.Perp::GeoPerp.VecPara.trans': {
    caption: 'Transitivity of VecPara (P ≠ Q): (A−B) ∥ (P−Q) and (P−Q) ∥ (C−D) ⟹ (A−B) ∥ (C−D).',
    points: {
      A: pt(0.4, 2.8, [-14, -6], 'conclusion'),
      B: pt(4.2, 3.2, [14, -6], 'conclusion'),
      P: pt(0.6, 1.5, [-14, 0], 'given'),
      Q: pt(4.4, 1.9, [14, 0], 'given'),
      C: pt(0.8, 0.2, [-14, 10], 'conclusion'),
      D: pt(4.6, 0.6, [14, 10], 'conclusion'),
    },
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', parallelMarks: 1 },
      { from: 'P', to: 'Q', role: 'given', parallelMarks: 1, dashed: true },
      { from: 'C', to: 'D', role: 'conclusion', parallelMarks: 1 },
    ],
  },

  'Theory.Tactic.Perp::GeoPerp.VecPara.of_perp_perp': {
    caption: 'Two vectors perpendicular to the same nonzero (P−Q) are parallel: (A−B) ∥ (C−D).',
    points: {
      P: pt(0.4, 1.5, [-14, 0], 'given'),
      Q: pt(4.6, 1.5, [14, 0], 'given'),
      A: pt(1.5, 0.2, [-14, 10], 'conclusion'),
      B: pt(1.5, 3.0, [-14, -6], 'conclusion'),
      C: pt(3.5, 0.2, [14, 10], 'conclusion'),
      D: pt(3.5, 3.0, [14, -6], 'conclusion'),
      M1: pt(1.5, 1.5, [0, 0], 'aux', { hidden: true }),
      M2: pt(3.5, 1.5, [0, 0], 'aux', { hidden: true }),
    },
    lines: [{ p1: 'P', p2: 'Q', role: 'given' }],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', parallelMarks: 1 },
      { from: 'C', to: 'D', role: 'conclusion', parallelMarks: 1 },
    ],
    angles: [
      { a: 'Q', vertex: 'M1', c: 'B', role: 'given', rightAngle: true },
      { a: 'Q', vertex: 'M2', c: 'D', role: 'given', rightAngle: true },
    ],
  },

  'Theory.Tactic.Perp::GeoPerp.VecPerp.of_para_perp': {
    caption: '(A−B) ∥ (P−Q) and (P−Q) ⊥ (C−D) (with P ≠ Q) ⟹ (A−B) ⊥ (C−D).',
    points: {
      A: pt(0.5, 2.6, [-14, -6], 'conclusion'),
      B: pt(4.5, 2.6, [14, -6], 'conclusion'),
      P: pt(0.5, 1.3, [-14, 8], 'given'),
      Q: pt(4.5, 1.3, [14, 8], 'given'),
      C: pt(2.6, 0.2, [14, 8], 'conclusion'),
      D: pt(2.6, 3.3, [14, -4], 'conclusion'),
      M1: pt(2.6, 1.3, [0, 0], 'aux', { hidden: true }),
      M2: pt(2.6, 2.6, [0, 0], 'aux', { hidden: true }),
    },
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', parallelMarks: 1 },
      { from: 'P', to: 'Q', role: 'given', parallelMarks: 1, dashed: true },
      { from: 'C', to: 'D', role: 'conclusion' },
    ],
    angles: [
      { a: 'Q', vertex: 'M1', c: 'D', role: 'given', rightAngle: true },
      { a: 'B', vertex: 'M2', c: 'D', role: 'conclusion', rightAngle: true },
    ],
  },

  'Theory.Tactic.Perp::GeoPerp.VecPerp.of_perp_para': {
    caption: '(A−B) ⊥ (P−Q) and (P−Q) ∥ (C−D) (with P ≠ Q) ⟹ (A−B) ⊥ (C−D).',
    points: {
      P: pt(0.5, 2.6, [-14, -6], 'given'),
      Q: pt(4.5, 2.6, [14, -6], 'given'),
      C: pt(0.5, 1.2, [-14, 8], 'conclusion'),
      D: pt(4.5, 1.2, [14, 8], 'conclusion'),
      A: pt(2.5, 0.1, [14, 8], 'conclusion'),
      B: pt(2.5, 3.3, [14, -4], 'conclusion'),
      M1: pt(2.5, 2.6, [0, 0], 'aux', { hidden: true }),
      M2: pt(2.5, 1.2, [0, 0], 'aux', { hidden: true }),
    },
    segments: [
      { from: 'P', to: 'Q', role: 'given', parallelMarks: 1, dashed: true },
      { from: 'C', to: 'D', role: 'conclusion', parallelMarks: 1 },
      { from: 'A', to: 'B', role: 'conclusion' },
    ],
    angles: [
      { a: 'Q', vertex: 'M1', c: 'B', role: 'given', rightAngle: true },
      { a: 'D', vertex: 'M2', c: 'B', role: 'conclusion', rightAngle: true },
    ],
  },

  'Theory.Tactic.Perp::GeoPerp.of_inner_sub': vecPerpDiag(
    'Bridge: ⟨A − B, C − D⟩ = 0 ⟹ VecPerp A B C D.',
    { role1: 'given', role2: 'conclusion', label: '⟨·,·⟩=0 ⇒ VecPerp' }
  ),

  'Theory.Tactic.Perp::GeoPerp.to_inner_sub': vecPerpDiag(
    'Bridge: VecPerp A B C D ⟹ ⟨A − B, C − D⟩ = 0.',
    { role1: 'given', role2: 'conclusion', label: 'VecPerp ⇒ ⟨·,·⟩=0' }
  ),

  'Theory.Tactic.Perp::GeoPerp.of_inner_vsub': vecPerpDiag(
    'Bridge: ⟨A −ᵥ B, C −ᵥ D⟩ = 0 ⟹ VecPerp A B C D.',
    { role1: 'given', role2: 'conclusion', label: '−ᵥ ⇒ VecPerp' }
  ),

  'Theory.Tactic.Perp::GeoPerp.to_inner_vsub': vecPerpDiag(
    'Bridge: VecPerp A B C D ⟹ ⟨A −ᵥ B, C −ᵥ D⟩ = 0.',
    { role1: 'given', role2: 'conclusion', label: 'VecPerp ⇒ −ᵥ' }
  ),

  'Theory.Tactic.Perp::GeoPerp.of_ang_90': {
    caption: 'Bridge: ∠PQR = 90° ⟹ VecPerp P Q R Q.',
    points: {
      Q: pt(0, 0, [-14, 12], 'given'),
      R: pt(3.8, 0, [14, 10], 'given'),
      P: pt(0, 2.8, [-14, -6], 'given'),
    },
    segments: [
      { from: 'Q', to: 'P', role: 'conclusion', arrow: true },
      { from: 'Q', to: 'R', role: 'conclusion', arrow: true },
    ],
    angles: [{ a: 'R', vertex: 'Q', c: 'P', role: 'given', rightAngle: true }],
  },

  'Theory.Tactic.Perp::GeoPerp.of_ang_halfPi': {
    caption: 'Bridge: ∠PQR = π/2 ⟹ VecPerp P Q R Q.',
    points: {
      Q: pt(0, 0, [-14, 12], 'given'),
      R: pt(3.8, 0, [14, 10], 'given'),
      P: pt(0, 2.8, [-14, -6], 'given'),
    },
    segments: [
      { from: 'Q', to: 'P', role: 'conclusion', arrow: true },
      { from: 'Q', to: 'R', role: 'conclusion', arrow: true },
    ],
    angles: [{ a: 'R', vertex: 'Q', c: 'P', role: 'given', rightAngle: true }],
    labels: [{ x: 2.1, y: 1.7, text: 'π/2 ⇒ VecPerp', role: 'conclusion' }],
  },

  'Theory.Tactic.Perp::GeoPerp.to_ang_90': {
    caption: 'Bridge: VecPerp P Q R Q ⟹ ∠PQR = 90°.',
    points: {
      Q: pt(0, 0, [-14, 12], 'given'),
      R: pt(3.8, 0, [14, 10], 'given'),
      P: pt(0, 2.8, [-14, -6], 'given'),
    },
    segments: [
      { from: 'Q', to: 'P', role: 'given' },
      { from: 'Q', to: 'R', role: 'given' },
    ],
    angles: [{ a: 'R', vertex: 'Q', c: 'P', role: 'conclusion', rightAngle: true }],
  },

  'Theory.Tactic.Perp::GeoPerp.to_ang_halfPi': {
    caption: 'Bridge: VecPerp P Q R Q ⟹ ∠PQR = π/2.',
    points: {
      Q: pt(0, 0, [-14, 12], 'given'),
      R: pt(3.8, 0, [14, 10], 'given'),
      P: pt(0, 2.8, [-14, -6], 'given'),
    },
    segments: [
      { from: 'Q', to: 'P', role: 'given' },
      { from: 'Q', to: 'R', role: 'given' },
    ],
    angles: [{ a: 'R', vertex: 'Q', c: 'P', role: 'conclusion', rightAngle: true }],
    labels: [{ x: 2.1, y: 1.7, text: 'VecPerp ⇒ π/2', role: 'conclusion' }],
  },

  'Theory.Tactic.Perp::GeoPerp.coll_to_vecPara1': {
    caption: 'Bridge: Coll A B C ⟹ VecPara A B B C.',
    points: {
      A: pt(0, 0, [0, 16], 'given'),
      B: pt(2.1, 0.7, [0, 16], 'given'),
      C: pt(4.4, 1.47, [0, 16], 'given'),
    },
    lines: [{ p1: 'A', p2: 'C', role: 'given' }],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', arrow: true },
      { from: 'B', to: 'C', role: 'conclusion', arrow: true },
    ],
  },

  'Theory.Tactic.Perp::GeoPerp.coll_to_vecPara2': {
    caption: 'Bridge: Coll A B C ⟹ VecPara A C B C.',
    points: {
      A: pt(0, 0, [0, 16], 'given'),
      B: pt(2.1, 0.7, [0, 16], 'given'),
      C: pt(4.4, 1.47, [0, 16], 'given'),
    },
    lines: [{ p1: 'A', p2: 'C', role: 'conclusion' }],
    betweenBrackets: [{ from: 'A', mid: 'B', to: 'C', role: 'conclusion', offset: 18, label: '(A−C) ∥ (B−C)' }],
  },

  'Theory.Tactic.Perp::GeoPerp.coll_to_vecPara3': {
    caption: 'Bridge: Coll A B C ⟹ VecPara A B A C.',
    points: {
      A: pt(0, 0, [0, 16], 'given'),
      B: pt(2.1, 0.7, [0, 16], 'given'),
      C: pt(4.4, 1.47, [0, 16], 'given'),
    },
    lines: [{ p1: 'A', p2: 'C', role: 'conclusion' }],
    betweenBrackets: [{ from: 'A', mid: 'B', to: 'C', role: 'conclusion', offset: 18, label: '(A−B) ∥ (A−C)' }],
  },

  'Theory.Tactic.Perp::GeoPerp.to_coll': {
    caption: 'Bridge: VecPara A B C B (shared point B) ⟹ Coll A B C.',
    points: {
      A: pt(0, 0, [0, 16], 'conclusion'),
      B: pt(2.2, 0.8, [0, 16], 'given'),
      C: pt(4.5, 1.64, [0, 16], 'conclusion'),
    },
    lines: [{ p1: 'A', p2: 'C', role: 'conclusion' }],
    labels: [{ x: 2.2, y: 2.0, text: 'VecPara A B C B ⇒ Coll A B C', role: 'conclusion' }],
  },

  'Theory.Tactic.Perp::GeoPerp.isFoot_vecPerp': {
    caption: 'Bridge: IsFoot Q P A B ⟹ VecPerp P Q B A.',
    points: {
      A: pt(0, 0, [-14, 14], 'given'),
      B: pt(4.8, 0, [14, 14], 'given'),
      P: pt(2.3, 2.5, [0, -14], 'given'),
      Q: pt(2.3, 0, [0, 16], 'given'),
    },
    lines: [{ p1: 'A', p2: 'B', role: 'conclusion' }],
    segments: [{ from: 'Q', to: 'P', role: 'conclusion', arrow: true }],
    angles: [{ a: 'B', vertex: 'Q', c: 'P', role: 'conclusion', rightAngle: true }],
  },

  'Theory.Tactic.Perp::GeoPerp.isOrthocenter_vecPerpA': {
    caption: 'Bridge: IsOrthocenter H A B C ⟹ VecPerp H A B C (altitude HA ⊥ BC).',
    points: {
      A: pt(...T_A, [-14, 12], 'given'),
      B: pt(...T_B, [0, -14], 'given'),
      C: pt(...T_C, [14, 12], 'given'),
      H: pt(...T_H, [-14, -6], 'given'),
      Q: pt(...T_QA, [14, -8], 'aux', { label: '' }),
    },
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'conclusion' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'A', to: 'Q', role: 'conclusion' },
    ],
    angles: [{ a: 'C', vertex: 'Q', c: 'H', role: 'conclusion', rightAngle: true }],
  },

  'Theory.Tactic.Perp::GeoPerp.isOrthocenter_vecPerpB': {
    caption: 'Bridge: IsOrthocenter H A B C ⟹ VecPerp H B C A (altitude HB ⊥ CA).',
    points: {
      A: pt(...T_A, [-14, 12], 'given'),
      B: pt(...T_B, [0, -14], 'given'),
      C: pt(...T_C, [14, 12], 'given'),
      H: pt(...T_H, [14, -6], 'given'),
      Q: pt(...T_QB, [0, 16], 'aux', { label: '' }),
    },
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'conclusion' },
      { from: 'B', to: 'Q', role: 'conclusion' },
    ],
    angles: [{ a: 'C', vertex: 'Q', c: 'H', role: 'conclusion', rightAngle: true }],
  },

  'Theory.Tactic.Perp::GeoPerp.isOrthocenter_vecPerpC': {
    caption: 'Bridge: IsOrthocenter H A B C ⟹ VecPerp H C A B (altitude HC ⊥ AB).',
    points: {
      A: pt(...T_A, [-14, 12], 'given'),
      B: pt(...T_B, [0, -14], 'given'),
      C: pt(...T_C, [14, 12], 'given'),
      H: pt(...T_H, [14, -6], 'given'),
      Q: pt(...T_QC, [-14, -6], 'aux', { label: '' }),
    },
    segments: [
      { from: 'A', to: 'B', role: 'conclusion' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'C', to: 'Q', role: 'conclusion' },
    ],
    angles: [{ a: 'B', vertex: 'Q', c: 'H', role: 'conclusion', rightAngle: true }],
  },

  'Theory.Tactic.Perp::GeoPerp.perp_vecPerp': vecPerpDiag(
    'Bridge: Perp A B C D ⟹ VecPerp B A D C.',
    { role1: 'given', role2: 'conclusion', label: 'Perp ⇒ VecPerp' }
  ),

  'Theory.Tactic.Perp::GeoPerp.to_perp': vecPerpDiag(
    'Bridge: A ≠ B, C ≠ D, VecPerp A B C D ⟹ Perp A B C D.',
    { role1: 'given', role2: 'conclusion', label: 'VecPerp ⇒ Perp' }
  ),

  'Theory.Tactic.Perp::GeoPerp.parallel_vecPara': vecParaDiag(
    'Bridge: Parallel A B C D ⟹ VecPara B A D C.',
    { role1: 'given', role2: 'conclusion', label: 'Parallel ⇒ VecPara' }
  ),

  'Theory.Tactic.Perp::GeoPerp.to_parallel': vecParaDiag(
    'Bridge: A ≠ B, C ≠ D, VecPara A B C D ⟹ Parallel A B C D.',
    { role1: 'given', role2: 'conclusion', label: 'VecPara ⇒ Parallel' }
  ),

  'Theory.Tactic.Perp::GeoPerp.isDiameter_ne': {
    caption: 'Bridge: IsDiameter A B Ω ⟹ A ≠ B (diameter endpoints are distinct).',
    points: {
      O: pt(0, 0, [0, 15], 'aux'),
      A: pt(-2.1, 0, [-14, 4], 'conclusion'),
      B: pt(2.1, 0, [14, 4], 'conclusion'),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    segments: [{ from: 'A', to: 'B', role: 'conclusion', label: 'A ≠ B' }],
  },

  'Theory.Tactic.Perp::GeoPerp.isDiameter_mem_vecPerp': {
    caption: 'Bridge (Thales): IsDiameter A B Ω and P ∈ Ω ⟹ VecPerp P A P B.',
    points: {
      O: pt(0, 0, [0, 15], 'aux'),
      A: pt(-2.1, 0, [-14, 4], 'given'),
      B: pt(2.1, 0, [14, 4], 'given'),
      P: pt(...onCirc(2.1, 118), [-8, -14], 'given'),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    segments: [
      { from: 'A', to: 'B', role: 'given' },
      { from: 'P', to: 'A', role: 'conclusion' },
      { from: 'P', to: 'B', role: 'conclusion' },
    ],
    angles: [{ a: 'A', vertex: 'P', c: 'B', role: 'conclusion', rightAngle: true }],
  },

  'Theory.Tactic.Perp::GeoPerp.mem_line_coll': {
    caption: 'Bridge: A ≠ B and P ∈ line A B ⟹ Coll P A B.',
    points: {
      A: pt(0, 0, [0, 16], 'given'),
      P: pt(2.1, 0.7, [0, -14], 'given'),
      B: pt(4.4, 1.47, [0, 16], 'given'),
    },
    lines: [{ p1: 'A', p2: 'B', role: 'conclusion' }],
    labels: [{ x: 2.2, y: 1.9, text: 'P ∈ A—B ⇒ Coll P A B', role: 'conclusion' }],
  },

  'Theory.Tactic.Perp::GeoPerp.to_mem_line': {
    caption: 'Bridge: A ≠ B and VecPara P A B A ⟹ P ∈ line A B.',
    points: {
      A: pt(0, 0, [0, 16], 'given'),
      P: pt(2.2, 0.75, [0, -14], 'conclusion'),
      B: pt(4.4, 1.5, [0, 16], 'given'),
    },
    lines: [{ p1: 'A', p2: 'B', role: 'conclusion' }],
    labels: [{ x: 2.2, y: 1.95, text: 'VecPara ⇒ P ∈ A—B', role: 'conclusion' }],
  },

  'Theory.Tactic.Perp::GeoPerp.evalGeoPerp': {
    caption: 'geo_perp tactic: builds direction graph (∥ and ⊥ edges) via BFS to prove ∠=90°, ⊥, ∥, Coll, or P ∈ A—B automatically.',
    points: {
      P: pt(0.4, 1.5, [-14, 0], 'given'),
      Q: pt(4.6, 1.5, [14, 0], 'given'),
      A: pt(1.5, 0.2, [-14, 10], 'conclusion'),
      B: pt(1.5, 3.0, [-14, -6], 'conclusion'),
      C: pt(3.5, 0.2, [14, 10], 'conclusion'),
      D: pt(3.5, 3.0, [14, -6], 'conclusion'),
      M1: pt(1.5, 1.5, [0, 0], 'aux', { hidden: true }),
      M2: pt(3.5, 1.5, [0, 0], 'aux', { hidden: true }),
    },
    lines: [{ p1: 'P', p2: 'Q', role: 'given' }],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', parallelMarks: 1 },
      { from: 'C', to: 'D', role: 'conclusion', parallelMarks: 1 },
    ],
    angles: [
      { a: 'Q', vertex: 'M1', c: 'B', role: 'given', rightAngle: true },
      { a: 'Q', vertex: 'M2', c: 'D', role: 'given', rightAngle: true },
    ],
    labels: [{ x: 2.5, y: 3.3, text: 'geo_perp BFS closure', role: 'conclusion' }],
  },
};

fs.writeFileSync(outPath, JSON.stringify(diagrams, null, 2) + '\n', 'utf8');
console.log(`Wrote ${Object.keys(diagrams).length} diagrams -> ${outPath}`);
