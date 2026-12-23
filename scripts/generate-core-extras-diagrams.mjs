import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outPath = path.resolve(__dirname, '..', 'src', 'data', 'diagrams', 'coreExtras.json');

const pt = (x, y, labelOffset = [0, -14], role = 'base', extra = {}) => ({
  x: Number(x.toFixed(3)),
  y: Number(y.toFixed(3)),
  labelOffset,
  role,
  ...extra,
});

const rot = (ox, oy, ax, ay, deg) => {
  const th = (deg * Math.PI) / 180;
  const dx = ax - ox;
  const dy = ay - oy;
  return [ox + dx * Math.cos(th) - dy * Math.sin(th), oy + dx * Math.sin(th) + dy * Math.cos(th)];
};

// Exact orthocenter of acute triangle A(0,0), B(5,0), C(1.8, 3.6):
// Altitude from C is x = 1.8. Altitude from A has slope -(1.8-5)/3.6 = 3.2/3.6 = 8/9 -> y = (8/9)*1.8 = 1.6.
// Wait: let's compute exact foot Q of B on AC for acute triangle A(0,0), C(5,0), B(1.8, 3.6) -> foot Q is (1.8, 0)!
// Even simpler: A(0,0), B(1.8, 3.6), C(5,0) -> acute!
// Check angles of A(0,0), B(1.8,3.6), C(5,0):
// AB = (1.8, 3.6), AC = (5, 0) -> dot = 9 > 0 (acute at A)
// BA = (-1.8, -3.6), BC = (3.2, -3.6) -> dot = -5.76 + 12.96 = 7.2 > 0 (acute at B)
// CA = (-5, 0), CB = (-3.2, 3.6) -> dot = 16 > 0 (acute at C)
// Orthocenter H of A(0,0), B(1.8,3.6), C(5,0):
// Alt from B to AC: x = 1.8. Alt from A to BC: BC = (3.2, -3.6), so (x,y).(3.2,-3.6)=0 -> 3.2*1.8 = 3.6*y -> y = 1.6!
// So H = (1.8, 1.6)! Foot of B on AC is Q = (1.8, 0)!
// Foot of A on BC: line BC is 9x + 8y = 45, alt from A is 8x - 9y = 0 -> x = 360/145 = 2.483, y = 320/145 = 2.207.

const diagrams = {
  // ==================== Core.Defs (10) ====================
  'Theory.Core.Defs::Coll': {
    caption: 'Coll A B C: points A, B, C lie on a common line.',
    points: {
      A: pt(0, 0, [0, 16], 'conclusion'),
      B: pt(2.2, 0.8, [0, 16], 'conclusion'),
      C: pt(4.6, 1.67, [0, 16], 'conclusion'),
    },
    lines: [{ p1: 'A', p2: 'C', role: 'conclusion' }],
  },

  'Theory.Core.Defs::LiesOn': {
    caption: 'LiesOn P A B: A ≠ B and P lies on line AB.',
    points: {
      A: pt(0, 0, [0, 16], 'given'),
      P: pt(2.0, 0.7, [0, -14], 'conclusion'),
      B: pt(4.4, 1.54, [0, 16], 'given'),
    },
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
  },

  'Theory.Core.Defs::Bet': {
    caption: 'Bet A B C (alias for Sbtw ℝ A B C): B lies strictly between A and C.',
    points: {
      A: pt(0, 0, [0, 16], 'given'),
      B: pt(2.1, 0, [0, 16], 'conclusion'),
      C: pt(4.6, 0, [0, 16], 'given'),
    },
    segments: [{ from: 'A', to: 'C', role: 'given' }],
    betweenBrackets: [{ from: 'A', mid: 'B', to: 'C', role: 'conclusion', offset: 18, label: 'Bet' }],
  },

  'Theory.Core.Defs::Perp': {
    caption: 'Perp A B C D: (B − A) · (D − C) = 0, i.e., line AB ⟂ line CD.',
    points: {
      A: pt(0, 1.5, [-14, 0], 'given'),
      B: pt(5, 1.5, [14, 0], 'given'),
      C: pt(2.4, 0, [14, 4], 'conclusion'),
      D: pt(2.4, 3.4, [14, 0], 'conclusion'),
      O: pt(2.4, 1.5, [-12, 14], 'aux', { label: '' }),
    },
    lines: [
      { p1: 'A', p2: 'B', role: 'given' },
      { p1: 'C', p2: 'D', role: 'conclusion' },
    ],
    angles: [{ a: 'B', vertex: 'O', c: 'D', role: 'conclusion', rightAngle: true }],
  },

  'Theory.Core.Defs::Midpt': {
    caption: 'Midpt A M B: M is the midpoint of segment AB (AM = MB).',
    points: {
      A: pt(0, 0, [0, 16], 'given'),
      M: pt(2.4, 0.9, [0, -14], 'conclusion'),
      B: pt(4.8, 1.8, [0, 16], 'given'),
    },
    segments: [
      { from: 'A', to: 'M', role: 'conclusion', ticks: 1 },
      { from: 'M', to: 'B', role: 'conclusion', ticks: 1 },
    ],
  },

  'Theory.Core.Defs::IsLineIntersection': {
    caption: 'IsLineIntersection E A B C D: E is the unique intersection of non-parallel lines AB and CD.',
    points: {
      A: pt(0, 0.4, [-12, 12], 'given'),
      B: pt(4.8, 2.8, [12, -10], 'given'),
      C: pt(0.4, 2.9, [-12, -10], 'given'),
      D: pt(4.6, 0.3, [12, 12], 'given'),
      E: pt(2.448, 1.624, [0, -16], 'conclusion'),
    },
    lines: [
      { p1: 'A', p2: 'B', role: 'given' },
      { p1: 'C', p2: 'D', role: 'given' },
    ],
  },

  'Theory.Core.Defs::IsFoot': {
    caption: 'IsFoot Q P A B: Q lies on line AB with PQ ⟂ AB.',
    points: {
      A: pt(0, 0, [0, 16], 'given'),
      B: pt(5, 0, [0, 16], 'given'),
      P: pt(2.3, 2.6, [0, -14], 'given'),
      Q: pt(2.3, 0, [0, 16], 'conclusion'),
    },
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
    segments: [{ from: 'P', to: 'Q', role: 'conclusion' }],
    angles: [{ a: 'B', vertex: 'Q', c: 'P', role: 'conclusion', rightAngle: true }],
  },

  'Theory.Core.Defs::Acute': {
    caption: 'Acute A B C: all three interior angles of △ABC are strictly less than 90°.',
    points: {
      A: pt(0, 0, [-14, 10], 'base'),
      B: pt(1.8, 3.4, [0, -14], 'base'),
      C: pt(4.8, 0, [14, 10], 'base'),
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'conclusion', opacity: 0.1 }],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
    ],
    angles: [
      { a: 'C', vertex: 'A', c: 'B', role: 'conclusion', arcs: 1, label: '<90°' },
      { a: 'A', vertex: 'B', c: 'C', role: 'conclusion', arcs: 1, label: '<90°' },
      { a: 'B', vertex: 'C', c: 'A', role: 'conclusion', arcs: 1, label: '<90°' },
    ],
  },

  'Theory.Core.Defs::InsideTriangle': {
    caption: 'InsideTriangle P A B C: P lies on the same side of each edge as the opposite vertex.',
    points: {
      A: pt(0, 0, [-14, 10], 'given'),
      B: pt(2.1, 3.4, [0, -14], 'given'),
      C: pt(4.8, 0, [14, 10], 'given'),
      P: pt(2.2, 1.25, [12, -10], 'conclusion'),
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'given', opacity: 0.12 }],
    segments: [
      { from: 'A', to: 'B', role: 'given' },
      { from: 'B', to: 'C', role: 'given' },
      { from: 'C', to: 'A', role: 'given' },
    ],
  },

  'Theory.Core.Defs::InsideConvexQuad': {
    caption: 'InsideConvexQuad P A B C D: P lies inside convex quadrilateral ABCD (same side of all 4 edges).',
    points: {
      A: pt(0.2, 0.2, [-14, 12], 'given'),
      B: pt(4.2, 0, [14, 12], 'given'),
      C: pt(4.8, 2.7, [14, -10], 'given'),
      D: pt(1.1, 3.1, [-14, -10], 'given'),
      P: pt(2.5, 1.5, [12, -10], 'conclusion'),
    },
    polygons: [{ vertices: ['A', 'B', 'C', 'D'], role: 'given', opacity: 0.12 }],
    segments: [
      { from: 'A', to: 'B', role: 'given' },
      { from: 'B', to: 'C', role: 'given' },
      { from: 'C', to: 'D', role: 'given' },
      { from: 'D', to: 'A', role: 'given' },
    ],
  },

  // ==================== Core.Basic (3) ====================
  'Theory.Core.Basic::not_ncoll_iff_coll': {
    caption: '¬ NonCollinear A B C ↔ Collinear {A, B, C}.',
    points: {
      A: pt(0, 0, [0, 16], 'given'),
      B: pt(2.1, 0.7, [0, 16], 'conclusion'),
      C: pt(4.5, 1.5, [0, 16], 'given'),
    },
    lines: [{ p1: 'A', p2: 'C', role: 'conclusion' }],
    labels: [{ x: 2.2, y: 1.8, text: '¬NonCollinear ↔ Collinear', role: 'conclusion' }],
  },

  'Theory.Core.Basic::coll_iff_not_ncoll': {
    caption: 'Coll A B C ↔ ¬ NonCollinear A B C.',
    points: {
      A: pt(0, 0, [0, 16], 'given'),
      B: pt(2.2, 0.6, [0, 16], 'conclusion'),
      C: pt(4.4, 1.2, [0, 16], 'given'),
    },
    lines: [{ p1: 'A', p2: 'C', role: 'conclusion' }],
    labels: [{ x: 2.2, y: 1.7, text: 'Coll ↔ ¬NonCollinear', role: 'conclusion' }],
  },

  'Theory.Core.Basic::Concyclic.mono': {
    caption: 'If T ⊆ S and S is concyclic, then T is also concyclic on the same circle.',
    points: {
      O: pt(0, 0, [10, 12], 'aux'),
      A: pt(2 * Math.cos(0.4), 2 * Math.sin(0.4), [14, -6], 'conclusion'),
      B: pt(2 * Math.cos(1.7), 2 * Math.sin(1.7), [-6, -14], 'conclusion'),
      C: pt(2 * Math.cos(3.3), 2 * Math.sin(3.3), [-14, 6], 'conclusion'),
      D: pt(2 * Math.cos(4.9), 2 * Math.sin(4.9), [8, 14], 'given'),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    labels: [{ x: 0, y: -2.4, text: 'T ⊆ S concyclic', role: 'conclusion' }],
  },

  // ==================== Core.Diagram (5) ====================
  'Theory.Core.Diagram::ang_add_ang_of_sbtw': {
    caption: 'If Sbtw A B C and B ≠ P, then ∠APB + ∠BPC = ∠APC.',
    points: {
      P: pt(2.2, 3.0, [0, -14], 'base'),
      A: pt(0, 0, [-12, 14], 'given'),
      B: pt(2.0, 0, [0, 16], 'given'),
      C: pt(4.8, 0, [12, 14], 'given'),
    },
    segments: [
      { from: 'A', to: 'C', role: 'given' },
      { from: 'P', to: 'A', role: 'base' },
      { from: 'P', to: 'B', role: 'conclusion' },
      { from: 'P', to: 'C', role: 'base' },
    ],
    angles: [
      { a: 'A', vertex: 'P', c: 'B', role: 'conclusion', arcs: 1, radius: 22 },
      { a: 'B', vertex: 'P', c: 'C', role: 'conclusion', arcs: 2, radius: 28 },
    ],
  },

  'Theory.Core.Diagram::collinear_iff_cross2_eq_zero': {
    caption: 'Collinear {A, B, X} ↔ cross2 (B − A) (X − A) = 0.',
    points: {
      A: pt(0, 0, [0, 16], 'given'),
      B: pt(2.4, 0.9, [0, 16], 'given'),
      X: pt(4.6, 1.725, [0, 16], 'conclusion'),
    },
    lines: [{ p1: 'A', p2: 'X', role: 'conclusion' }],
    labels: [{ x: 2.3, y: 2.1, text: 'cross2(B−A, X−A) = 0', role: 'conclusion' }],
  },

  'Theory.Core.Diagram::cross2_lineMap': {
    caption: 'cross2(B−A, lineMap P Q t − A) interpolates linearly between P and Q.',
    points: {
      A: pt(0, 0, [-12, 14], 'base'),
      B: pt(4.8, 0, [12, 14], 'base'),
      P: pt(0.9, 1.4, [-14, -8], 'given'),
      Q: pt(4.0, 2.8, [14, -8], 'given'),
      M: pt(0.9 + 0.45 * 3.1, 1.4 + 0.45 * 1.4, [0, -16], 'conclusion', { label: 'X(t)' }),
    },
    lines: [{ p1: 'A', p2: 'B', role: 'base' }],
    segments: [
      { from: 'P', to: 'Q', role: 'given' },
      { from: 'M', to: 'A', role: 'aux', dashed: true },
    ],
  },

  'Theory.Core.Diagram::DiffSide.trans_diffSide\'': {
    caption: 'If DiffSide P Q A B and DiffSide P R A B, then SameSide Q R A B.',
    points: {
      A: pt(0, 0, [-14, 0], 'base'),
      B: pt(5, 0, [14, 0], 'base'),
      P: pt(2.4, -1.6, [0, 16], 'given'),
      Q: pt(1.4, 1.5, [-14, -8], 'conclusion'),
      R: pt(3.7, 1.6, [14, -8], 'conclusion'),
    },
    lines: [{ p1: 'A', p2: 'B', role: 'base' }],
    halfPlanes: [{ p1: 'A', p2: 'B', side: 'left', role: 'conclusion' }],
    segments: [
      { from: 'P', to: 'Q', role: 'given', dashed: true },
      { from: 'P', to: 'R', role: 'given', dashed: true },
    ],
  },

  'Theory.Core.Diagram::DiffSide.trans_sameSide': {
    caption: 'If DiffSide P Q A B and SameSide Q R A B, then DiffSide P R A B.',
    points: {
      A: pt(0, 0, [-14, 0], 'base'),
      B: pt(5, 0, [14, 0], 'base'),
      P: pt(2.1, -1.6, [0, 16], 'given'),
      Q: pt(1.5, 1.5, [-14, -8], 'given'),
      R: pt(3.8, 1.4, [14, -8], 'conclusion'),
    },
    lines: [{ p1: 'A', p2: 'B', role: 'base' }],
    segments: [
      { from: 'P', to: 'Q', role: 'given', dashed: true },
      { from: 'P', to: 'R', role: 'conclusion' },
    ],
  },

  // ==================== Core.Quad (1) ====================
  'Theory.Core.Quad::inside_convex_quad_of_inside_convex_hull_quad': {
    caption: 'InsideConvexHull P {A,B,C,D} in a convex quad implies InsideConvexQuad P A B C D.',
    points: {
      A: pt(0.2, 0.2, [-14, 12], 'given'),
      B: pt(4.3, 0, [14, 12], 'given'),
      C: pt(4.9, 2.8, [14, -10], 'given'),
      D: pt(1.0, 3.1, [-14, -10], 'given'),
      P: pt(2.5, 1.5, [12, -10], 'conclusion'),
    },
    polygons: [{ vertices: ['A', 'B', 'C', 'D'], role: 'conclusion', opacity: 0.14 }],
    segments: [
      { from: 'A', to: 'B', role: 'given' },
      { from: 'B', to: 'C', role: 'given' },
      { from: 'C', to: 'D', role: 'given' },
      { from: 'D', to: 'A', role: 'given' },
    ],
  },

  // ==================== Core.Triangle (12) ====================
  'Theory.Core.Triangle::inner_pos_of_acute': {
    caption: '∠PQR < 90° implies ⟨P − Q, R − Q⟩ > 0.',
    points: {
      Q: pt(0, 0, [-14, 10], 'base'),
      R: pt(4.2, 0, [14, 10], 'given'),
      P: pt(2.6, 2.7, [0, -14], 'given'),
    },
    segments: [
      { from: 'Q', to: 'P', role: 'given', arrow: true },
      { from: 'Q', to: 'R', role: 'given', arrow: true },
    ],
    angles: [{ a: 'R', vertex: 'Q', c: 'P', role: 'given', arcs: 1, label: '<90°' }],
    labels: [{ x: 2.8, y: 1.8, text: '⟨P−Q, R−Q⟩ > 0', role: 'conclusion' }],
  },

  'Theory.Core.Triangle::angle_eq_90_iff_inner_eq_zero': {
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
    labels: [{ x: 2.3, y: 1.8, text: '∠PQR = 90° ↔ ⟨P−Q, R−Q⟩ = 0', role: 'conclusion' }],
  },

  'Theory.Core.Triangle::Acute.rot': {
    caption: 'Cyclic rotation preserves acuteness: Acute A B C → Acute B C A.',
    points: {
      A: pt(0, 0, [-14, 10], 'given'),
      B: pt(1.8, 3.4, [0, -14], 'conclusion'),
      C: pt(4.8, 0, [14, 10], 'given'),
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'conclusion', opacity: 0.1 }],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion' },
      { from: 'B', to: 'C', role: 'conclusion' },
      { from: 'C', to: 'A', role: 'conclusion' },
    ],
    labels: [{ x: 2.4, y: 1.2, text: 'A→B→C→A', role: 'conclusion' }],
  },

  'Theory.Core.Triangle::Acute.swap23': {
    caption: 'Swapping two vertices preserves acuteness: Acute A B C → Acute A C B.',
    points: {
      A: pt(0, 0, [-14, 10], 'given'),
      B: pt(1.8, 3.4, [0, -14], 'conclusion'),
      C: pt(4.8, 0, [14, 10], 'conclusion'),
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'conclusion', opacity: 0.1 }],
    segments: [
      { from: 'A', to: 'B', role: 'given' },
      { from: 'B', to: 'C', role: 'conclusion' },
      { from: 'C', to: 'A', role: 'given' },
    ],
    labels: [{ x: 2.4, y: 1.2, text: 'B ↔ C', role: 'conclusion' }],
  },

  'Theory.Core.Triangle::Acute.ne_vertices': {
    caption: 'An acute triangle has three pairwise distinct vertices: A ≠ B, A ≠ C, B ≠ C.',
    points: {
      A: pt(0, 0, [-14, 10], 'conclusion'),
      B: pt(1.8, 3.4, [0, -14], 'conclusion'),
      C: pt(4.8, 0, [14, 10], 'conclusion'),
    },
    segments: [
      { from: 'A', to: 'B', role: 'given' },
      { from: 'B', to: 'C', role: 'given' },
      { from: 'C', to: 'A', role: 'given' },
    ],
  },

  'Theory.Core.Triangle::Acute.inner_B': {
    caption: 'In acute △ABC, ⟨A − B, C − B⟩ > 0.',
    points: {
      A: pt(0, 0, [-14, 10], 'given'),
      B: pt(1.8, 3.4, [0, -14], 'conclusion'),
      C: pt(4.8, 0, [14, 10], 'given'),
    },
    segments: [
      { from: 'B', to: 'A', role: 'conclusion', arrow: true },
      { from: 'B', to: 'C', role: 'conclusion', arrow: true },
      { from: 'A', to: 'C', role: 'base' },
    ],
    angles: [{ a: 'A', vertex: 'B', c: 'C', role: 'conclusion', arcs: 1 }],
  },

  'Theory.Core.Triangle::Acute.inner_C': {
    caption: 'In acute △ABC, ⟨B − C, A − C⟩ > 0.',
    points: {
      A: pt(0, 0, [-14, 10], 'given'),
      B: pt(1.8, 3.4, [0, -14], 'given'),
      C: pt(4.8, 0, [14, 10], 'conclusion'),
    },
    segments: [
      { from: 'C', to: 'B', role: 'conclusion', arrow: true },
      { from: 'C', to: 'A', role: 'conclusion', arrow: true },
      { from: 'A', to: 'B', role: 'base' },
    ],
    angles: [{ a: 'B', vertex: 'C', c: 'A', role: 'conclusion', arcs: 1 }],
  },

  'Theory.Core.Triangle::Acute.inner_A': {
    caption: 'In acute △ABC, ⟨C − A, B − A⟩ > 0.',
    points: {
      A: pt(0, 0, [-14, 10], 'conclusion'),
      B: pt(1.8, 3.4, [0, -14], 'given'),
      C: pt(4.8, 0, [14, 10], 'given'),
    },
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', arrow: true },
      { from: 'A', to: 'C', role: 'conclusion', arrow: true },
      { from: 'B', to: 'C', role: 'base' },
    ],
    angles: [{ a: 'C', vertex: 'A', c: 'B', role: 'conclusion', arcs: 1 }],
  },

  'Theory.Core.Triangle::Acute.foot_ne': {
    caption: 'In acute △ABC, the foot Q of B on AC is distinct from both A and C.',
    points: {
      A: pt(0, 0, [-14, 12], 'given'),
      B: pt(1.8, 3.6, [0, -14], 'given'),
      C: pt(5.0, 0, [14, 12], 'given'),
      Q: pt(1.8, 0, [0, 16], 'conclusion'),
    },
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'A', to: 'C', role: 'given' },
      { from: 'B', to: 'Q', role: 'conclusion' },
    ],
    angles: [{ a: 'C', vertex: 'Q', c: 'B', role: 'given', rightAngle: true }],
  },

  'Theory.Core.Triangle::Acute.orthocenter_ne': {
    caption: 'In acute △ABC, the orthocenter H lies strictly inside and differs from A, B, C.',
    points: {
      A: pt(0, 0, [-14, 12], 'given'),
      B: pt(1.8, 3.6, [0, -14], 'given'),
      C: pt(5.0, 0, [14, 12], 'given'),
      H: pt(1.8, 1.6, [14, -6], 'conclusion'),
      Q: pt(1.8, 0, [0, 14], 'aux', { label: '' }),
    },
    segments: [
      { from: 'A', to: 'B', role: 'given' },
      { from: 'B', to: 'C', role: 'given' },
      { from: 'C', to: 'A', role: 'given' },
      { from: 'B', to: 'Q', role: 'aux', dashed: true },
      { from: 'A', to: 'H', role: 'aux', dashed: true },
      { from: 'C', to: 'H', role: 'aux', dashed: true },
    ],
  },

  'Theory.Core.Triangle::Acute.inner_opp_side_orthocenter_pos': {
    caption: 'For acute △ABC with orthocenter H and W on segment BC, ⟨W − A, W − H⟩ > 0 (W outside diameter circle AH).',
    points: {
      A: pt(0, 0, [-14, 12], 'given'),
      B: pt(1.8, 3.6, [0, -14], 'given'),
      C: pt(5.0, 0, [14, 12], 'given'),
      H: pt(1.8, 1.6, [-14, -6], 'given'),
      M: pt(0.9, 0.8, [0, 0], 'aux', { hidden: true }),
      W: pt(3.2, 2.025, [14, -8], 'conclusion'),
    },
    circles: [{ center: 'M', through: 'A', role: 'aux', dashed: true }],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'given' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'W', to: 'A', role: 'conclusion' },
      { from: 'W', to: 'H', role: 'conclusion' },
    ],
    angles: [{ a: 'A', vertex: 'W', c: 'H', role: 'conclusion', arcs: 1, label: '<90°' }],
  },

  'Theory.Core.Triangle::coll_of_perp_same': {
    caption: 'If P−T, Q−T, R−T are all perpendicular to W−T (W ≠ T), then P, Q, R are collinear.',
    points: {
      T: pt(2.2, 0, [0, 16], 'given'),
      W: pt(2.2, 2.6, [0, -14], 'given'),
      P: pt(0.2, 0, [0, 16], 'conclusion'),
      Q: pt(1.2, 0, [0, 16], 'conclusion'),
      R: pt(4.3, 0, [0, 16], 'conclusion'),
    },
    lines: [{ p1: 'P', p2: 'R', role: 'conclusion' }],
    segments: [{ from: 'T', to: 'W', role: 'given' }],
    angles: [{ a: 'R', vertex: 'T', c: 'W', role: 'given', rightAngle: true }],
  },

  // ==================== Core.Transform (37) ====================
  'Theory.Core.Transform::translate': {
    caption: 'translate A dx dy = A + (dx, dy).',
    points: {
      A: pt(0.8, 0.8, [-14, 12], 'given'),
      Ap: pt(3.6, 2.3, [14, -10], 'conclusion', { label: "A'" }),
    },
    segments: [{ from: 'A', to: 'Ap', role: 'conclusion', arrow: true, label: '(dx, dy)' }],
  },

  'Theory.Core.Transform::translateX': {
    caption: 'translateX A k = translate A k 0 (horizontal shift by k).',
    points: {
      A: pt(0.8, 1.2, [0, 16], 'given'),
      Ap: pt(4.0, 1.2, [0, 16], 'conclusion', { label: "A'" }),
    },
    segments: [{ from: 'A', to: 'Ap', role: 'conclusion', arrow: true, label: '+k (x)' }],
  },

  'Theory.Core.Transform::translateY': {
    caption: 'translateY A k = translate A 0 k (vertical shift by k).',
    points: {
      A: pt(2.0, 0.4, [16, 4], 'given'),
      Ap: pt(2.0, 3.0, [16, -4], 'conclusion', { label: "A'" }),
    },
    segments: [{ from: 'A', to: 'Ap', role: 'conclusion', arrow: true, label: '+k (y)' }],
  },

  'Theory.Core.Transform::translate_apply_zero': {
    caption: 'x-coordinate of translate A dx dy is A₀ + dx.',
    points: {
      A: pt(0.8, 0.8, [-14, 12], 'given'),
      Ax: pt(3.6, 0.8, [14, 12], 'aux', { label: '(A₀+dx, A₁)' }),
      Ap: pt(3.6, 2.3, [14, -10], 'conclusion', { label: "A'" }),
    },
    segments: [
      { from: 'A', to: 'Ap', role: 'given', arrow: true },
      { from: 'A', to: 'Ax', role: 'conclusion', dashed: true, label: 'dx' },
      { from: 'Ax', to: 'Ap', role: 'aux', dashed: true },
    ],
  },

  'Theory.Core.Transform::translate_apply_one': {
    caption: 'y-coordinate of translate A dx dy is A₁ + dy.',
    points: {
      A: pt(0.8, 0.8, [-14, 12], 'given'),
      Ax: pt(3.6, 0.8, [12, 12], 'aux', { label: '' }),
      Ap: pt(3.6, 2.5, [14, -10], 'conclusion', { label: "A'" }),
    },
    segments: [
      { from: 'A', to: 'Ap', role: 'given', arrow: true },
      { from: 'A', to: 'Ax', role: 'aux', dashed: true },
      { from: 'Ax', to: 'Ap', role: 'conclusion', dashed: true, label: 'dy' },
    ],
  },

  'Theory.Core.Transform::translateX_apply_zero': {
    caption: 'x-coordinate of translateX A k is A₀ + k.',
    points: {
      A: pt(0.8, 1.0, [0, 16], 'given'),
      Ap: pt(3.8, 1.0, [0, 16], 'conclusion', { label: 'A₀+k' }),
    },
    segments: [{ from: 'A', to: 'Ap', role: 'conclusion', arrow: true, label: '+k' }],
  },

  'Theory.Core.Transform::translateX_apply_one': {
    caption: 'Horizontal translation preserves y-coordinate: (translateX A k)₁ = A₁.',
    points: {
      A: pt(0.8, 1.2, [0, -14], 'given'),
      Ap: pt(4.0, 1.2, [0, -14], 'conclusion', { label: "A'" }),
    },
    lines: [{ p1: 'A', p2: 'Ap', role: 'aux', dashed: true }],
    segments: [{ from: 'A', to: 'Ap', role: 'conclusion', arrow: true, label: 'y = A₁' }],
  },

  'Theory.Core.Transform::translateY_apply_zero': {
    caption: 'Vertical translation preserves x-coordinate: (translateY A k)₀ = A₀.',
    points: {
      A: pt(2.0, 0.4, [16, 4], 'given'),
      Ap: pt(2.0, 2.9, [16, -4], 'conclusion', { label: "A'" }),
    },
    lines: [{ p1: 'A', p2: 'Ap', role: 'aux', dashed: true }],
    segments: [{ from: 'A', to: 'Ap', role: 'conclusion', arrow: true, label: 'x = A₀' }],
  },

  'Theory.Core.Transform::translateY_apply_one': {
    caption: 'y-coordinate of translateY A k is A₁ + k.',
    points: {
      A: pt(2.0, 0.4, [16, 4], 'given'),
      Ap: pt(2.0, 3.0, [16, -4], 'conclusion', { label: 'A₁+k' }),
    },
    segments: [{ from: 'A', to: 'Ap', role: 'conclusion', arrow: true, label: '+k' }],
  },

  'Theory.Core.Transform::translate_zero': {
    caption: 'translate A 0 0 = A (zero translation is the identity).',
    points: {
      A: pt(2.0, 1.2, [0, -16], 'conclusion'),
    },
    labels: [{ x: 2.0, y: 0.4, text: 'translate A 0 0 = A', role: 'conclusion' }],
  },

  'Theory.Core.Transform::translateX_zero': {
    caption: 'translateX A 0 = A.',
    points: {
      A: pt(2.0, 1.2, [0, -16], 'conclusion'),
    },
    labels: [{ x: 2.0, y: 0.4, text: 'translateX A 0 = A', role: 'conclusion' }],
  },

  'Theory.Core.Transform::translateY_zero': {
    caption: 'translateY A 0 = A.',
    points: {
      A: pt(2.0, 1.2, [0, -16], 'conclusion'),
    },
    labels: [{ x: 2.0, y: 0.4, text: 'translateY A 0 = A', role: 'conclusion' }],
  },

  'Theory.Core.Transform::translate_add': {
    caption: 'Composing two translations adds their displacement vectors.',
    points: {
      A: pt(0.4, 0.5, [-14, 12], 'given'),
      A1: pt(2.3, 1.8, [0, -14], 'given', { label: 'A₁' }),
      A2: pt(4.6, 2.4, [14, -10], 'conclusion', { label: 'A₂' }),
    },
    segments: [
      { from: 'A', to: 'A1', role: 'given', arrow: true, label: 'v₁' },
      { from: 'A1', to: 'A2', role: 'given', arrow: true, label: 'v₂' },
      { from: 'A', to: 'A2', role: 'conclusion', arrow: true, label: 'v₁+v₂' },
    ],
  },

  'Theory.Core.Transform::translateX_add': {
    caption: 'translateX (translateX A k₁) k₂ = translateX A (k₁ + k₂).',
    points: {
      A: pt(0.4, 1.0, [0, 16], 'given'),
      A1: pt(2.3, 1.0, [0, 16], 'given', { label: 'A₁' }),
      A2: pt(4.6, 1.0, [0, 16], 'conclusion', { label: 'A₂' }),
    },
    segments: [
      { from: 'A', to: 'A1', role: 'given', arrow: true, label: 'k₁' },
      { from: 'A1', to: 'A2', role: 'given', arrow: true, label: 'k₂' },
    ],
    betweenBrackets: [{ from: 'A', mid: 'A1', to: 'A2', role: 'conclusion', offset: 22, label: 'k₁+k₂' }],
  },

  'Theory.Core.Transform::translateY_add': {
    caption: 'translateY (translateY A k₁) k₂ = translateY A (k₁ + k₂).',
    points: {
      A: pt(1.8, 0.2, [16, 4], 'given'),
      A1: pt(1.8, 1.6, [16, 0], 'given', { label: 'A₁' }),
      A2: pt(1.8, 3.3, [16, -4], 'conclusion', { label: 'A₂' }),
    },
    segments: [
      { from: 'A', to: 'A1', role: 'given', arrow: true, label: 'k₁' },
      { from: 'A1', to: 'A2', role: 'given', arrow: true, label: 'k₂' },
    ],
  },

  'Theory.Core.Transform::dist_translate': {
    caption: 'Translation is an isometry: dist (translate A v) (translate B v) = dist A B.',
    points: {
      A: pt(0.4, 0.6, [-14, 12], 'given'),
      B: pt(2.2, 2.2, [-14, -10], 'given'),
      Ap: pt(2.8, 1.1, [14, 12], 'conclusion', { label: "A'" }),
      Bp: pt(4.6, 2.7, [14, -10], 'conclusion', { label: "B'" }),
    },
    segments: [
      { from: 'A', to: 'B', role: 'given', ticks: 1 },
      { from: 'Ap', to: 'Bp', role: 'conclusion', ticks: 1 },
      { from: 'A', to: 'Ap', role: 'aux', dashed: true, arrow: true },
      { from: 'B', to: 'Bp', role: 'aux', dashed: true, arrow: true },
    ],
  },

  'Theory.Core.Transform::dist_translateX_self': {
    caption: 'dist (translateX A k) A = |k|.',
    points: {
      A: pt(0.8, 1.0, [0, 16], 'given'),
      Ap: pt(4.0, 1.0, [0, 16], 'conclusion', { label: "A'" }),
    },
    segments: [{ from: 'A', to: 'Ap', role: 'conclusion', label: '|k|' }],
  },

  'Theory.Core.Transform::dist_translateY_self': {
    caption: 'dist (translateY A k) A = |k|.',
    points: {
      A: pt(2.0, 0.4, [16, 4], 'given'),
      Ap: pt(2.0, 3.0, [16, -4], 'conclusion', { label: "A'" }),
    },
    segments: [{ from: 'A', to: 'Ap', role: 'conclusion', label: '|k|' }],
  },

  'Theory.Core.Transform::sbtw_mirror_of_ne': {
    caption: 'If X ≠ O, then O lies strictly between X and mirror O X.',
    points: {
      X: pt(0.4, 0.6, [-12, 14], 'given'),
      O: pt(2.4, 1.4, [0, -14], 'given'),
      Xm: pt(4.4, 2.2, [14, -10], 'conclusion', { label: "X'" }),
    },
    segments: [
      { from: 'X', to: 'O', role: 'given', ticks: 1 },
      { from: 'O', to: 'Xm', role: 'conclusion', ticks: 1 },
    ],
    betweenBrackets: [{ from: 'X', mid: 'O', to: 'Xm', role: 'conclusion', offset: -20, label: 'Sbtw' }],
  },

  'Theory.Core.Transform::rayPoint_sub': {
    caption: 'rayPoint O θ r − O = r · (cos θ, sin θ).',
    points: {
      O: pt(0.6, 0.6, [-14, 12], 'given'),
      X: pt(4.2, 0.6, [12, 12], 'aux', { label: '' }),
      P: pt(0.6 + 3.0 * Math.cos(0.65), 0.6 + 3.0 * Math.sin(0.65), [14, -8], 'conclusion'),
    },
    rays: [{ from: 'O', through: 'X', role: 'aux', dashed: true }],
    segments: [{ from: 'O', to: 'P', role: 'conclusion', arrow: true, label: 'r' }],
    angles: [{ a: 'X', vertex: 'O', c: 'P', role: 'given', arcs: 1, label: 'θ' }],
  },

  'Theory.Core.Transform::rayPoint_norm': {
    caption: 'For r > 0, ‖rayPoint O θ r − O‖ = r.',
    points: {
      O: pt(0.8, 0.6, [-14, 12], 'given'),
      P: pt(0.8 + 3.2 * Math.cos(0.55), 0.6 + 3.2 * Math.sin(0.55), [14, -8], 'conclusion'),
    },
    segments: [{ from: 'O', to: 'P', role: 'conclusion', label: 'r' }],
  },

  'Theory.Core.Transform::rayPoint_ne_origin': {
    caption: 'For r > 0, rayPoint O θ r ≠ O.',
    points: {
      O: pt(0.8, 0.8, [-14, 12], 'given'),
      P: pt(3.6, 2.2, [14, -8], 'conclusion'),
    },
    segments: [{ from: 'O', to: 'P', role: 'conclusion', label: 'r > 0' }],
  },

  'Theory.Core.Transform::rayPoint_inner': {
    caption: '⟨rayPoint O θ₁ r₁ − O, rayPoint O θ₂ r₂ − O⟩ = r₁ r₂ cos(θ₂ − θ₁).',
    points: {
      O: pt(0.6, 0.6, [-14, 12], 'base'),
      P1: pt(0.6 + 3.2 * Math.cos(0.3), 0.6 + 3.2 * Math.sin(0.3), [14, 4], 'given', { label: 'P₁' }),
      P2: pt(0.6 + 2.8 * Math.cos(1.15), 0.6 + 2.8 * Math.sin(1.15), [0, -14], 'given', { label: 'P₂' }),
    },
    segments: [
      { from: 'O', to: 'P1', role: 'given', arrow: true, label: 'r₁' },
      { from: 'O', to: 'P2', role: 'given', arrow: true, label: 'r₂' },
    ],
    angles: [{ a: 'P1', vertex: 'O', c: 'P2', role: 'conclusion', arcs: 1, label: 'θ₂−θ₁' }],
  },

  'Theory.Core.Transform::rayPoint_cross2': {
    caption: 'cross2(rayPoint O θ₁ r₁ − O, rayPoint O θ₂ r₂ − O) = r₁ r₂ sin(θ₂ − θ₁).',
    points: {
      O: pt(0.6, 0.6, [-14, 12], 'base'),
      P1: pt(0.6 + 3.2 * Math.cos(0.25), 0.6 + 3.2 * Math.sin(0.25), [14, 4], 'given', { label: 'P₁' }),
      P2: pt(0.6 + 2.7 * Math.cos(1.2), 0.6 + 2.7 * Math.sin(1.2), [0, -14], 'given', { label: 'P₂' }),
    },
    polygons: [{ vertices: ['O', 'P1', 'P2'], role: 'conclusion', opacity: 0.14 }],
    segments: [
      { from: 'O', to: 'P1', role: 'given', arrow: true },
      { from: 'O', to: 'P2', role: 'given', arrow: true },
    ],
    angles: [{ a: 'P1', vertex: 'O', c: 'P2', role: 'conclusion', arcs: 1, label: 'θ₂−θ₁' }],
  },

  'Theory.Core.Transform::rayPoint_angle_of_le_pi': {
    caption: 'If 0 ≤ θ₂ − θ₁ ≤ π and r₁, r₂ > 0, then ∠P₁OP₂ = θ₂ − θ₁.',
    points: {
      O: pt(0.8, 0.6, [-14, 12], 'base'),
      P1: pt(0.8 + 3.1 * Math.cos(0.25), 0.6 + 3.1 * Math.sin(0.25), [14, 4], 'given', { label: 'P₁' }),
      P2: pt(0.8 + 2.8 * Math.cos(1.35), 0.6 + 2.8 * Math.sin(1.35), [-6, -14], 'given', { label: 'P₂' }),
    },
    segments: [
      { from: 'O', to: 'P1', role: 'given' },
      { from: 'O', to: 'P2', role: 'given' },
    ],
    angles: [{ a: 'P1', vertex: 'O', c: 'P2', role: 'conclusion', arcs: 1, label: 'θ₂−θ₁' }],
  },

  'Theory.Core.Transform::rayPoint_add_two_pi': {
    caption: 'rayPoint O (θ + 2π) r = rayPoint O θ r (full-turn periodicity).',
    points: {
      O: pt(0, 0, [-14, 12], 'base'),
      P: pt(2.2 * Math.cos(0.6), 2.2 * Math.sin(0.6), [14, -8], 'conclusion'),
    },
    circles: [{ center: 'O', through: 'P', role: 'aux', dashed: true }],
    segments: [{ from: 'O', to: 'P', role: 'conclusion', label: 'θ + 2π' }],
  },

  'Theory.Core.Transform::rayPoint_add_pi': {
    caption: 'rayPoint O (θ + π) r = mirror O (rayPoint O θ r).',
    points: {
      O: pt(0, 0, [0, -14], 'base'),
      P: pt(2.2 * Math.cos(0.45), 2.2 * Math.sin(0.45), [14, -6], 'given'),
      Pm: pt(-2.2 * Math.cos(0.45), -2.2 * Math.sin(0.45), [-16, 8], 'conclusion', { label: "P'" }),
    },
    circles: [{ center: 'O', through: 'P', role: 'aux', dashed: true }],
    segments: [
      { from: 'O', to: 'P', role: 'given', ticks: 1 },
      { from: 'O', to: 'Pm', role: 'conclusion', ticks: 1 },
    ],
  },

  'Theory.Core.Transform::rayPoint_sub_pi': {
    caption: 'rayPoint O (θ − π) r = mirror O (rayPoint O θ r).',
    points: {
      O: pt(0, 0, [0, -14], 'base'),
      P: pt(2.2 * Math.cos(0.55), 2.2 * Math.sin(0.55), [14, -6], 'given'),
      Pm: pt(-2.2 * Math.cos(0.55), -2.2 * Math.sin(0.55), [-16, 8], 'conclusion', { label: "P'" }),
    },
    circles: [{ center: 'O', through: 'P', role: 'aux', dashed: true }],
    segments: [
      { from: 'O', to: 'P', role: 'given', ticks: 1 },
      { from: 'O', to: 'Pm', role: 'conclusion', ticks: 1 },
    ],
  },

  'Theory.Core.Transform::rotatePoint': {
    caption: 'rotatePoint O A θ rotates A counterclockwise by angle θ around center O.',
    points: {
      O: pt(0, 0, [-14, 12], 'given'),
      A: pt(2.4, 0.3, [14, 6], 'given'),
      Ap: pt(...rot(0, 0, 2.4, 0.3, 65), [8, -14], 'conclusion', { label: "A'" }),
    },
    circles: [{ center: 'O', through: 'A', role: 'aux', dashed: true }],
    segments: [
      { from: 'O', to: 'A', role: 'given', ticks: 1 },
      { from: 'O', to: 'Ap', role: 'conclusion', ticks: 1 },
    ],
    angles: [{ a: 'A', vertex: 'O', c: 'Ap', role: 'conclusion', arcs: 1, label: 'θ' }],
  },

  'Theory.Core.Transform::rotatePoint_apply_zero': {
    caption: 'x-coordinate formula for rotating A by θ about O.',
    points: {
      O: pt(0, 0, [-14, 12], 'given'),
      A: pt(2.4, 0.2, [14, 6], 'given'),
      Ap: pt(...rot(0, 0, 2.4, 0.2, 60), [10, -14], 'conclusion', { label: "A'" }),
    },
    circles: [{ center: 'O', through: 'A', role: 'aux', dashed: true }],
    segments: [
      { from: 'O', to: 'A', role: 'given' },
      { from: 'O', to: 'Ap', role: 'conclusion' },
    ],
    angles: [{ a: 'A', vertex: 'O', c: 'Ap', role: 'given', arcs: 1, label: 'θ' }],
  },

  'Theory.Core.Transform::rotatePoint_apply_one': {
    caption: 'y-coordinate formula for rotating A by θ about O.',
    points: {
      O: pt(0, 0, [-14, 12], 'given'),
      A: pt(2.4, 0.2, [14, 6], 'given'),
      Ap: pt(...rot(0, 0, 2.4, 0.2, 60), [10, -14], 'conclusion', { label: "A'" }),
    },
    circles: [{ center: 'O', through: 'A', role: 'aux', dashed: true }],
    segments: [
      { from: 'O', to: 'A', role: 'given' },
      { from: 'O', to: 'Ap', role: 'conclusion' },
    ],
    angles: [{ a: 'A', vertex: 'O', c: 'Ap', role: 'given', arcs: 1, label: 'θ' }],
  },

  'Theory.Core.Transform::rotatePoint_zero': {
    caption: 'rotatePoint O A 0 = A (zero rotation is the identity).',
    points: {
      O: pt(0, 0, [-14, 12], 'given'),
      A: pt(2.6, 0.8, [14, -6], 'conclusion'),
    },
    segments: [{ from: 'O', to: 'A', role: 'conclusion', label: 'θ = 0' }],
  },

  'Theory.Core.Transform::rotatePoint_self': {
    caption: 'rotatePoint O O θ = O (the center of rotation is a fixed point).',
    points: {
      O: pt(0, 0, [0, -16], 'conclusion'),
    },
    circles: [{ center: 'O', radius: 1.4, role: 'aux', dashed: true }],
    labels: [{ x: 0, y: -1.8, text: 'rotatePoint O O θ = O', role: 'conclusion' }],
  },

  'Theory.Core.Transform::rotatePoint_pi': {
    caption: 'rotatePoint O A π = mirror O A (half-turn equals central reflection).',
    points: {
      O: pt(0, 0, [0, -14], 'given'),
      A: pt(2.3, 0.8, [14, -6], 'given'),
      Ap: pt(-2.3, -0.8, [-16, 8], 'conclusion', { label: "A'" }),
    },
    circles: [{ center: 'O', through: 'A', role: 'aux', dashed: true }],
    segments: [
      { from: 'O', to: 'A', role: 'given', ticks: 1 },
      { from: 'O', to: 'Ap', role: 'conclusion', ticks: 1 },
    ],
    labels: [{ x: 0, y: 2.5, text: 'θ = π → mirror O A', role: 'conclusion' }],
  },

  'Theory.Core.Transform::rotatePoint_add': {
    caption: 'Composing two rotations about O adds their angles: θ₁ + θ₂.',
    points: {
      O: pt(0, 0, [-14, 12], 'given'),
      A: pt(2.4, 0, [14, 4], 'given'),
      A1: pt(...rot(0, 0, 2.4, 0, 42), [14, -8], 'given', { label: 'A₁' }),
      A2: pt(...rot(0, 0, 2.4, 0, 105), [-8, -14], 'conclusion', { label: 'A₂' }),
    },
    circles: [{ center: 'O', through: 'A', role: 'aux', dashed: true }],
    segments: [
      { from: 'O', to: 'A', role: 'given' },
      { from: 'O', to: 'A1', role: 'given' },
      { from: 'O', to: 'A2', role: 'conclusion' },
    ],
    angles: [
      { a: 'A', vertex: 'O', c: 'A1', role: 'given', arcs: 1, label: 'θ₁', radius: 24 },
      { a: 'A1', vertex: 'O', c: 'A2', role: 'conclusion', arcs: 2, label: 'θ₂', radius: 30 },
    ],
  },

  'Theory.Core.Transform::dist_rotatePoint': {
    caption: 'Rotation is an isometry: dist (rotatePoint O A θ) (rotatePoint O B θ) = dist A B.',
    points: {
      O: pt(0, 0, [-14, 12], 'base'),
      A: pt(2.5, 0.2, [14, 6], 'given'),
      B: pt(1.8, 1.4, [12, -8], 'given'),
      Ap: pt(...rot(0, 0, 2.5, 0.2, 75), [10, -12], 'conclusion', { label: "A'" }),
      Bp: pt(...rot(0, 0, 1.8, 1.4, 75), [-14, -8], 'conclusion', { label: "B'" }),
    },
    segments: [
      { from: 'A', to: 'B', role: 'given', ticks: 1 },
      { from: 'Ap', to: 'Bp', role: 'conclusion', ticks: 1 },
      { from: 'O', to: 'A', role: 'aux', dashed: true },
      { from: 'O', to: 'Ap', role: 'aux', dashed: true },
    ],
  },

  'Theory.Core.Transform::dist_center_rotatePoint': {
    caption: 'Rotation preserves distance to the center: dist O (rotatePoint O A θ) = dist O A.',
    points: {
      O: pt(0, 0, [-14, 12], 'given'),
      A: pt(2.4, 0.2, [14, 6], 'given'),
      Ap: pt(...rot(0, 0, 2.4, 0.2, 72), [8, -14], 'conclusion', { label: "A'" }),
    },
    circles: [{ center: 'O', through: 'A', role: 'aux', dashed: true }],
    segments: [
      { from: 'O', to: 'A', role: 'given', ticks: 1 },
      { from: 'O', to: 'Ap', role: 'conclusion', ticks: 1 },
    ],
  },
};

fs.writeFileSync(outPath, JSON.stringify(diagrams, null, 2) + '\n', 'utf8');
console.log(`Wrote ${Object.keys(diagrams).length} diagrams -> ${outPath}`);
