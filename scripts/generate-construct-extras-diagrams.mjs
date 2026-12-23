import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outPath = path.resolve(__dirname, '..', 'src', 'data', 'diagrams', 'constructExtras.json');

const pt = (x, y, labelOffset = [0, -14], role = 'base', extra = {}) => ({
  x: Number(x.toFixed(3)),
  y: Number(y.toFixed(3)),
  labelOffset,
  role,
  ...extra,
});

// Circumcircle helper: O(0,0), R=2.2
const onCirc = (r, deg, ox = 0, oy = 0) => [
  ox + r * Math.cos((deg * Math.PI) / 180),
  oy + r * Math.sin((deg * Math.PI) / 180),
];

// Acute triangle A(0,0), B(1.8,3.6), C(5,0) with orthocenter H(1.8,1.6)
// Midpoint of AH is M(0.9, 0.8), radius = sqrt(0.81+0.64) = sqrt(1.45)
// Foot Q_B of B on AC is (1.8, 0) -> dist to M = sqrt(0.81+0.64) = sqrt(1.45) (EXACT!)
// Foot Q_C of C on AB: line AB is y=2x, perp from C(5,0) is x+2y=5 -> 5x=5 -> x=1, y=2!
// Check dist(Q_C(1,2), M(0.9,0.8)) = sqrt(0.01 + 1.44) = sqrt(1.45) (EXACT!!)

const diagrams = {
  // ==================== Construct.Line (1) ====================
  'Theory.Construct.Line::Construct.nonCollinear_of_mem_sides': {
    caption: 'If P, Q, R are non-collinear and X ∈ P—Q (X ≠ P), Y ∈ P—R (Y ≠ P), then P, X, Y are non-collinear.',
    points: {
      P: pt(0, 0, [-14, 12], 'given'),
      Q: pt(4.6, 0.4, [14, 10], 'given'),
      R: pt(1.5, 3.3, [0, -14], 'given'),
      X: pt(2.76, 0.24, [0, 16], 'conclusion'),
      Y: pt(0.9, 1.98, [-16, -6], 'conclusion'),
    },
    polygons: [{ vertices: ['P', 'X', 'Y'], role: 'conclusion', opacity: 0.14 }],
    lines: [
      { p1: 'P', p2: 'Q', role: 'given' },
      { p1: 'P', p2: 'R', role: 'given' },
    ],
    segments: [{ from: 'X', to: 'Y', role: 'conclusion', dashed: true }],
  },

  // ==================== Construct.Circle (16) ====================
  'Theory.Construct.Circle::Construct.IsDiameter': {
    caption: 'IsDiameter A B Ω: A, B ∈ Ω and Ω.center is the midpoint of AB.',
    points: {
      O: pt(0, 0, [0, -14], 'conclusion'),
      A: pt(-2.2, 0, [-14, 4], 'given'),
      B: pt(2.2, 0, [14, 4], 'given'),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    segments: [
      { from: 'A', to: 'O', role: 'conclusion', ticks: 1 },
      { from: 'O', to: 'B', role: 'conclusion', ticks: 1 },
    ],
  },

  'Theory.Construct.Circle::Construct.diamCircle': {
    caption: 'diamCircle A B: the circle centered at midpoint(A, B) with diameter AB.',
    points: {
      A: pt(-2.1, -0.4, [-14, 10], 'given'),
      B: pt(2.1, 0.4, [14, -8], 'given'),
      M: pt(0, 0, [0, -14], 'conclusion'),
    },
    circles: [{ center: 'M', through: 'A', role: 'conclusion' }],
    segments: [{ from: 'A', to: 'B', role: 'given' }],
  },

  'Theory.Construct.Circle::Construct.mem_diamCircle_iff': {
    caption: 'P ∈ diamCircle A B ↔ ⟨P − A, P − B⟩ = 0 (Thales theorem characterization).',
    points: {
      A: pt(-2.2, 0, [-14, 6], 'given'),
      B: pt(2.2, 0, [14, 6], 'given'),
      M: pt(0, 0, [0, 15], 'aux'),
      P: pt(...onCirc(2.2, 118), [-8, -14], 'conclusion'),
    },
    circles: [{ center: 'M', through: 'A', role: 'given' }],
    segments: [
      { from: 'A', to: 'B', role: 'given' },
      { from: 'P', to: 'A', role: 'conclusion' },
      { from: 'P', to: 'B', role: 'conclusion' },
    ],
    angles: [{ a: 'A', vertex: 'P', c: 'B', role: 'conclusion', rightAngle: true }],
  },

  'Theory.Construct.Circle::Construct.isDiameter_diamCircle': {
    caption: 'For A ≠ B, AB is a diameter of diamCircle A B.',
    points: {
      A: pt(-2.1, 0, [-14, 4], 'given'),
      B: pt(2.1, 0, [14, 4], 'given'),
      M: pt(0, 0, [0, -14], 'conclusion'),
    },
    circles: [{ center: 'M', through: 'A', role: 'conclusion' }],
    segments: [
      { from: 'A', to: 'M', role: 'conclusion', ticks: 1 },
      { from: 'M', to: 'B', role: 'conclusion', ticks: 1 },
    ],
  },

  'Theory.Construct.Circle::Construct.foot_B_mem_diamCircle_orthocenter': {
    caption: 'If H is the orthocenter of △ABC and Q is the foot of B on AC, then Q ∈ diamCircle A H.',
    points: {
      A: pt(0, 0, [-14, 12], 'given'),
      B: pt(1.8, 3.6, [0, -14], 'given'),
      C: pt(5.0, 0, [14, 12], 'given'),
      H: pt(1.8, 1.6, [14, -8], 'given'),
      M: pt(0.9, 0.8, [0, 0], 'aux', { hidden: true }),
      Q: pt(1.8, 0, [0, 16], 'conclusion'),
    },
    circles: [{ center: 'M', through: 'A', role: 'conclusion' }],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'A', to: 'C', role: 'base' },
      { from: 'B', to: 'Q', role: 'given' },
      { from: 'A', to: 'H', role: 'given', dashed: true },
    ],
    angles: [{ a: 'A', vertex: 'Q', c: 'H', role: 'conclusion', rightAngle: true }],
  },

  'Theory.Construct.Circle::Construct.foot_C_mem_diamCircle_orthocenter': {
    caption: 'If H is the orthocenter of △ABC and Q is the foot of C on AB, then Q ∈ diamCircle A H.',
    points: {
      A: pt(0, 0, [-14, 12], 'given'),
      B: pt(1.8, 3.6, [0, -14], 'given'),
      C: pt(5.0, 0, [14, 12], 'given'),
      H: pt(1.8, 1.6, [14, -4], 'given'),
      M: pt(0.9, 0.8, [0, 0], 'aux', { hidden: true }),
      Q: pt(1.0, 2.0, [-16, -6], 'conclusion'),
    },
    circles: [{ center: 'M', through: 'A', role: 'conclusion' }],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'A', to: 'C', role: 'base' },
      { from: 'C', to: 'Q', role: 'given' },
      { from: 'A', to: 'H', role: 'given', dashed: true },
    ],
    angles: [{ a: 'A', vertex: 'Q', c: 'H', role: 'conclusion', rightAngle: true }],
  },

  'Theory.Construct.Circle::Construct.Circle.concyclic_of_subset': {
    caption: 'Any set S of points lying on a Circle C is Concyclic.',
    points: {
      O: pt(0, 0, [10, 12], 'aux'),
      A: pt(...onCirc(2.1, 30), [14, -6], 'conclusion'),
      B: pt(...onCirc(2.1, 115), [-8, -14], 'conclusion'),
      C: pt(...onCirc(2.1, 205), [-14, 8], 'conclusion'),
      D: pt(...onCirc(2.1, 305), [12, 12], 'conclusion'),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
  },

  'Theory.Construct.Circle::Construct.circumcircle': {
    caption: 'circumcircle A B C: circle centered at circumcenter A B C passing through A, B, C.',
    points: {
      O: pt(0, 0, [12, 10], 'conclusion'),
      A: pt(...onCirc(2.2, 100), [0, -14], 'given'),
      B: pt(...onCirc(2.2, 215), [-14, 10], 'given'),
      C: pt(...onCirc(2.2, 330), [14, 10], 'given'),
    },
    circles: [{ center: 'O', through: 'A', role: 'conclusion' }],
    segments: [
      { from: 'A', to: 'B', role: 'given' },
      { from: 'B', to: 'C', role: 'given' },
      { from: 'C', to: 'A', role: 'given' },
    ],
  },

  'Theory.Construct.Circle::Construct.circumcircle_center': {
    caption: '(circumcircle A B C).center = circumcenter A B C.',
    points: {
      O: pt(0, 0, [12, 10], 'conclusion'),
      A: pt(...onCirc(2.2, 95), [0, -14], 'given'),
      B: pt(...onCirc(2.2, 215), [-14, 10], 'given'),
      C: pt(...onCirc(2.2, 330), [14, 10], 'given'),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    segments: [
      { from: 'O', to: 'A', role: 'aux', dashed: true, ticks: 1 },
      { from: 'O', to: 'B', role: 'aux', dashed: true, ticks: 1 },
      { from: 'O', to: 'C', role: 'aux', dashed: true, ticks: 1 },
    ],
  },

  'Theory.Construct.Circle::Construct.circumcircle_radius': {
    caption: '(circumcircle A B C).radius = dist (circumcenter A B C) A.',
    points: {
      O: pt(0, 0, [-14, 10], 'given'),
      A: pt(...onCirc(2.2, 55), [12, -10], 'given'),
      B: pt(...onCirc(2.2, 195), [-14, 6], 'base'),
      C: pt(...onCirc(2.2, 315), [14, 10], 'base'),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    segments: [{ from: 'O', to: 'A', role: 'conclusion', label: 'R' }],
  },

  'Theory.Construct.Circle::Construct.mem_circumcircle_left': {
    caption: 'For non-collinear A, B, C, vertex A lies on circumcircle A B C.',
    points: {
      O: pt(0, 0, [10, 12], 'aux'),
      A: pt(...onCirc(2.1, 100), [0, -14], 'conclusion'),
      B: pt(...onCirc(2.1, 215), [-14, 10], 'given'),
      C: pt(...onCirc(2.1, 330), [14, 10], 'given'),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
    ],
  },

  'Theory.Construct.Circle::Construct.mem_circumcircle_mid': {
    caption: 'For non-collinear A, B, C, vertex B lies on circumcircle A B C.',
    points: {
      O: pt(0, 0, [10, 12], 'aux'),
      A: pt(...onCirc(2.1, 100), [0, -14], 'given'),
      B: pt(...onCirc(2.1, 215), [-14, 10], 'conclusion'),
      C: pt(...onCirc(2.1, 330), [14, 10], 'given'),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
    ],
  },

  'Theory.Construct.Circle::Construct.mem_circumcircle_right': {
    caption: 'For non-collinear A, B, C, vertex C lies on circumcircle A B C.',
    points: {
      O: pt(0, 0, [10, 12], 'aux'),
      A: pt(...onCirc(2.1, 100), [0, -14], 'given'),
      B: pt(...onCirc(2.1, 215), [-14, 10], 'given'),
      C: pt(...onCirc(2.1, 330), [14, 10], 'conclusion'),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
    ],
  },

  'Theory.Construct.Circle::Construct.eq_circumcircle_of_mem': {
    caption: 'Uniqueness: any circle Ω passing through non-collinear A, B, C equals circumcircle A B C.',
    points: {
      O: pt(0, 0, [12, 10], 'conclusion'),
      A: pt(...onCirc(2.2, 95), [0, -14], 'given'),
      B: pt(...onCirc(2.2, 215), [-14, 10], 'given'),
      C: pt(...onCirc(2.2, 330), [14, 10], 'given'),
    },
    circles: [{ center: 'O', through: 'A', role: 'conclusion' }],
    labels: [{ x: 0, y: -2.6, text: 'Ω = circumcircle A B C', role: 'conclusion' }],
  },

  'Theory.Construct.Circle::Construct.Circle.nonCollinear_of_mem': {
    caption: 'Three distinct points A, B, C on a circle Ω are NonCollinear.',
    points: {
      O: pt(0, 0, [10, 12], 'aux'),
      A: pt(...onCirc(2.1, 80), [8, -14], 'given'),
      B: pt(...onCirc(2.1, 200), [-14, 8], 'given'),
      C: pt(...onCirc(2.1, 325), [14, 10], 'given'),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'conclusion', opacity: 0.14 }],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion' },
      { from: 'B', to: 'C', role: 'conclusion' },
      { from: 'C', to: 'A', role: 'conclusion' },
    ],
  },

  'Theory.Construct.Circle::Construct.Circle.not_coll_of_mem': {
    caption: 'Three distinct points A, B, C on a circle Ω are not collinear (¬ Coll A B C).',
    points: {
      O: pt(0, 0, [10, 12], 'aux'),
      A: pt(...onCirc(2.1, 75), [8, -14], 'given'),
      B: pt(...onCirc(2.1, 195), [-14, 8], 'given'),
      C: pt(...onCirc(2.1, 320), [14, 10], 'given'),
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'conclusion', opacity: 0.12 }],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion' },
      { from: 'B', to: 'C', role: 'conclusion' },
      { from: 'C', to: 'A', role: 'conclusion' },
    ],
  },

  // ==================== Construct.Tangent (13) ====================
  'Theory.Construct.Tangent::Construct.TangentAt': {
    caption: 'TangentAt L C P: P is the unique intersection point of line L and circle C.',
    points: {
      O: pt(0, 0, [0, 15], 'given'),
      P: pt(0, 2.0, [0, -15], 'conclusion'),
      L1: pt(-2.8, 2.0, [0, 0], 'aux', { hidden: true }),
      L2: pt(2.8, 2.0, [0, 0], 'aux', { hidden: true }),
    },
    circles: [{ center: 'O', through: 'P', role: 'given' }],
    lines: [{ p1: 'L1', p2: 'L2', role: 'conclusion', label: 'L' }],
  },

  'Theory.Construct.Tangent::Construct.IsTangent': {
    caption: 'IsTangent L C: line L is tangent to circle C at some unique point P.',
    points: {
      O: pt(0, 0, [0, 15], 'given'),
      P: pt(0, 2.0, [0, -15], 'conclusion'),
      L1: pt(-2.8, 2.0, [0, 0], 'aux', { hidden: true }),
      L2: pt(2.8, 2.0, [0, 0], 'aux', { hidden: true }),
    },
    circles: [{ center: 'O', through: 'P', role: 'given' }],
    lines: [{ p1: 'L1', p2: 'L2', role: 'conclusion', label: 'L' }],
  },

  'Theory.Construct.Tangent::Construct.TangentAt.isTangent': {
    caption: 'TangentAt L C P implies IsTangent L C.',
    points: {
      O: pt(0, 0, [0, 15], 'given'),
      P: pt(0, 2.0, [0, -15], 'given'),
      L1: pt(-2.8, 2.0, [0, 0], 'aux', { hidden: true }),
      L2: pt(2.8, 2.0, [0, 0], 'aux', { hidden: true }),
    },
    circles: [{ center: 'O', through: 'P', role: 'given' }],
    lines: [{ p1: 'L1', p2: 'L2', role: 'conclusion', label: 'L' }],
  },

  'Theory.Construct.Tangent::Construct.isTangent_iff_exists_unique': {
    caption: 'IsTangent L C ↔ ∃! P, P ∈ L ∧ P ∈ C.',
    points: {
      O: pt(0, 0, [0, 15], 'given'),
      P: pt(0, 2.0, [0, -15], 'conclusion'),
      L1: pt(-2.8, 2.0, [0, 0], 'aux', { hidden: true }),
      L2: pt(2.8, 2.0, [0, 0], 'aux', { hidden: true }),
    },
    circles: [{ center: 'O', through: 'P', role: 'given' }],
    lines: [{ p1: 'L1', p2: 'L2', role: 'conclusion' }],
    labels: [{ x: 1.9, y: 2.5, text: '∃! P ∈ L ∩ C', role: 'conclusion' }],
  },

  'Theory.Construct.Tangent::Construct.isTangent_iff_exists_perp': {
    caption: 'IsTangent L C ↔ ∃ P ∈ L ∩ C with L ⟂ line(O, P).',
    points: {
      O: pt(0, 0, [0, 15], 'given'),
      P: pt(0, 2.0, [-12, -14], 'conclusion'),
      L1: pt(-2.8, 2.0, [0, 0], 'aux', { hidden: true }),
      L2: pt(2.8, 2.0, [0, 0], 'aux', { hidden: true }),
    },
    circles: [{ center: 'O', through: 'P', role: 'given' }],
    lines: [{ p1: 'L1', p2: 'L2', role: 'conclusion' }],
    segments: [{ from: 'O', to: 'P', role: 'conclusion' }],
    angles: [{ a: 'L2', vertex: 'P', c: 'O', role: 'conclusion', rightAngle: true }],
  },

  'Theory.Construct.Tangent::Construct.IsTangent.tangentAt_of_mem': {
    caption: 'If IsTangent L C and P ∈ L ∩ C, then TangentAt L C P.',
    points: {
      O: pt(0, 0, [0, 15], 'given'),
      P: pt(0, 2.0, [0, -15], 'conclusion'),
      L1: pt(-2.8, 2.0, [0, 0], 'aux', { hidden: true }),
      L2: pt(2.8, 2.0, [0, 0], 'aux', { hidden: true }),
    },
    circles: [{ center: 'O', through: 'P', role: 'given' }],
    lines: [{ p1: 'L1', p2: 'L2', role: 'given' }],
  },

  'Theory.Construct.Tangent::Construct.IsTangent.eq_of_mem': {
    caption: 'If P, Q ∈ L ∩ C for a tangent line L, then P = Q.',
    points: {
      O: pt(0, 0, [0, 15], 'given'),
      P: pt(0, 2.0, [0, -15], 'conclusion', { label: 'P = Q' }),
      L1: pt(-2.8, 2.0, [0, 0], 'aux', { hidden: true }),
      L2: pt(2.8, 2.0, [0, 0], 'aux', { hidden: true }),
    },
    circles: [{ center: 'O', through: 'P', role: 'given' }],
    lines: [{ p1: 'L1', p2: 'L2', role: 'given' }],
  },

  'Theory.Construct.Tangent::Construct.IsTangent.perp_of_mem': {
    caption: 'At the tangency point P ∈ L ∩ C, tangent line L is perpendicular to radius OP.',
    points: {
      O: pt(0, 0, [0, 15], 'given'),
      P: pt(0, 2.0, [-12, -14], 'given'),
      L1: pt(-2.8, 2.0, [0, 0], 'aux', { hidden: true }),
      L2: pt(2.8, 2.0, [0, 0], 'aux', { hidden: true }),
    },
    circles: [{ center: 'O', through: 'P', role: 'given' }],
    lines: [{ p1: 'L1', p2: 'L2', role: 'given' }],
    segments: [{ from: 'O', to: 'P', role: 'conclusion' }],
    angles: [{ a: 'L2', vertex: 'P', c: 'O', role: 'conclusion', rightAngle: true }],
  },

  'Theory.Construct.Tangent::Construct.IsTangent.dist_le': {
    caption: 'Every point Q on tangent line L satisfies C.radius ≤ dist O Q.',
    points: {
      O: pt(0, 0, [0, 15], 'given'),
      P: pt(0, 2.0, [-12, -14], 'given'),
      Q: pt(2.1, 2.0, [10, -14], 'conclusion'),
      L1: pt(-2.8, 2.0, [0, 0], 'aux', { hidden: true }),
      L2: pt(3.1, 2.0, [0, 0], 'aux', { hidden: true }),
    },
    circles: [{ center: 'O', through: 'P', role: 'given' }],
    lines: [{ p1: 'L1', p2: 'L2', role: 'given' }],
    segments: [
      { from: 'O', to: 'P', role: 'aux', dashed: true, label: 'r' },
      { from: 'O', to: 'Q', role: 'conclusion', label: '≥ r' },
    ],
    angles: [{ a: 'Q', vertex: 'P', c: 'O', role: 'aux', rightAngle: true }],
  },

  'Theory.Construct.Tangent::Construct.IsTangent.center_not_mem': {
    caption: 'A tangent line L never passes through the circle center (O ∉ L).',
    points: {
      O: pt(0, 0, [0, 15], 'conclusion'),
      P: pt(0, 2.0, [0, -15], 'given'),
      L1: pt(-2.8, 2.0, [0, 0], 'aux', { hidden: true }),
      L2: pt(2.8, 2.0, [0, 0], 'aux', { hidden: true }),
    },
    circles: [{ center: 'O', through: 'P', role: 'given' }],
    lines: [{ p1: 'L1', p2: 'L2', role: 'given' }],
    labels: [{ x: 1.5, y: 0, text: 'O ∉ L', role: 'conclusion' }],
  },

  'Theory.Construct.Tangent::Construct.CirclesTangentAt': {
    caption: 'CirclesTangentAt C₁ C₂ P: P is the unique common point of circles C₁ and C₂.',
    points: {
      O1: pt(-1.6, 0, [0, 15], 'given', { label: 'O₁' }),
      O2: pt(1.2, 0, [0, 15], 'given', { label: 'O₂' }),
      P: pt(0, 0, [0, -15], 'conclusion'),
    },
    circles: [
      { center: 'O1', through: 'P', role: 'given' },
      { center: 'O2', through: 'P', role: 'given' },
    ],
  },

  'Theory.Construct.Tangent::Construct.TouchExternallyAt': {
    caption: 'TouchExternallyAt C₁ C₂ P: circles touch externally at P with O₁O₂ = r₁ + r₂.',
    points: {
      O1: pt(-1.7, 0, [0, 16], 'given', { label: 'O₁' }),
      O2: pt(1.2, 0, [0, 16], 'given', { label: 'O₂' }),
      P: pt(0, 0, [0, -15], 'conclusion'),
    },
    circles: [
      { center: 'O1', through: 'P', role: 'given' },
      { center: 'O2', through: 'P', role: 'given' },
    ],
    segments: [
      { from: 'O1', to: 'P', role: 'conclusion', label: 'r₁' },
      { from: 'P', to: 'O2', role: 'conclusion', label: 'r₂' },
    ],
  },

  'Theory.Construct.Tangent::Construct.TouchInternallyAt': {
    caption: 'TouchInternallyAt C₁ C₂ P: circles touch internally at P with O₁O₂ = |r₁ − r₂|.',
    points: {
      O1: pt(0, 0, [-14, 12], 'given', { label: 'O₁' }),
      O2: pt(0.9, 0, [0, 16], 'given', { label: 'O₂' }),
      P: pt(2.1, 0, [14, 0], 'conclusion'),
    },
    circles: [
      { center: 'O1', through: 'P', role: 'given' },
      { center: 'O2', through: 'P', role: 'given' },
    ],
    segments: [
      { from: 'O1', to: 'O2', role: 'conclusion', label: 'r₁−r₂' },
      { from: 'O2', to: 'P', role: 'aux', dashed: true },
    ],
  },
};

fs.writeFileSync(outPath, JSON.stringify(diagrams, null, 2) + '\n', 'utf8');
console.log(`Wrote ${Object.keys(diagrams).length} diagrams -> ${outPath}`);
