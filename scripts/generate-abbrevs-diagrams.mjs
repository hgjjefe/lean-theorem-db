import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');

const SIM_PTS = {
  A: { x: 0.8, y: 2.3, labelOffset: [0, -13] },
  B: { x: 0.0, y: 0.0, labelOffset: [-12, 10] },
  C: { x: 2.3, y: 0.2, labelOffset: [12, 10] },
  D: { x: 3.85, y: 1.65, labelOffset: [0, -13] },
  E: { x: 3.3, y: 0.1, labelOffset: [-12, 10] },
  F: { x: 4.85, y: 0.23, labelOffset: [12, 10] },
};

const RECT_PTS = {
  A: { x: 0.2, y: 2.1, labelOffset: [-13, -10] },
  B: { x: 0.2, y: 0.1, labelOffset: [-13, 10] },
  C: { x: 3.6, y: 0.1, labelOffset: [13, 10] },
  D: { x: 3.6, y: 2.1, labelOffset: [13, -10] },
};

const RHOMBUS_PTS = {
  A: { x: 0.0, y: 1.2, labelOffset: [-14, 0] },
  B: { x: 2.0, y: 0.0, labelOffset: [0, 15] },
  C: { x: 4.0, y: 1.2, labelOffset: [14, 0] },
  D: { x: 2.0, y: 2.4, labelOffset: [0, -14] },
};

const SQUARE_PTS = {
  A: { x: 0.6, y: 2.4, labelOffset: [-13, -10] },
  B: { x: 0.6, y: 0.2, labelOffset: [-13, 10] },
  C: { x: 2.8, y: 0.2, labelOffset: [13, 10] },
  D: { x: 2.8, y: 2.4, labelOffset: [13, -10] },
};

const PGRAM_PTS = {
  A: { x: 0.0, y: 0.1, labelOffset: [-13, 10] },
  B: { x: 2.9, y: 0.1, labelOffset: [13, 10] },
  C: { x: 3.8, y: 2.1, labelOffset: [13, -10] },
  D: { x: 0.9, y: 2.1, labelOffset: [-13, -10] },
};

const CONVEX_QUAD_PTS = {
  A: { x: 0.3, y: 0.2, labelOffset: [-13, 10] },
  B: { x: 3.4, y: 0.0, labelOffset: [13, 10] },
  C: { x: 3.9, y: 2.2, labelOffset: [13, -10] },
  D: { x: 0.9, y: 2.5, labelOffset: [-13, -10] },
};

function makeQuadBase(pts, caption, extra = {}) {
  const segs = extra.segments ?? [
    { from: 'A', to: 'B', role: 'given' },
    { from: 'B', to: 'C', role: 'given' },
    { from: 'C', to: 'D', role: 'given' },
    { from: 'D', to: 'A', role: 'given' },
  ];
  return {
    caption,
    points: extra.points ?? pts,
    polygons: extra.polygons ?? [{ vertices: ['A', 'B', 'C', 'D'], role: 'base' }],
    segments: segs,
    ...(extra.angles ? { angles: extra.angles } : {}),
    ...(extra.labels ? { labels: extra.labels } : {}),
  };
}

function makeSimRatio(caption, pair1, pair2, label) {
  return {
    caption,
    points: SIM_PTS,
    polygons: [
      { vertices: ['A', 'B', 'C'], role: 'given', opacity: 0.55 },
      { vertices: ['D', 'E', 'F'], role: 'given', opacity: 0.55 },
    ],
    segments: [
      { from: 'A', to: 'B', role: pair1.includes('AB') || pair2.includes('AB') ? 'conclusion' : 'base' },
      { from: 'B', to: 'C', role: pair1.includes('BC') || pair2.includes('BC') ? 'conclusion' : 'base' },
      { from: 'C', to: 'A', role: pair1.includes('CA') || pair2.includes('CA') ? 'conclusion' : 'base' },
      { from: 'D', to: 'E', role: pair1.includes('DE') || pair2.includes('DE') ? 'conclusion' : 'base' },
      { from: 'E', to: 'F', role: pair1.includes('EF') || pair2.includes('EF') ? 'conclusion' : 'base' },
      { from: 'F', to: 'D', role: pair1.includes('FD') || pair2.includes('FD') ? 'conclusion' : 'base' },
    ],
    labels: [{ x: 2.5, y: 2.5, text: label, role: 'conclusion' }],
  };
}

function makeVecOp(caption, pts, segs, labelText) {
  return {
    caption,
    points: pts,
    segments: segs,
    ...(labelText ? { labels: [{ x: 2.0, y: -0.45, text: labelText, role: 'conclusion' }] } : {}),
  };
}

const abbrevsDiagrams = {
  // === 1–13. CORE GEOMETRY DEFINITIONS ===
  'Abbrevs::Point': {
    caption: 'Point = EuclideanSpace ℝ (Fin 2): 2D point P = (x, y) in ℝ².',
    points: {
      O: { x: 0, y: 0, label: '0', labelOffset: [-12, 12], role: 'base' },
      X: { x: 3.4, y: 0, hidden: true },
      Y: { x: 0, y: 2.2, hidden: true },
      P: { x: 2.3, y: 1.5, label: '(x, y)', labelOffset: [16, -10], role: 'conclusion' },
      Px: { x: 2.3, y: 0, hidden: true },
      Py: { x: 0, y: 1.5, hidden: true },
    },
    rays: [
      { from: 'O', through: 'X', role: 'base' },
      { from: 'O', through: 'Y', role: 'base' },
    ],
    segments: [
      { from: 'P', to: 'Px', role: 'aux', dashed: true },
      { from: 'P', to: 'Py', role: 'aux', dashed: true },
    ],
  },

  'Abbrevs::NonCollinear': {
    caption: 'NonCollinear A B C ↔ AffineIndependent ℝ ![A, B, C].',
    points: {
      A: { x: 0.2, y: 0.1, labelOffset: [-13, 10], role: 'conclusion' },
      B: { x: 3.8, y: 0.1, labelOffset: [13, 10], role: 'conclusion' },
      C: { x: 1.8, y: 2.4, labelOffset: [0, -14], role: 'conclusion' },
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'conclusion', opacity: 0.8 }],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion' },
      { from: 'B', to: 'C', role: 'conclusion' },
      { from: 'C', to: 'A', role: 'conclusion' },
    ],
  },

  'Abbrevs::OnLine': {
    caption: 'OnLine P A B ↔ A ≠ B ∧ Collinear {P, A, B}.',
    points: {
      A: { x: 0.4, y: 0.4, labelOffset: [0, 15], role: 'given' },
      B: { x: 2.3, y: 1.1, labelOffset: [0, 15], role: 'given' },
      P: { x: 3.9, y: 1.7, labelOffset: [0, -14], role: 'conclusion' },
    },
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
  },

  'Abbrevs::reflexAngle': {
    caption: 'reflexAngle A B C (reflex∠) = 360° − ∠ABC.',
    points: {
      B: { x: 1.5, y: 1.0, labelOffset: [-14, 10], role: 'given' },
      A: { x: 3.5, y: 1.0, labelOffset: [13, 0] },
      C: { x: 2.5, y: 2.5, labelOffset: [10, -10] },
    },
    segments: [
      { from: 'B', to: 'A', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
    ],
    circles: [{ center: 'B', radius: 0.65, role: 'conclusion', dashed: true }],
    angles: [{ a: 'A', vertex: 'B', c: 'C', role: 'given', radius: 22, label: '∠ABC' }],
    labels: [{ x: 0.4, y: 0.25, text: 'reflex∠ = 360° − ∠', role: 'conclusion' }],
  },

  'Abbrevs::Between': {
    caption: 'Between A B C = Sbtw ℝ A B C (B strictly between A and C).',
    points: {
      A: { x: 0.0, y: 0, labelOffset: [0, 16] },
      B: { x: 2.0, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      C: { x: 4.0, y: 0, labelOffset: [0, 16] },
    },
    lines: [{ p1: 'A', p2: 'C', role: 'base' }],
    betweenBrackets: [{ from: 'A', mid: 'B', to: 'C', role: 'conclusion', offset: -26, label: 'Between A B C' }],
  },

  'Abbrevs::Parallel': {
    caption: 'Parallel A B C D ((A, B) ∥ (C, D)): distinct endpoints with linearly dependent direction vectors.',
    points: {
      A: { x: 0.4, y: 1.8, labelOffset: [0, -13], role: 'conclusion' },
      B: { x: 3.6, y: 1.8, labelOffset: [0, -13], role: 'conclusion' },
      C: { x: 0.6, y: 0.4, labelOffset: [0, 15], role: 'conclusion' },
      D: { x: 3.8, y: 0.4, labelOffset: [0, 15], role: 'conclusion' },
    },
    lines: [
      { p1: 'A', p2: 'B', role: 'conclusion', parallelMarks: 1 },
      { p1: 'C', p2: 'D', role: 'conclusion', parallelMarks: 1 },
    ],
  },

  'Abbrevs::IsMidpoint': {
    caption: 'IsMidpoint M A B ↔ M = midpoint ℝ A B.',
    points: {
      A: { x: 0.2, y: 0.5, labelOffset: [0, 15], role: 'given' },
      M: { x: 2.1, y: 1.1, labelOffset: [0, -14], role: 'conclusion' },
      B: { x: 4.0, y: 1.7, labelOffset: [0, 15], role: 'given' },
    },
    segments: [
      { from: 'A', to: 'M', role: 'conclusion', ticks: 1 },
      { from: 'M', to: 'B', role: 'conclusion', ticks: 1 },
    ],
  },

  'Abbrevs::IsLineIntersec': {
    caption: 'IsLineIntersec E A B C D: E is the unique intersection of non-parallel lines AB and CD.',
    points: {
      A: { x: 0.2, y: 0.2, labelOffset: [-12, 10], role: 'given' },
      B: { x: 4.0, y: 2.2, labelOffset: [12, -10], role: 'given' },
      C: { x: 0.3, y: 2.2, labelOffset: [-12, -10], role: 'given' },
      D: { x: 3.9, y: 0.2, labelOffset: [12, 10], role: 'given' },
      E: { x: 2.1, y: 1.2, labelOffset: [0, -15], role: 'conclusion' },
    },
    lines: [
      { p1: 'A', p2: 'B', role: 'given' },
      { p1: 'C', p2: 'D', role: 'given' },
    ],
  },

  'Abbrevs::InsideConvexHull': {
    caption: 'InsideConvexHull E S ↔ E ∈ interior (convexHull ℝ S).',
    points: {
      A: { x: 0.2, y: 0.2, labelOffset: [-12, 10] },
      B: { x: 3.6, y: 0.1, labelOffset: [12, 10] },
      C: { x: 3.1, y: 2.4, labelOffset: [12, -10] },
      D: { x: 0.7, y: 2.1, labelOffset: [-12, -10] },
      E: { x: 1.9, y: 1.15, labelOffset: [12, -8], role: 'conclusion' },
    },
    polygons: [{ vertices: ['A', 'B', 'C', 'D'], role: 'given', opacity: 0.8 }],
  },

  'Abbrevs::InsideOnAngle': {
    caption: 'InsideOnAngle D A B C ↔ ∠ABD + ∠DBC = ∠ABC.',
    points: {
      B: { x: 0.4, y: 0.3, labelOffset: [-14, 10], role: 'given' },
      A: { x: 2.2, y: 2.5, labelOffset: [0, -14] },
      C: { x: 3.8, y: 0.3, labelOffset: [14, 8] },
      D: { x: 3.0, y: 1.75, labelOffset: [12, -8], role: 'conclusion' },
    },
    rays: [
      { from: 'B', through: 'A', role: 'base' },
      { from: 'B', through: 'C', role: 'base' },
      { from: 'B', through: 'D', role: 'conclusion' },
    ],
    angles: [
      { a: 'A', vertex: 'B', c: 'D', role: 'conclusion', arcs: 1, radius: 24, label: 'α' },
      { a: 'D', vertex: 'B', c: 'C', role: 'conclusion', arcs: 2, radius: 20, label: 'β' },
    ],
  },

  'Abbrevs::BisectsAngle': {
    caption: 'BisectsAngle D A B C: D lies on the internal angle bisector of ∠ABC (∠ABD = ∠DBC).',
    points: {
      B: { x: 0.4, y: 0.3, labelOffset: [-14, 10], role: 'given' },
      A: { x: 2.4, y: 2.5, labelOffset: [0, -14] },
      C: { x: 3.8, y: 0.3, labelOffset: [14, 8] },
      D: { x: 3.1, y: 1.45, labelOffset: [12, -8], role: 'conclusion' },
    },
    rays: [
      { from: 'B', through: 'A', role: 'base' },
      { from: 'B', through: 'C', role: 'base' },
      { from: 'B', through: 'D', role: 'conclusion' },
    ],
    angles: [
      { a: 'A', vertex: 'B', c: 'D', role: 'conclusion', arcs: 1, radius: 24 },
      { a: 'D', vertex: 'B', c: 'C', role: 'conclusion', arcs: 1, radius: 20 },
    ],
  },

  'Abbrevs::OnPerpBisector': {
    caption: 'OnPerpBisector P A B ↔ A ≠ B ∧ dist P A = dist P B.',
    points: {
      A: { x: -1.3, y: 0, labelOffset: [-13, 12], role: 'given' },
      B: { x: 1.3, y: 0, labelOffset: [13, 12], role: 'given' },
      P: { x: 0, y: 1.8, labelOffset: [12, -10], role: 'conclusion' },
      M: { x: 0, y: 0, hidden: true },
    },
    lines: [{ p1: 'M', p2: 'P', role: 'aux', dashed: true }],
    segments: [
      { from: 'A', to: 'B', role: 'given' },
      { from: 'P', to: 'A', role: 'conclusion', ticks: 2 },
      { from: 'P', to: 'B', role: 'conclusion', ticks: 2 },
    ],
  },

  'Abbrevs::PerpBisects': {
    caption: 'PerpBisects P Q A B: distinct P, Q both equidistant from A and B.',
    points: {
      A: { x: -1.3, y: 0, labelOffset: [-13, 12], role: 'given' },
      B: { x: 1.3, y: 0, labelOffset: [13, 12], role: 'given' },
      P: { x: 0, y: 1.6, labelOffset: [12, -10], role: 'conclusion' },
      Q: { x: 0, y: -1.3, labelOffset: [12, 10], role: 'conclusion' },
      M: { x: 0, y: 0, hidden: true },
    },
    lines: [{ p1: 'P', p2: 'Q', role: 'conclusion' }],
    segments: [
      { from: 'A', to: 'M', role: 'given', ticks: 1 },
      { from: 'M', to: 'B', role: 'given', ticks: 1 },
    ],
    angles: [{ a: 'P', vertex: 'M', c: 'B', role: 'conclusion', rightAngle: true, radius: 11 }],
  },

  // === 14–25. TRIANGLES, CENTERS, QUADS ===
  'Abbrevs::Congruent': {
    caption: 'Congruent A B C D E F: all 3 pairs of sides and 3 pairs of angles equal.',
    points: {
      A: { x: 0.7, y: 2.1, labelOffset: [0, -13] },
      B: { x: 0.0, y: 0.0, labelOffset: [-12, 10] },
      C: { x: 2.0, y: 0.2, labelOffset: [12, 10] },
      D: { x: 3.7, y: 2.1, labelOffset: [0, -13] },
      E: { x: 3.0, y: 0.0, labelOffset: [-12, 10] },
      F: { x: 5.0, y: 0.2, labelOffset: [12, 10] },
    },
    polygons: [
      { vertices: ['A', 'B', 'C'], role: 'conclusion' },
      { vertices: ['D', 'E', 'F'], role: 'conclusion' },
    ],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', ticks: 1 },
      { from: 'B', to: 'C', role: 'conclusion', ticks: 2 },
      { from: 'C', to: 'A', role: 'conclusion', ticks: 3 },
      { from: 'D', to: 'E', role: 'conclusion', ticks: 1 },
      { from: 'E', to: 'F', role: 'conclusion', ticks: 2 },
      { from: 'F', to: 'D', role: 'conclusion', ticks: 3 },
    ],
  },

  'Abbrevs::Similar': {
    caption: 'Similar A B C D E F: corresponding sides proportional (scale k > 0) and angles equal.',
    points: SIM_PTS,
    polygons: [
      { vertices: ['A', 'B', 'C'], role: 'conclusion' },
      { vertices: ['D', 'E', 'F'], role: 'conclusion' },
    ],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', label: 'ka' },
      { from: 'B', to: 'C', role: 'conclusion', label: 'kb' },
      { from: 'C', to: 'A', role: 'conclusion', label: 'kc' },
      { from: 'D', to: 'E', role: 'given', label: 'a' },
      { from: 'E', to: 'F', role: 'given', label: 'b' },
      { from: 'F', to: 'D', role: 'given', label: 'c' },
    ],
  },

  'Abbrevs::IsCentroid': {
    caption: 'IsCentroid G A B C: G = (A + B + C) / 3 (intersection of medians).',
    points: {
      A: { x: 1.5, y: 2.6, labelOffset: [0, -14] },
      B: { x: 0.0, y: 0.0, labelOffset: [-13, 10] },
      C: { x: 3.8, y: 0.2, labelOffset: [13, 10] },
      G: { x: 1.766, y: 0.933, labelOffset: [12, -10], role: 'conclusion' },
      Ma: { x: 1.9, y: 0.1, hidden: true },
      Mb: { x: 2.65, y: 1.4, hidden: true },
      Mc: { x: 0.75, y: 1.3, hidden: true },
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'base' }],
    segments: [
      { from: 'A', to: 'Ma', role: 'conclusion', dashed: true },
      { from: 'B', to: 'Mb', role: 'conclusion', dashed: true },
      { from: 'C', to: 'Mc', role: 'conclusion', dashed: true },
    ],
  },

  'Abbrevs::IsCircumcenter': {
    caption: 'IsCircumcenter O A B C: OA = OB = OC (center of circumcircle).',
    points: {
      O: { x: 0.0, y: 0.0, labelOffset: [12, 10], role: 'conclusion' },
      A: { x: -0.35, y: 1.56, labelOffset: [-6, -13] },
      B: { x: -1.42, y: -0.74, labelOffset: [-14, 10] },
      C: { x: 1.48, y: -0.6, labelOffset: [14, 10] },
    },
    circles: [{ center: 'O', through: 'A', role: 'conclusion', dashed: true }],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'O', to: 'A', role: 'conclusion', ticks: 1 },
      { from: 'O', to: 'B', role: 'conclusion', ticks: 1 },
      { from: 'O', to: 'C', role: 'conclusion', ticks: 1 },
    ],
  },

  'Abbrevs::IsOrthocenter': {
    caption: 'IsOrthocenter H A B C: HA ⊥ BC, HB ⊥ CA, HC ⊥ AB.',
    points: {
      A: { x: 1.3, y: 2.6, labelOffset: [0, -14] },
      B: { x: 0.0, y: 0.0, labelOffset: [-13, 10] },
      C: { x: 3.5, y: 0.0, labelOffset: [13, 10] },
      H: { x: 1.3, y: 1.1, labelOffset: [13, -6], role: 'conclusion' },
      Da: { x: 1.3, y: 0.0, hidden: true },
      Db: { x: 2.04, y: 1.726, hidden: true },
      Dc: { x: 0.7, y: 1.4, hidden: true },
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'base' }],
    segments: [
      { from: 'A', to: 'Da', role: 'conclusion', dashed: true },
      { from: 'B', to: 'Db', role: 'conclusion', dashed: true },
      { from: 'C', to: 'Dc', role: 'conclusion', dashed: true },
    ],
    angles: [{ a: 'A', vertex: 'Da', c: 'C', role: 'conclusion', rightAngle: true, radius: 10 }],
  },

  'Abbrevs::IsIncenter': {
    caption: 'IsIncenter I A B C: I inside △ABC on all three angle bisectors.',
    points: {
      A: { x: 1.6, y: 2.6, labelOffset: [0, -14] },
      B: { x: 0.0, y: 0.0, labelOffset: [-13, 10] },
      C: { x: 3.8, y: 0.0, labelOffset: [13, 10] },
      I: { x: 1.72, y: 0.96, labelOffset: [12, -10], role: 'conclusion' },
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'base' }],
    circles: [{ center: 'I', radius: 0.96, role: 'conclusion', dashed: true }],
    segments: [
      { from: 'A', to: 'I', role: 'conclusion', dashed: true },
      { from: 'B', to: 'I', role: 'conclusion', dashed: true },
      { from: 'C', to: 'I', role: 'conclusion', dashed: true },
    ],
  },

  'Abbrevs::IsEquilateral': {
    caption: 'IsEquilateral A B C: NonCollinear A B C ∧ AB = BC = CA.',
    points: {
      A: { x: 1.8, y: 2.598, labelOffset: [0, -14] },
      B: { x: 0.3, y: 0.0, labelOffset: [-13, 10] },
      C: { x: 3.3, y: 0.0, labelOffset: [13, 10] },
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'conclusion', opacity: 0.7 }],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', ticks: 1 },
      { from: 'B', to: 'C', role: 'conclusion', ticks: 1 },
      { from: 'C', to: 'A', role: 'conclusion', ticks: 1 },
    ],
  },

  'Abbrevs::IsConvexQuad': makeQuadBase(CONVEX_QUAD_PTS, 'IsConvexQuad A B C D: all four corner cross products share the same strict sign.', {
    polygons: [{ vertices: ['A', 'B', 'C', 'D'], role: 'conclusion', opacity: 0.8 }],
  }),

  'Abbrevs::IsParallelogram': makeQuadBase(PGRAM_PTS, 'IsParallelogram A B C D: AB ∥ CD ∧ AD ∥ CB.', {
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', parallelMarks: 1 },
      { from: 'D', to: 'C', role: 'conclusion', parallelMarks: 1 },
      { from: 'A', to: 'D', role: 'conclusion', parallelMarks: 2 },
      { from: 'B', to: 'C', role: 'conclusion', parallelMarks: 2 },
    ],
  }),

  'Abbrevs::IsRectangle': makeQuadBase(RECT_PTS, 'IsRectangle A B C D: all four interior angles equal 90°.', {
    angles: [
      { a: 'A', vertex: 'B', c: 'C', role: 'conclusion', rightAngle: true, radius: 11 },
      { a: 'B', vertex: 'C', c: 'D', role: 'conclusion', rightAngle: true, radius: 11 },
      { a: 'C', vertex: 'D', c: 'A', role: 'conclusion', rightAngle: true, radius: 11 },
      { a: 'D', vertex: 'A', c: 'B', role: 'conclusion', rightAngle: true, radius: 11 },
    ],
  }),

  'Abbrevs::IsRhombus': makeQuadBase(RHOMBUS_PTS, 'IsRhombus A B C D: convex quad with all four sides equal (AB = BC = CD = DA).', {
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', ticks: 1 },
      { from: 'B', to: 'C', role: 'conclusion', ticks: 1 },
      { from: 'C', to: 'D', role: 'conclusion', ticks: 1 },
      { from: 'D', to: 'A', role: 'conclusion', ticks: 1 },
    ],
  }),

  'Abbrevs::IsSquareQuad': makeQuadBase(SQUARE_PTS, 'IsSquareQuad A B C D: rhombus with four 90° interior angles.', {
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', ticks: 1 },
      { from: 'B', to: 'C', role: 'conclusion', ticks: 1 },
      { from: 'C', to: 'D', role: 'conclusion', ticks: 1 },
      { from: 'D', to: 'A', role: 'conclusion', ticks: 1 },
    ],
    angles: [
      { a: 'A', vertex: 'B', c: 'C', role: 'conclusion', rightAngle: true, radius: 11 },
      { a: 'B', vertex: 'C', c: 'D', role: 'conclusion', rightAngle: true, radius: 11 },
    ],
  }),

  // === 26–32. CROSS2, AREA, SAMESIDE, DIFFSIDE ===
  'Abbrevs::cross2': {
    caption: 'cross2 u v = u₀v₁ − u₁v₀ (signed area of parallelogram spanned by u and v).',
    points: {
      O: { x: 0, y: 0, label: '0', labelOffset: [-12, 12], role: 'base' },
      u: { x: 2.6, y: 0.3, labelOffset: [12, 6], role: 'given' },
      v: { x: 1.0, y: 1.9, labelOffset: [-12, -8], role: 'given' },
      uv: { x: 3.6, y: 2.2, label: 'u+v', labelOffset: [14, -8], role: 'aux' },
    },
    polygons: [{ vertices: ['O', 'u', 'uv', 'v'], role: 'conclusion', opacity: 0.8 }],
    segments: [
      { from: 'O', to: 'u', role: 'given', arrow: true },
      { from: 'O', to: 'v', role: 'given', arrow: true },
    ],
    labels: [{ x: 1.8, y: 1.1, text: 'det(u, v)', role: 'conclusion' }],
  },

  'Abbrevs::AreaOfTriangle': {
    caption: 'AreaOfTriangle A B C (△ A B C) = |cross2 (B − A) (C − A)| / 2.',
    points: {
      A: { x: 0.2, y: 0.1, labelOffset: [-13, 10] },
      B: { x: 3.8, y: 0.1, labelOffset: [13, 10] },
      C: { x: 1.6, y: 2.4, labelOffset: [0, -14] },
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'conclusion', opacity: 0.85 }],
    segments: [
      { from: 'A', to: 'B', role: 'given', arrow: true },
      { from: 'A', to: 'C', role: 'given', arrow: true },
      { from: 'B', to: 'C', role: 'base' },
    ],
    labels: [{ x: 1.75, y: 0.9, text: '△ABC', role: 'conclusion' }],
  },

  'Abbrevs::signedAreaAux': {
    caption: 'signedAreaAux O [A, B, C, …]: fan sum of cross2 (A − O) (B − O) from anchor O.',
    points: {
      O: { x: 0.2, y: 0.2, labelOffset: [-13, 10], role: 'given' },
      A: { x: 3.4, y: 0.1, labelOffset: [13, 10] },
      B: { x: 3.9, y: 1.8, labelOffset: [13, -8] },
      C: { x: 1.5, y: 2.5, labelOffset: [0, -14] },
    },
    polygons: [
      { vertices: ['O', 'A', 'B'], role: 'given', opacity: 0.7 },
      { vertices: ['O', 'B', 'C'], role: 'conclusion', opacity: 0.7 },
    ],
    segments: [{ from: 'O', to: 'B', role: 'conclusion', dashed: true }],
  },

  'Abbrevs::SignedArea': {
    caption: 'SignedArea (O :: rest) = signedAreaAux O rest / 2 (shoelace polygon area).',
    points: {
      O: { x: 0.2, y: 0.2, labelOffset: [-13, 10], role: 'given' },
      A: { x: 3.4, y: 0.1, labelOffset: [13, 10] },
      B: { x: 3.9, y: 1.8, labelOffset: [13, -8] },
      C: { x: 1.5, y: 2.5, labelOffset: [0, -14] },
    },
    polygons: [{ vertices: ['O', 'A', 'B', 'C'], role: 'conclusion', opacity: 0.8 }],
    labels: [{ x: 2.1, y: 1.15, text: '±Area', role: 'conclusion' }],
  },

  'Abbrevs::Area': {
    caption: 'Area S = |SignedArea S| (unsigned polygon area).',
    points: CONVEX_QUAD_PTS,
    polygons: [{ vertices: ['A', 'B', 'C', 'D'], role: 'conclusion', opacity: 0.85 }],
    labels: [{ x: 2.1, y: 1.2, text: 'Area [A,B,C,D]', role: 'conclusion' }],
  },

  'Abbrevs::SameSide': {
    caption: 'SameSide P Q A B ↔ cross2(B−A, P−A) · cross2(B−A, Q−A) > 0.',
    points: {
      A: { x: 0.3, y: 0.2, labelOffset: [0, 15], role: 'given' },
      B: { x: 3.9, y: 0.2, labelOffset: [0, 15], role: 'given' },
      P: { x: 1.3, y: 1.8, labelOffset: [-12, -10], role: 'conclusion' },
      Q: { x: 3.0, y: 1.65, labelOffset: [12, -10], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'A', p2: 'B', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
  },

  'Abbrevs::DiffSide': {
    caption: 'DiffSide P Q A B ↔ cross2(B−A, P−A) · cross2(B−A, Q−A) < 0.',
    points: {
      A: { x: 0.3, y: 1.1, labelOffset: [-10, -12], role: 'given' },
      B: { x: 3.9, y: 1.1, labelOffset: [10, -12], role: 'given' },
      P: { x: 1.4, y: 2.2, labelOffset: [-12, -8], role: 'conclusion' },
      Q: { x: 2.8, y: 0.0, labelOffset: [12, 10], role: 'conclusion' },
    },
    halfPlanes: [
      { p1: 'A', p2: 'B', side: 'left', role: 'given' },
      { p1: 'A', p2: 'B', side: 'right', role: 'conclusion' },
    ],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
  },

  // === 33–59. REAL & TOPOLY COORDINATE LEMMAS ===
  'Abbrevs::sq_add_sq_nonneg': {
    caption: 'a² + b² ≥ 0 (squared distance from origin to (a, b) is nonnegative).',
    points: {
      O: { x: 0, y: 0, label: '(0,0)', labelOffset: [-14, 12], role: 'base' },
      P: { x: 2.5, y: 1.6, label: '(a, b)', labelOffset: [14, -10], role: 'conclusion' },
      X: { x: 2.5, y: 0, hidden: true },
    },
    segments: [
      { from: 'O', to: 'X', role: 'given', label: 'a' },
      { from: 'X', to: 'P', role: 'given', label: 'b' },
      { from: 'O', to: 'P', role: 'conclusion', label: 'a²+b² ≥ 0' },
    ],
    angles: [{ a: 'O', vertex: 'X', c: 'P', role: 'base', rightAngle: true, radius: 10 }],
  },

  'Abbrevs::sq_add_sq_eq_zero': {
    caption: 'a² + b² = 0 ↔ a = 0 ∧ b = 0.',
    points: {
      O: { x: 0, y: 0, label: '(0,0)', labelOffset: [0, 16], role: 'conclusion' },
      R: { x: 1.2, y: 0, hidden: true },
    },
    circles: [{ center: 'O', through: 'R', role: 'aux', dashed: true }],
    labels: [{ x: 0, y: -0.7, text: 'a² + b² = 0 ↔ (a,b) = (0,0)', role: 'conclusion' }],
  },

  'Abbrevs::ToPoly.zero_apply': makeVecOp(
    '(0 : Point) i = 0 (origin coordinates).',
    { O: { x: 0, y: 0, label: '(0, 0)', labelOffset: [16, -12], role: 'conclusion' }, X: { x: 2.2, y: 0, hidden: true }, Y: { x: 0, y: 1.6, hidden: true } },
    [{ from: 'O', to: 'X', role: 'aux', arrow: true }, { from: 'O', to: 'Y', role: 'aux', arrow: true }]
  ),

  'Abbrevs::ToPoly.add_apply': makeVecOp(
    '(A + B) i = A i + B i (parallelogram vector addition).',
    { O: { x: 0, y: 0, label: '0', labelOffset: [-12, 12] }, A: { x: 2.2, y: 0.4, labelOffset: [10, 10], role: 'given' }, B: { x: 0.8, y: 1.6, labelOffset: [-12, -8], role: 'given' }, S: { x: 3.0, y: 2.0, label: 'A+B', labelOffset: [14, -8], role: 'conclusion' } },
    [{ from: 'O', to: 'A', role: 'given', arrow: true }, { from: 'O', to: 'B', role: 'given', arrow: true }, { from: 'O', to: 'S', role: 'conclusion', arrow: true }, { from: 'A', to: 'S', role: 'aux', dashed: true }, { from: 'B', to: 'S', role: 'aux', dashed: true }]
  ),

  'Abbrevs::ToPoly.sub_apply': makeVecOp(
    '(A − B) i = A i − B i (displacement vector from B to A).',
    { O: { x: 0, y: 0, label: '0', labelOffset: [-12, 12] }, B: { x: 1.0, y: 1.6, labelOffset: [-12, -8], role: 'given' }, A: { x: 3.1, y: 1.9, labelOffset: [12, -8], role: 'given' } },
    [{ from: 'O', to: 'A', role: 'aux', dashed: true }, { from: 'O', to: 'B', role: 'aux', dashed: true }, { from: 'B', to: 'A', role: 'conclusion', arrow: true, label: 'A − B' }]
  ),

  'Abbrevs::ToPoly.vsub_apply': makeVecOp(
    '(A -ᵥ B) i = A i − B i (affine displacement vector B → A).',
    { B: { x: 0.4, y: 0.5, labelOffset: [-12, 10], role: 'given' }, A: { x: 3.5, y: 1.8, labelOffset: [12, -10], role: 'given' } },
    [{ from: 'B', to: 'A', role: 'conclusion', arrow: true, label: 'A -ᵥ B' }]
  ),

  'Abbrevs::ToPoly.real_smul_apply': makeVecOp(
    '(a • A) i = a * A i (real scalar scaling).',
    { O: { x: 0, y: 0, label: '0', labelOffset: [-12, 12] }, A: { x: 1.6, y: 0.8, labelOffset: [0, 15], role: 'given' }, aA: { x: 3.2, y: 1.6, label: 'a • A', labelOffset: [14, -10], role: 'conclusion' } },
    [{ from: 'O', to: 'A', role: 'given', arrow: true }, { from: 'O', to: 'aA', role: 'conclusion', arrow: true, dashed: true }]
  ),

  'Abbrevs::ToPoly.nat_smul_apply': makeVecOp(
    '(n • A) i = n * A i (natural scalar multiple).',
    { O: { x: 0, y: 0, label: '0', labelOffset: [-12, 12] }, A: { x: 1.3, y: 0.65, labelOffset: [0, 15], role: 'given' }, nA: { x: 3.9, y: 1.95, label: 'n • A', labelOffset: [14, -10], role: 'conclusion' } },
    [{ from: 'O', to: 'A', role: 'given', arrow: true }, { from: 'O', to: 'nA', role: 'conclusion', arrow: true, dashed: true }]
  ),

  'Abbrevs::ToPoly.int_smul_apply': makeVecOp(
    '(z • A) i = z * A i (integer scalar multiple).',
    { O: { x: 1.8, y: 0.9, label: '0', labelOffset: [0, 15] }, A: { x: 3.1, y: 1.55, labelOffset: [12, -8], role: 'given' }, zA: { x: 0.1, y: 0.05, label: 'z • A', labelOffset: [-14, 12], role: 'conclusion' } },
    [{ from: 'O', to: 'A', role: 'given', arrow: true }, { from: 'O', to: 'zA', role: 'conclusion', arrow: true, dashed: true }]
  ),

  'Abbrevs::ToPoly.eq': makeVecOp(
    'p₁ = p₂ ↔ p₁ 0 = p₂ 0 ∧ p₁ 1 = p₂ 1.',
    { P: { x: 2.0, y: 1.2, label: 'p₁ = p₂', labelOffset: [18, -10], role: 'conclusion' }, Px: { x: 2.0, y: 0, label: 'x', labelOffset: [0, 14] }, Py: { x: 0, y: 1.2, label: 'y', labelOffset: [-12, 0] }, O: { x: 0, y: 0, hidden: true } },
    [{ from: 'O', to: 'Px', role: 'aux' }, { from: 'O', to: 'Py', role: 'aux' }, { from: 'P', to: 'Px', role: 'conclusion', dashed: true }, { from: 'P', to: 'Py', role: 'conclusion', dashed: true }]
  ),

  "Abbrevs::ToPoly.eq'": makeVecOp(
    'p₁ = p₂ ↔ (p₁ 0 − p₂ 0)² + (p₁ 1 − p₂ 1)² = 0.',
    { P: { x: 2.0, y: 1.0, label: 'p₁ = p₂', labelOffset: [0, -15], role: 'conclusion' } },
    [],
    'Δx² + Δy² = 0'
  ),

  'Abbrevs::ToPoly.inner': {
    caption: 'Inner.inner ℝ A B = B₀A₀ + B₁A₁.',
    points: {
      O: { x: 0, y: 0, label: '0', labelOffset: [-12, 12] },
      A: { x: 3.2, y: 0.3, labelOffset: [12, 6], role: 'given' },
      B: { x: 1.8, y: 2.0, labelOffset: [10, -10], role: 'given' },
    },
    segments: [
      { from: 'O', to: 'A', role: 'given', arrow: true },
      { from: 'O', to: 'B', role: 'given', arrow: true },
    ],
    angles: [{ a: 'A', vertex: 'O', c: 'B', role: 'conclusion', radius: 22, label: '⟨A,B⟩' }],
  },

  'Abbrevs::ToPoly.norm_sq': {
    caption: '‖A‖² = A₀² + A₁².',
    points: {
      O: { x: 0, y: 0, label: '0', labelOffset: [-12, 12] },
      Ax: { x: 2.8, y: 0, hidden: true },
      A: { x: 2.8, y: 1.7, labelOffset: [12, -10], role: 'given' },
    },
    segments: [
      { from: 'O', to: 'Ax', role: 'base', label: 'A₀' },
      { from: 'Ax', to: 'A', role: 'base', label: 'A₁' },
      { from: 'O', to: 'A', role: 'conclusion', arrow: true, label: '‖A‖' },
    ],
    angles: [{ a: 'O', vertex: 'Ax', c: 'A', role: 'base', rightAngle: true, radius: 10 }],
  },

  'Abbrevs::ToPoly.norm_eq_norm': {
    caption: '‖A‖ = ‖B‖ ↔ A₀² + A₁² = B₀² + B₁² (equal radius from origin).',
    points: {
      O: { x: 0, y: 0, label: '0', labelOffset: [-12, 12], role: 'base' },
      A: { x: 1.4, y: 0.55, labelOffset: [12, -6], role: 'conclusion' },
      B: { x: -0.6, y: 1.38, labelOffset: [-12, -10], role: 'conclusion' },
    },
    circles: [{ center: 'O', through: 'A', role: 'conclusion', dashed: true }],
    segments: [
      { from: 'O', to: 'A', role: 'conclusion', arrow: true, ticks: 1 },
      { from: 'O', to: 'B', role: 'conclusion', arrow: true, ticks: 1 },
    ],
  },

  'Abbrevs::ToPoly.dist': {
    caption: 'Dist.dist p₁ p₂ = ‖p₁ -ᵥ p₂‖.',
    points: {
      p2: { x: 0.4, y: 0.4, label: 'p₂', labelOffset: [-12, 10], role: 'given' },
      p1: { x: 3.5, y: 1.8, label: 'p₁', labelOffset: [12, -10], role: 'given' },
    },
    segments: [{ from: 'p2', to: 'p1', role: 'conclusion', label: '‖p₁ − p₂‖' }],
  },

  'Abbrevs::ToPoly.linearIndependent': {
    caption: 'LinearIndependent ![A, B] ↔ A₀B₁ − A₁B₀ ≠ 0 (non-zero parallelogram area).',
    points: {
      O: { x: 0, y: 0, label: '0', labelOffset: [-12, 12] },
      A: { x: 2.6, y: 0.3, labelOffset: [12, 6], role: 'given' },
      B: { x: 1.1, y: 1.9, labelOffset: [-10, -12], role: 'given' },
      S: { x: 3.7, y: 2.2, hidden: true },
    },
    polygons: [{ vertices: ['O', 'A', 'S', 'B'], role: 'conclusion', opacity: 0.8 }],
    segments: [
      { from: 'O', to: 'A', role: 'given', arrow: true },
      { from: 'O', to: 'B', role: 'given', arrow: true },
    ],
    labels: [{ x: 1.8, y: 1.1, text: 'det ≠ 0', role: 'conclusion' }],
  },

  'Abbrevs::ToPoly.not_linearIndependent': {
    caption: '¬ LinearIndependent ![A, B] ↔ A₀B₁ − A₁B₀ = 0 (collinear vectors).',
    points: {
      O: { x: 0.2, y: 0.2, label: '0', labelOffset: [0, 15] },
      A: { x: 2.0, y: 0.9, labelOffset: [0, -14], role: 'given' },
      B: { x: 3.8, y: 1.6, labelOffset: [0, -14], role: 'given' },
    },
    lines: [{ p1: 'O', p2: 'B', role: 'conclusion' }],
    labels: [{ x: 2.0, y: 0.2, text: 'det = 0', role: 'conclusion' }],
  },

  'Abbrevs::ToPoly.affineIndependent': {
    caption: 'AffineIndependent ![p₁, p₂, p₃] ↔ LinearIndependent ![p₁ − p₂, p₃ − p₂].',
    points: {
      p2: { x: 0.3, y: 0.2, label: 'p₂', labelOffset: [-13, 10], role: 'given' },
      p1: { x: 3.6, y: 0.4, label: 'p₁', labelOffset: [13, 10], role: 'given' },
      p3: { x: 1.6, y: 2.3, label: 'p₃', labelOffset: [0, -14], role: 'given' },
    },
    polygons: [{ vertices: ['p2', 'p1', 'p3'], role: 'conclusion', opacity: 0.7 }],
    segments: [
      { from: 'p2', to: 'p1', role: 'conclusion', arrow: true },
      { from: 'p2', to: 'p3', role: 'conclusion', arrow: true },
    ],
  },

  'Abbrevs::ToPoly.collinear': {
    caption: 'Collinear {p₁, p₂, p₃} ↔ ¬ LinearIndependent ![p₁ − p₂, p₃ − p₂].',
    points: {
      p1: { x: 0.3, y: 0.3, label: 'p₁', labelOffset: [0, 15], role: 'conclusion' },
      p2: { x: 2.1, y: 1.0, label: 'p₂', labelOffset: [0, 15], role: 'conclusion' },
      p3: { x: 3.9, y: 1.7, label: 'p₃', labelOffset: [0, 15], role: 'conclusion' },
    },
    lines: [{ p1: 'p1', p2: 'p3', role: 'conclusion' }],
  },

  'Abbrevs::ToPoly.angle_eq_pi_div_two': {
    caption: 'InnerProductGeometry.angle A B = π / 2 ↔ ⟨A, B⟩ = 0.',
    points: {
      O: { x: 0.4, y: 0.2, label: '0', labelOffset: [-12, 12] },
      A: { x: 3.2, y: 0.2, labelOffset: [12, 8], role: 'given' },
      B: { x: 0.4, y: 2.3, labelOffset: [-12, -8], role: 'given' },
    },
    segments: [
      { from: 'O', to: 'A', role: 'given', arrow: true },
      { from: 'O', to: 'B', role: 'given', arrow: true },
    ],
    angles: [{ a: 'A', vertex: 'O', c: 'B', role: 'conclusion', rightAngle: true, radius: 13 }],
  },

  "Abbrevs::ToPoly.angle_eq_pi_div_two'": {
    caption: '∠ p₁ p₂ p₃ = π / 2 ↔ ⟨p₁ − p₂, p₃ − p₂⟩ = 0.',
    points: {
      p2: { x: 0.4, y: 0.2, label: 'p₂', labelOffset: [-13, 12], role: 'given' },
      p1: { x: 3.4, y: 0.2, label: 'p₁', labelOffset: [12, 8], role: 'given' },
      p3: { x: 0.4, y: 2.3, label: 'p₃', labelOffset: [-12, -8], role: 'given' },
    },
    segments: [
      { from: 'p2', to: 'p1', role: 'given', arrow: true },
      { from: 'p2', to: 'p3', role: 'given', arrow: true },
    ],
    angles: [{ a: 'p1', vertex: 'p2', c: 'p3', role: 'conclusion', rightAngle: true, radius: 13 }],
  },

  'Abbrevs::ToPoly.sin_angle': {
    caption: 'sin(angle A B) = |A₀B₁ − A₁B₀| / (‖A‖ · ‖B‖).',
    points: {
      O: { x: 0, y: 0, label: '0', labelOffset: [-12, 12] },
      A: { x: 3.1, y: 0.2, labelOffset: [12, 8], role: 'given' },
      B: { x: 1.5, y: 2.1, labelOffset: [0, -14], role: 'given' },
    },
    segments: [
      { from: 'O', to: 'A', role: 'given', arrow: true },
      { from: 'O', to: 'B', role: 'given', arrow: true },
    ],
    angles: [{ a: 'A', vertex: 'O', c: 'B', role: 'conclusion', radius: 24, label: 'sin θ' }],
  },

  "Abbrevs::ToPoly.sin_angle'": {
    caption: 'sin(∠ p₁ p₂ p₃) = |det(p₁−p₂, p₃−p₂)| / (‖p₁−p₂‖ · ‖p₃−p₂‖).',
    points: {
      p2: { x: 0.2, y: 0.2, label: 'p₂', labelOffset: [-13, 11] },
      p1: { x: 3.4, y: 0.3, label: 'p₁', labelOffset: [12, 8], role: 'given' },
      p3: { x: 1.6, y: 2.2, label: 'p₃', labelOffset: [0, -14], role: 'given' },
    },
    segments: [
      { from: 'p2', to: 'p1', role: 'given', arrow: true },
      { from: 'p2', to: 'p3', role: 'given', arrow: true },
    ],
    angles: [{ a: 'p1', vertex: 'p2', c: 'p3', role: 'conclusion', radius: 24, label: 'sin θ' }],
  },

  'Abbrevs::ToPoly.sameRay': {
    caption: 'SameRay ℝ A B ↔ collinear (det = 0) ∧ ⟨A, B⟩ ≥ 0.',
    points: {
      O: { x: 0.2, y: 0.3, label: '0', labelOffset: [-12, 12] },
      A: { x: 2.1, y: 1.0, labelOffset: [0, -14], role: 'given' },
      B: { x: 3.9, y: 1.65, labelOffset: [0, -14], role: 'conclusion' },
    },
    rays: [{ from: 'O', through: 'B', role: 'conclusion' }],
    segments: [
      { from: 'O', to: 'A', role: 'given', arrow: true },
      { from: 'O', to: 'B', role: 'conclusion', arrow: true },
    ],
  },

  'Abbrevs::ToPoly.wbtw': {
    caption: 'Wbtw ℝ p₁ p p₂ ↔ collinear ∧ ⟨p₁ − p, p₂ − p⟩ ≤ 0.',
    points: {
      p1: { x: 0.2, y: 0, label: 'p₁', labelOffset: [0, 16], role: 'given' },
      p: { x: 2.1, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      p2: { x: 4.0, y: 0, label: 'p₂', labelOffset: [0, 16], role: 'given' },
    },
    segments: [
      { from: 'p', to: 'p1', role: 'conclusion', arrow: true },
      { from: 'p', to: 'p2', role: 'conclusion', arrow: true },
    ],
    labels: [{ x: 2.1, y: 0.65, text: '⟨p₁−p, p₂−p⟩ ≤ 0', role: 'conclusion' }],
  },

  'Abbrevs::ToPoly.sbtw': {
    caption: 'Sbtw ℝ p₁ p p₂ ↔ collinear ∧ ⟨p₁ − p, p₂ − p⟩ < 0.',
    points: {
      p1: { x: 0.2, y: 0, label: 'p₁', labelOffset: [0, 16], role: 'given' },
      p: { x: 2.1, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      p2: { x: 4.0, y: 0, label: 'p₂', labelOffset: [0, 16], role: 'given' },
    },
    segments: [
      { from: 'p', to: 'p1', role: 'conclusion', arrow: true },
      { from: 'p', to: 'p2', role: 'conclusion', arrow: true },
    ],
    labels: [{ x: 2.1, y: 0.65, text: '⟨p₁−p, p₂−p⟩ < 0', role: 'conclusion' }],
  },

  'Abbrevs::ToPoly.IsConvexQuad': {
    caption: 'Polynomial form of IsConvexQuad p₁ p₂ p₃ p₄ (uniform corner cross-product sign + distinct edges).',
    points: {
      p1: { x: 0.3, y: 0.2, label: 'p₁', labelOffset: [-13, 10] },
      p2: { x: 3.4, y: 0.0, label: 'p₂', labelOffset: [13, 10] },
      p3: { x: 3.9, y: 2.2, label: 'p₃', labelOffset: [13, -10] },
      p4: { x: 0.9, y: 2.5, label: 'p₄', labelOffset: [-13, -10] },
    },
    polygons: [{ vertices: ['p1', 'p2', 'p3', 'p4'], role: 'conclusion', opacity: 0.8 }],
  },

  // === 60–76. PARALLEL, CONGRUENT, SIMILAR LEMMAS ===
  'Abbrevs::ne_of_ncoll': {
    caption: 'NonCollinear A B C ⊢ A ≠ B ∧ A ≠ C ∧ B ≠ C.',
    points: {
      A: { x: 0.2, y: 0.1, labelOffset: [-13, 10], role: 'conclusion' },
      B: { x: 3.8, y: 0.1, labelOffset: [13, 10], role: 'conclusion' },
      C: { x: 1.8, y: 2.4, labelOffset: [0, -14], role: 'conclusion' },
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'given', opacity: 0.6 }],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', label: '≠' },
      { from: 'B', to: 'C', role: 'conclusion', label: '≠' },
      { from: 'C', to: 'A', role: 'conclusion', label: '≠' },
    ],
  },

  'Abbrevs::ang_comm': {
    caption: '∠ABC = ∠CBA.',
    points: {
      B: { x: 0.4, y: 0.2, labelOffset: [-14, 10], role: 'given' },
      A: { x: 2.2, y: 2.4, labelOffset: [0, -14] },
      C: { x: 3.8, y: 0.2, labelOffset: [14, 10] },
    },
    segments: [
      { from: 'B', to: 'A', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
    ],
    angles: [
      { a: 'A', vertex: 'B', c: 'C', role: 'given', radius: 22, label: 'θ' },
      { a: 'C', vertex: 'B', c: 'A', role: 'conclusion', radius: 31, label: 'θ' },
    ],
  },

  'Abbrevs::Parallel.symm': {
    caption: 'Parallel A B C D ↔ Parallel C D A B.',
    points: {
      A: { x: 0.4, y: 1.8, labelOffset: [0, -13] },
      B: { x: 3.6, y: 1.8, labelOffset: [0, -13] },
      C: { x: 0.6, y: 0.4, labelOffset: [0, 15] },
      D: { x: 3.8, y: 0.4, labelOffset: [0, 15] },
    },
    lines: [
      { p1: 'A', p2: 'B', role: 'given', parallelMarks: 1 },
      { p1: 'C', p2: 'D', role: 'conclusion', parallelMarks: 1 },
    ],
  },

  'Abbrevs::Parallel.comm': {
    caption: 'Parallel A B C D ↔ Parallel B A C D (flip first line endpoints).',
    points: {
      A: { x: 0.4, y: 1.8, labelOffset: [0, -13], role: 'conclusion' },
      B: { x: 3.6, y: 1.8, labelOffset: [0, -13], role: 'conclusion' },
      C: { x: 0.6, y: 0.4, labelOffset: [0, 15] },
      D: { x: 3.8, y: 0.4, labelOffset: [0, 15] },
    },
    lines: [
      { p1: 'A', p2: 'B', role: 'conclusion', parallelMarks: 1 },
      { p1: 'C', p2: 'D', role: 'given', parallelMarks: 1 },
    ],
  },

  "Abbrevs::Parallel.comm'": {
    caption: 'Parallel A B C D ↔ Parallel A B D C (flip second line endpoints).',
    points: {
      A: { x: 0.4, y: 1.8, labelOffset: [0, -13] },
      B: { x: 3.6, y: 1.8, labelOffset: [0, -13] },
      C: { x: 0.6, y: 0.4, labelOffset: [0, 15], role: 'conclusion' },
      D: { x: 3.8, y: 0.4, labelOffset: [0, 15], role: 'conclusion' },
    },
    lines: [
      { p1: 'A', p2: 'B', role: 'given', parallelMarks: 1 },
      { p1: 'C', p2: 'D', role: 'conclusion', parallelMarks: 1 },
    ],
  },

  'Abbrevs::Parallel.sameRay_of_sameSide': {
    caption: 'Parallel A B C D & SameSide A D B C ⊢ SameRay (A − B) (D − C).',
    points: {
      A: { x: 0.3, y: 1.9, labelOffset: [-12, -10] },
      B: { x: 2.6, y: 1.9, labelOffset: [12, -10] },
      D: { x: 0.6, y: 0.4, labelOffset: [-12, 12] },
      C: { x: 2.9, y: 0.4, labelOffset: [12, 12] },
    },
    segments: [
      { from: 'B', to: 'A', role: 'conclusion', arrow: true, parallelMarks: 1 },
      { from: 'C', to: 'D', role: 'conclusion', arrow: true, parallelMarks: 1 },
      { from: 'B', to: 'C', role: 'given', dashed: true },
    ],
  },

  'Abbrevs::Congruent.symm': {
    caption: 'Congruent A B C D E F ⊢ Congruent D E F A B C.',
    points: {
      A: { x: 0.7, y: 2.1, labelOffset: [0, -13] },
      B: { x: 0.0, y: 0.0, labelOffset: [-12, 10] },
      C: { x: 2.0, y: 0.2, labelOffset: [12, 10] },
      D: { x: 3.7, y: 2.1, labelOffset: [0, -13] },
      E: { x: 3.0, y: 0.0, labelOffset: [-12, 10] },
      F: { x: 5.0, y: 0.2, labelOffset: [12, 10] },
    },
    polygons: [
      { vertices: ['A', 'B', 'C'], role: 'given' },
      { vertices: ['D', 'E', 'F'], role: 'conclusion' },
    ],
    labels: [{ x: 2.5, y: 1.2, text: '≅', role: 'conclusion' }],
  },

  'Abbrevs::Congruent.similar': {
    caption: 'Congruent A B C D E F ⊢ Similar A B C D E F (scale factor k = 1).',
    points: {
      A: { x: 0.7, y: 2.1, labelOffset: [0, -13] },
      B: { x: 0.0, y: 0.0, labelOffset: [-12, 10] },
      C: { x: 2.0, y: 0.2, labelOffset: [12, 10] },
      D: { x: 3.7, y: 2.1, labelOffset: [0, -13] },
      E: { x: 3.0, y: 0.0, labelOffset: [-12, 10] },
      F: { x: 5.0, y: 0.2, labelOffset: [12, 10] },
    },
    polygons: [
      { vertices: ['A', 'B', 'C'], role: 'given' },
      { vertices: ['D', 'E', 'F'], role: 'conclusion' },
    ],
    labels: [{ x: 2.5, y: 1.2, text: '≅ ⇒ ~ (k=1)', role: 'conclusion' }],
  },

  'Abbrevs::Similar.refl': {
    caption: 'Similar A B C A B C (reflexivity, k = 1).',
    points: {
      A: { x: 1.5, y: 2.3, labelOffset: [0, -14] },
      B: { x: 0.2, y: 0.1, labelOffset: [-13, 10] },
      C: { x: 3.4, y: 0.2, labelOffset: [13, 10] },
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'conclusion', opacity: 0.8 }],
  },

  'Abbrevs::Similar.symm': makeSimRatio('Similar A B C D E F ⊢ Similar D E F A B C (scale 1/k).', ['AB', 'BC', 'CA'], ['DE', 'EF', 'FD'], 'k ↔ 1/k'),

  'Abbrevs::Similar.trans': {
    caption: 'Similar A B C D E F & Similar D E F G H I ⊢ Similar A B C G H I.',
    points: {
      A: { x: 0.6, y: 2.1, labelOffset: [0, -13] },
      B: { x: 0.0, y: 0.1, labelOffset: [-11, 10] },
      C: { x: 1.7, y: 0.2, labelOffset: [11, 10] },
      D: { x: 2.7, y: 1.6, labelOffset: [0, -13] },
      E: { x: 2.25, y: 0.15, labelOffset: [-11, 10] },
      F: { x: 3.5, y: 0.23, labelOffset: [11, 10] },
      G: { x: 4.35, y: 1.25, labelOffset: [0, -13] },
      H: { x: 4.0, y: 0.2, labelOffset: [-11, 10] },
      I: { x: 4.9, y: 0.26, labelOffset: [11, 10] },
    },
    polygons: [
      { vertices: ['A', 'B', 'C'], role: 'conclusion' },
      { vertices: ['D', 'E', 'F'], role: 'given' },
      { vertices: ['G', 'H', 'I'], role: 'conclusion' },
    ],
  },

  'Abbrevs::Similar.cross_AB_BC': makeSimRatio('Similar A B C D E F ⊢ AB · EF = BC · DE.', ['AB', 'BC'], ['DE', 'EF'], 'AB·EF = BC·DE'),
  'Abbrevs::Similar.cross_BC_CA': makeSimRatio('Similar A B C D E F ⊢ BC · FD = CA · EF.', ['BC', 'CA'], ['EF', 'FD'], 'BC·FD = CA·EF'),
  'Abbrevs::Similar.cross_CA_AB': makeSimRatio('Similar A B C D E F ⊢ CA · DE = AB · FD.', ['CA', 'AB'], ['FD', 'DE'], 'CA·DE = AB·FD'),
  'Abbrevs::Similar.side_AB_BC': makeSimRatio('Similar A B C D E F ⊢ AB / DE = BC / EF.', ['AB', 'BC'], ['DE', 'EF'], 'AB/DE = BC/EF'),
  'Abbrevs::Similar.side_BC_CA': makeSimRatio('Similar A B C D E F ⊢ BC / EF = CA / FD.', ['BC', 'CA'], ['EF', 'FD'], 'BC/EF = CA/FD'),
  'Abbrevs::Similar.side_CA_AB': makeSimRatio('Similar A B C D E F ⊢ CA / FD = AB / DE.', ['CA', 'AB'], ['FD', 'DE'], 'CA/FD = AB/DE'),

  // === 77–94. QUADRILATERAL HELPER LEMMAS ===
  'Abbrevs::IsRectangle.ne_AB': makeQuadBase(RECT_PTS, 'IsRectangle A B C D ⊢ A ≠ B.', {
    segments: [{ from: 'A', to: 'B', role: 'conclusion', label: 'A ≠ B' }, { from: 'B', to: 'C', role: 'base' }, { from: 'C', to: 'D', role: 'base' }, { from: 'D', to: 'A', role: 'base' }],
  }),
  'Abbrevs::IsRectangle.ne_BC': makeQuadBase(RECT_PTS, 'IsRectangle A B C D ⊢ B ≠ C.', {
    segments: [{ from: 'A', to: 'B', role: 'base' }, { from: 'B', to: 'C', role: 'conclusion', label: 'B ≠ C' }, { from: 'C', to: 'D', role: 'base' }, { from: 'D', to: 'A', role: 'base' }],
  }),
  'Abbrevs::IsRectangle.inner_eq_zero': makeQuadBase(RECT_PTS, 'IsRectangle A B C D ⊢ ⟨A − B, C − B⟩ = 0.', {
    angles: [{ a: 'A', vertex: 'B', c: 'C', role: 'conclusion', rightAngle: true, radius: 13 }],
  }),
  'Abbrevs::IsRectangle.eq_add_sub': makeQuadBase(RECT_PTS, 'IsRectangle A B C D ⊢ D = A + C − B.', {
    points: { ...RECT_PTS, D: { ...RECT_PTS.D, role: 'conclusion' } },
    segments: [{ from: 'B', to: 'A', role: 'given', arrow: true }, { from: 'B', to: 'C', role: 'given', arrow: true }, { from: 'A', to: 'D', role: 'conclusion', dashed: true }, { from: 'C', to: 'D', role: 'conclusion', dashed: true }],
  }),
  'Abbrevs::IsRectangle.isConvexQuad': makeQuadBase(RECT_PTS, 'IsRectangle A B C D ⊢ IsConvexQuad A B C D.', {
    polygons: [{ vertices: ['A', 'B', 'C', 'D'], role: 'conclusion', opacity: 0.8 }],
  }),
  'Abbrevs::IsRectangle.isParallelogram': makeQuadBase(RECT_PTS, 'IsRectangle A B C D ⊢ IsParallelogram A B C D.', {
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', parallelMarks: 1 },
      { from: 'D', to: 'C', role: 'conclusion', parallelMarks: 1 },
      { from: 'A', to: 'D', role: 'conclusion', parallelMarks: 2 },
      { from: 'B', to: 'C', role: 'conclusion', parallelMarks: 2 },
    ],
  }),

  'Abbrevs::IsRhombus.ne_AB': makeQuadBase(RHOMBUS_PTS, 'IsRhombus A B C D ⊢ A ≠ B.', {
    segments: [{ from: 'A', to: 'B', role: 'conclusion', label: 'A ≠ B' }, { from: 'B', to: 'C', role: 'base' }, { from: 'C', to: 'D', role: 'base' }, { from: 'D', to: 'A', role: 'base' }],
  }),
  'Abbrevs::IsRhombus.ne_CB': makeQuadBase(RHOMBUS_PTS, 'IsRhombus A B C D ⊢ C ≠ B.', {
    segments: [{ from: 'A', to: 'B', role: 'base' }, { from: 'B', to: 'C', role: 'conclusion', label: 'C ≠ B' }, { from: 'C', to: 'D', role: 'base' }, { from: 'D', to: 'A', role: 'base' }],
  }),
  'Abbrevs::IsRhombus.diags_perp': makeQuadBase(RHOMBUS_PTS, 'IsRhombus A B C D ⊢ diagonals AC ⊥ BD (⟨C − A, D − B⟩ = 0).', {
    points: { ...RHOMBUS_PTS, M: { x: 2.0, y: 1.2, hidden: true } },
    segments: [
      { from: 'A', to: 'B', role: 'given', ticks: 1 },
      { from: 'B', to: 'C', role: 'given', ticks: 1 },
      { from: 'C', to: 'D', role: 'given', ticks: 1 },
      { from: 'D', to: 'A', role: 'given', ticks: 1 },
      { from: 'A', to: 'C', role: 'conclusion', dashed: true },
      { from: 'B', to: 'D', role: 'conclusion', dashed: true },
    ],
    angles: [{ a: 'A', vertex: 'M', c: 'D', role: 'conclusion', rightAngle: true, radius: 11 }],
  }),
  'Abbrevs::IsRhombus.eq_add_sub': makeQuadBase(RHOMBUS_PTS, 'IsRhombus A B C D ⊢ D = A + C − B.', {
    points: { ...RHOMBUS_PTS, D: { ...RHOMBUS_PTS.D, role: 'conclusion' } },
    segments: [{ from: 'B', to: 'A', role: 'given', arrow: true }, { from: 'B', to: 'C', role: 'given', arrow: true }, { from: 'A', to: 'D', role: 'conclusion', dashed: true }, { from: 'C', to: 'D', role: 'conclusion', dashed: true }],
  }),
  'Abbrevs::IsRhombus.isParallelogram': makeQuadBase(RHOMBUS_PTS, 'IsRhombus A B C D ⊢ IsParallelogram A B C D.', {
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', parallelMarks: 1 },
      { from: 'D', to: 'C', role: 'conclusion', parallelMarks: 1 },
      { from: 'A', to: 'D', role: 'conclusion', parallelMarks: 2 },
      { from: 'B', to: 'C', role: 'conclusion', parallelMarks: 2 },
    ],
  }),

  'Abbrevs::IsSquareQuad.inner_eq_zero': makeQuadBase(SQUARE_PTS, 'IsSquareQuad A B C D ⊢ ⟨A − B, C − B⟩ = 0.', {
    angles: [{ a: 'A', vertex: 'B', c: 'C', role: 'conclusion', rightAngle: true, radius: 13 }],
  }),
  'Abbrevs::IsSquareQuad.ne_AB': makeQuadBase(SQUARE_PTS, 'IsSquareQuad A B C D ⊢ A ≠ B.', {
    segments: [{ from: 'A', to: 'B', role: 'conclusion', label: 'A ≠ B' }, { from: 'B', to: 'C', role: 'base' }, { from: 'C', to: 'D', role: 'base' }, { from: 'D', to: 'A', role: 'base' }],
  }),
  'Abbrevs::IsSquareQuad.ne_CB': makeQuadBase(SQUARE_PTS, 'IsSquareQuad A B C D ⊢ C ≠ B.', {
    segments: [{ from: 'A', to: 'B', role: 'base' }, { from: 'B', to: 'C', role: 'conclusion', label: 'C ≠ B' }, { from: 'C', to: 'D', role: 'base' }, { from: 'D', to: 'A', role: 'base' }],
  }),
  'Abbrevs::IsSquareQuad.eq_add_sub': makeQuadBase(SQUARE_PTS, 'IsSquareQuad A B C D ⊢ D = A + C − B.', {
    points: { ...SQUARE_PTS, D: { ...SQUARE_PTS.D, role: 'conclusion' } },
    segments: [{ from: 'B', to: 'A', role: 'given', arrow: true }, { from: 'B', to: 'C', role: 'given', arrow: true }, { from: 'A', to: 'D', role: 'conclusion', dashed: true }, { from: 'C', to: 'D', role: 'conclusion', dashed: true }],
  }),
  'Abbrevs::IsSquareQuad.ang_eq_90': makeQuadBase(SQUARE_PTS, 'IsSquareQuad A B C D ⊢ all four interior angles equal 90°.', {
    angles: [
      { a: 'A', vertex: 'B', c: 'C', role: 'conclusion', rightAngle: true, radius: 11 },
      { a: 'B', vertex: 'C', c: 'D', role: 'conclusion', rightAngle: true, radius: 11 },
      { a: 'C', vertex: 'D', c: 'A', role: 'conclusion', rightAngle: true, radius: 11 },
      { a: 'D', vertex: 'A', c: 'B', role: 'conclusion', rightAngle: true, radius: 11 },
    ],
  }),

  'Abbrevs::IsParallelogram.eq_add_sub': makeQuadBase(PGRAM_PTS, 'IsParallelogram A B C D ⊢ D = A + C − B.', {
    points: { ...PGRAM_PTS, D: { ...PGRAM_PTS.D, role: 'conclusion' } },
    segments: [{ from: 'B', to: 'A', role: 'given', arrow: true }, { from: 'B', to: 'C', role: 'given', arrow: true }, { from: 'A', to: 'D', role: 'conclusion', dashed: true }, { from: 'C', to: 'D', role: 'conclusion', dashed: true }],
  }),
  'Abbrevs::IsParallelogram.isConvexQuad': makeQuadBase(PGRAM_PTS, 'IsParallelogram A B C D ⊢ IsConvexQuad A B C D.', {
    polygons: [{ vertices: ['A', 'B', 'C', 'D'], role: 'conclusion', opacity: 0.8 }],
  }),

  // === 95–102. INTERIOR ANGLE, SBTW, AREA, CYCLIC QUAD ===
  'Abbrevs::inside_ang_of_inside_convex_quad': {
    caption: 'E inside convex quad ABCD ⊢ E lies inside all four corner angles.',
    points: {
      ...CONVEX_QUAD_PTS,
      E: { x: 2.1, y: 1.2, labelOffset: [12, -8], role: 'conclusion' },
    },
    polygons: [{ vertices: ['A', 'B', 'C', 'D'], role: 'given', opacity: 0.7 }],
    segments: [
      { from: 'E', to: 'A', role: 'conclusion', dashed: true },
      { from: 'E', to: 'B', role: 'conclusion', dashed: true },
      { from: 'E', to: 'C', role: 'conclusion', dashed: true },
      { from: 'E', to: 'D', role: 'conclusion', dashed: true },
    ],
  },

  'Abbrevs::ang_eq_of_sbtw': {
    caption: 'Sbtw A B C ⊢ ∠BAD = ∠CAD.',
    points: {
      A: { x: 0.2, y: 0.2, labelOffset: [-12, 12], role: 'given' },
      B: { x: 2.0, y: 0.2, labelOffset: [0, 15], role: 'given' },
      C: { x: 3.8, y: 0.2, labelOffset: [0, 15] },
      D: { x: 2.6, y: 2.3, labelOffset: [10, -12] },
    },
    segments: [
      { from: 'A', to: 'C', role: 'given' },
      { from: 'A', to: 'D', role: 'base' },
    ],
    angles: [
      { a: 'B', vertex: 'A', c: 'D', role: 'given', radius: 22, label: 'θ' },
      { a: 'C', vertex: 'A', c: 'D', role: 'conclusion', radius: 31, label: 'θ' },
    ],
  },

  'Abbrevs::ang_add_ang_eq_of_sbtw': {
    caption: 'Sbtw A B C & B ≠ P ⊢ ∠APB + ∠BPC = ∠APC.',
    points: {
      A: { x: 0.2, y: 0.2, labelOffset: [-12, 11], role: 'given' },
      B: { x: 2.1, y: 0.2, labelOffset: [0, 15], role: 'given' },
      C: { x: 4.0, y: 0.2, labelOffset: [12, 11], role: 'given' },
      P: { x: 1.9, y: 2.4, labelOffset: [0, -14], role: 'given' },
    },
    segments: [
      { from: 'A', to: 'C', role: 'given' },
      { from: 'P', to: 'A', role: 'base' },
      { from: 'P', to: 'B', role: 'conclusion', dashed: true },
      { from: 'P', to: 'C', role: 'base' },
    ],
    angles: [
      { a: 'A', vertex: 'P', c: 'B', role: 'conclusion', radius: 22, label: 'α' },
      { a: 'B', vertex: 'P', c: 'C', role: 'conclusion', radius: 26, label: 'β' },
    ],
  },

  'Abbrevs::dist_add_dist_of_sbtw': {
    caption: 'Sbtw A B C ⊢ dist A B + dist B C = dist A C.',
    points: {
      A: { x: 0.0, y: 0, labelOffset: [0, 16] },
      B: { x: 1.7, y: 0, labelOffset: [0, 16], role: 'given' },
      C: { x: 4.2, y: 0, labelOffset: [0, 16] },
    },
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', label: 'AB' },
      { from: 'B', to: 'C', role: 'conclusion', label: 'BC' },
    ],
    betweenBrackets: [{ from: 'A', mid: 'B', to: 'C', role: 'conclusion', offset: -26, label: 'AB + BC = AC' }],
  },

  'Abbrevs::sbtw_of_sbtw_of_dist_lt': {
    caption: 'Sbtw A B D, Sbtw A C D, and dist C D < dist B D ⊢ Sbtw B C D.',
    points: {
      A: { x: 0.0, y: 0, labelOffset: [0, 16] },
      B: { x: 1.4, y: 0, labelOffset: [0, 16], role: 'given' },
      C: { x: 3.1, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      D: { x: 4.4, y: 0, labelOffset: [0, 16] },
    },
    lines: [{ p1: 'A', p2: 'D', role: 'base' }],
    betweenBrackets: [
      { from: 'A', mid: 'B', to: 'D', role: 'given', offset: -24, label: 'A–B–D' },
      { from: 'B', mid: 'C', to: 'D', role: 'conclusion', offset: 30, label: 'B–C–D (CD < BD)' },
    ],
  },

  'Abbrevs::area_of_right_tri': {
    caption: '∠ABC = 90° ⊢ △ABC = (AB · BC) / 2.',
    points: {
      A: { x: 0.0, y: 2.2, labelOffset: [-13, -6] },
      B: { x: 0.0, y: 0.0, labelOffset: [-13, 12] },
      C: { x: 3.3, y: 0.0, labelOffset: [13, 12] },
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'conclusion', opacity: 0.8 }],
    segments: [
      { from: 'A', to: 'B', role: 'given', label: 'h' },
      { from: 'B', to: 'C', role: 'given', label: 'b' },
      { from: 'A', to: 'C', role: 'base' },
    ],
    angles: [{ a: 'A', vertex: 'B', c: 'C', role: 'given', rightAngle: true, radius: 13 }],
    labels: [{ x: 1.2, y: 0.75, text: '½ b·h', role: 'conclusion' }],
  },

  'Abbrevs::Concyclic': {
    caption: 'Concyclic A B C D ↔ ∃ O with OA = OB = OC = OD.',
    points: {
      O: { x: 0, y: 0, labelOffset: [12, 10], role: 'conclusion' },
      A: { x: -1.35, y: 0.95, labelOffset: [-12, -10] },
      B: { x: 1.1, y: 1.24, labelOffset: [12, -10] },
      C: { x: 1.5, y: -0.7, labelOffset: [14, 6] },
      D: { x: -0.95, y: -1.35, labelOffset: [-12, 12] },
    },
    circles: [{ center: 'O', through: 'A', role: 'conclusion' }],
    segments: [
      { from: 'O', to: 'A', role: 'conclusion', ticks: 1, dashed: true },
      { from: 'O', to: 'B', role: 'conclusion', ticks: 1, dashed: true },
      { from: 'O', to: 'C', role: 'conclusion', ticks: 1, dashed: true },
      { from: 'O', to: 'D', role: 'conclusion', ticks: 1, dashed: true },
    ],
  },

  'Abbrevs::IsCyclicQuad': {
    caption: 'IsCyclicQuad A B C D ↔ IsConvexQuad A B C D ∧ Concyclic A B C D.',
    points: {
      O: { x: 0, y: 0, hidden: true },
      A: { x: -1.35, y: 0.95, labelOffset: [-12, -10] },
      B: { x: 1.1, y: 1.24, labelOffset: [12, -10] },
      C: { x: 1.5, y: -0.7, labelOffset: [14, 6] },
      D: { x: -0.95, y: -1.35, labelOffset: [-12, 12] },
    },
    circles: [{ center: 'O', through: 'A', role: 'conclusion' }],
    polygons: [{ vertices: ['A', 'B', 'C', 'D'], role: 'conclusion', opacity: 0.7 }],
  },
};

const indexPath = path.join(root, 'src', 'data', 'theorems.json');
const indexData = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
const publicIds = indexData.theorems
  .filter((t) => t.fileId === 'Abbrevs' && !t.isPrivate)
  .map((t) => t.id);

const missing = publicIds.filter((id) => !abbrevsDiagrams[id]);
const extra = Object.keys(abbrevsDiagrams).filter((id) => !publicIds.includes(id));

if (missing.length > 0 || extra.length > 0) {
  console.error('Abbrevs coverage mismatch!', { missing, extra });
  process.exit(1);
}

const outPath = path.join(root, 'src', 'data', 'diagrams', 'abbrevs.json');
fs.writeFileSync(outPath, JSON.stringify(abbrevsDiagrams, null, 2) + '\n', 'utf8');
console.log(
  `Wrote ${Object.keys(abbrevsDiagrams).length} Abbrevs SVG specs (100% of ${publicIds.length} public declarations) -> src/data/diagrams/abbrevs.json`
);
