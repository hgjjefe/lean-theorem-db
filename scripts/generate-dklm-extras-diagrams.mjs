import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outPath = path.resolve(__dirname, '..', 'src', 'data', 'diagrams', 'dklmExtras.json');

const pt = (x, y, labelOffset = [0, -14], role = 'base', extra = {}) => ({
  x: Number(x.toFixed(3)),
  y: Number(y.toFixed(3)),
  labelOffset,
  role,
  ...extra,
});

const rayPt = (ox, oy, deg, r) => [
  ox + r * Math.cos((deg * Math.PI) / 180),
  oy + r * Math.sin((deg * Math.PI) / 180),
];

const diagrams = {
  // ==================== DKLM.SbtwTest (16) ====================
  'Theory.DKLM.SbtwTest::SbtwList': {
    caption: 'SbtwList [P₁, P₂, P₃, P₄]: points in strictly increasing order along a single line.',
    points: {
      P1: pt(0, 0, [0, 16], 'conclusion', { label: 'P₁' }),
      P2: pt(1.5, 0, [0, 16], 'conclusion', { label: 'P₂' }),
      P3: pt(3.0, 0, [0, 16], 'conclusion', { label: 'P₃' }),
      P4: pt(4.5, 0, [0, 16], 'conclusion', { label: 'P₄' }),
    },
    lines: [{ p1: 'P1', p2: 'P4', role: 'conclusion' }],
    betweenBrackets: [{ from: 'P1', mid: 'P2', to: 'P4', role: 'conclusion', offset: 18, label: 't₁ < t₂ < t₃ < t₄' }],
  },

  'Theory.DKLM.SbtwTest::SbtwList.of_sbtw': {
    caption: 'Sbtw A B C ⟹ SbtwList [A, B, C].',
    points: {
      A: pt(0, 0, [0, 16], 'given'),
      B: pt(2.1, 0, [0, 16], 'given'),
      C: pt(4.5, 0, [0, 16], 'given'),
    },
    lines: [{ p1: 'A', p2: 'C', role: 'conclusion' }],
    betweenBrackets: [{ from: 'A', mid: 'B', to: 'C', role: 'conclusion', offset: 18, label: '[A, B, C]' }],
  },

  'Theory.DKLM.SbtwTest::SbtwList.to_sbtw': {
    caption: 'SbtwList [X, Y, Z] ⟹ Sbtw X Y Z.',
    points: {
      X: pt(0, 0, [0, 16], 'given'),
      Y: pt(2.2, 0, [0, 16], 'conclusion'),
      Z: pt(4.5, 0, [0, 16], 'given'),
    },
    lines: [{ p1: 'X', p2: 'Z', role: 'given' }],
    betweenBrackets: [{ from: 'X', mid: 'Y', to: 'Z', role: 'conclusion', offset: 18, label: 'Sbtw' }],
  },

  'Theory.DKLM.SbtwTest::sbtwList_triple_iff': {
    caption: 'Exact equivalence for 3 points: SbtwList [A, B, C] ↔ Sbtw A B C.',
    points: {
      A: pt(0, 0, [0, 16], 'conclusion'),
      B: pt(2.1, 0, [0, 16], 'conclusion'),
      C: pt(4.4, 0, [0, 16], 'conclusion'),
    },
    lines: [{ p1: 'A', p2: 'C', role: 'conclusion' }],
    betweenBrackets: [{ from: 'A', mid: 'B', to: 'C', role: 'conclusion', offset: 18, label: 'SbtwList ↔ Sbtw' }],
  },

  'Theory.DKLM.SbtwTest::SbtwList.reverse': {
    caption: 'Reversing an SbtwList chain preserves strict linear order.',
    points: {
      P1: pt(0, 0, [0, 16], 'given', { label: 'P₁' }),
      P2: pt(1.5, 0, [0, 16], 'given', { label: 'P₂' }),
      P3: pt(3.0, 0, [0, 16], 'given', { label: 'P₃' }),
      P4: pt(4.5, 0, [0, 16], 'given', { label: 'P₄' }),
    },
    lines: [{ p1: 'P1', p2: 'P4', role: 'given' }],
    segments: [{ from: 'P4', to: 'P1', role: 'conclusion', arrow: true, label: 'reverse' }],
  },

  'Theory.DKLM.SbtwTest::SbtwList.sublist': {
    caption: 'Any sublist qs of an SbtwList chain ps is also an SbtwList.',
    points: {
      P1: pt(0, 0, [0, 16], 'conclusion', { label: 'P₁' }),
      P2: pt(1.4, 0, [0, 16], 'aux', { label: 'P₂' }),
      P3: pt(2.9, 0, [0, 16], 'conclusion', { label: 'P₃' }),
      P4: pt(4.4, 0, [0, 16], 'conclusion', { label: 'P₄' }),
    },
    lines: [{ p1: 'P1', p2: 'P4', role: 'given' }],
    betweenBrackets: [{ from: 'P1', mid: 'P3', to: 'P4', role: 'conclusion', offset: 18, label: 'qs ⊆ ps' }],
  },

  'Theory.DKLM.SbtwTest::SbtwList.sbtw_of_sublist': {
    caption: 'Extract Sbtw X Y Z directly from forward sublist [X, Y, Z] of an SbtwList.',
    points: {
      P1: pt(0, 0, [0, 16], 'aux', { label: '·' }),
      X: pt(1.1, 0, [0, 16], 'conclusion'),
      Y: pt(2.6, 0, [0, 16], 'conclusion'),
      Z: pt(4.2, 0, [0, 16], 'conclusion'),
      P5: pt(5.2, 0, [0, 16], 'aux', { label: '·' }),
    },
    lines: [{ p1: 'P1', p2: 'P5', role: 'given' }],
    betweenBrackets: [{ from: 'X', mid: 'Y', to: 'Z', role: 'conclusion', offset: 18, label: 'Sbtw X Y Z' }],
  },

  'Theory.DKLM.SbtwTest::SbtwList.sbtw_of_sublist_rev': {
    caption: 'Extract Sbtw X Y Z from reversed sublist [Z, Y, X] of an SbtwList.',
    points: {
      P1: pt(0, 0, [0, 16], 'aux', { label: '·' }),
      Z: pt(1.1, 0, [0, 16], 'conclusion'),
      Y: pt(2.6, 0, [0, 16], 'conclusion'),
      X: pt(4.2, 0, [0, 16], 'conclusion'),
      P5: pt(5.2, 0, [0, 16], 'aux', { label: '·' }),
    },
    lines: [{ p1: 'P1', p2: 'P5', role: 'given' }],
    betweenBrackets: [{ from: 'Z', mid: 'Y', to: 'X', role: 'conclusion', offset: 18, label: 'Sbtw X Y Z' }],
  },

  'Theory.DKLM.SbtwTest::SbtwList.ne_of_sublist': {
    caption: 'Any two points [X, Y] appearing in an SbtwList chain are distinct (X ≠ Y).',
    points: {
      P1: pt(0, 0, [0, 16], 'aux', { label: '·' }),
      X: pt(1.4, 0, [0, 16], 'conclusion'),
      P3: pt(2.8, 0, [0, 16], 'aux', { label: '·' }),
      Y: pt(4.2, 0, [0, 16], 'conclusion'),
    },
    lines: [{ p1: 'P1', p2: 'Y', role: 'given' }],
    segments: [{ from: 'X', to: 'Y', role: 'conclusion', label: 'X ≠ Y' }],
  },

  'Theory.DKLM.SbtwTest::SbtwList.tail': {
    caption: 'Dropping the head P from SbtwList (P :: ps) leaves an SbtwList ps.',
    points: {
      P: pt(0, 0, [0, 16], 'aux'),
      Q1: pt(1.5, 0, [0, 16], 'conclusion', { label: 'Q₁' }),
      Q2: pt(3.0, 0, [0, 16], 'conclusion', { label: 'Q₂' }),
      Q3: pt(4.5, 0, [0, 16], 'conclusion', { label: 'Q₃' }),
    },
    lines: [{ p1: 'P', p2: 'Q3', role: 'given' }],
    betweenBrackets: [{ from: 'Q1', mid: 'Q2', to: 'Q3', role: 'conclusion', offset: 18, label: 'tail ps' }],
  },

  'Theory.DKLM.SbtwTest::SbtwList.extend_right': {
    caption: 'Extend SbtwList (ps ++ [X, Y]) on the right with Sbtw X Y Z → ps ++ [X, Y, Z].',
    points: {
      A: pt(0, 0, [0, 16], 'given'),
      X: pt(1.5, 0, [0, 16], 'given'),
      Y: pt(3.0, 0, [0, 16], 'given'),
      Z: pt(4.6, 0, [0, 16], 'conclusion'),
    },
    lines: [{ p1: 'A', p2: 'Z', role: 'given' }],
    betweenBrackets: [
      { from: 'A', mid: 'X', to: 'Y', role: 'given', offset: 18, label: 'ps++[X,Y]' },
      { from: 'X', mid: 'Y', to: 'Z', role: 'conclusion', offset: -20, label: '+Z' },
    ],
  },

  'Theory.DKLM.SbtwTest::SbtwList.extend_left': {
    caption: 'Extend SbtwList (Y :: Z :: qs) on the left with Sbtw X Y Z → X :: Y :: Z :: qs.',
    points: {
      X: pt(0, 0, [0, 16], 'conclusion'),
      Y: pt(1.6, 0, [0, 16], 'given'),
      Z: pt(3.1, 0, [0, 16], 'given'),
      W: pt(4.6, 0, [0, 16], 'given'),
    },
    lines: [{ p1: 'X', p2: 'W', role: 'given' }],
    betweenBrackets: [
      { from: 'Y', mid: 'Z', to: 'W', role: 'given', offset: 18, label: 'Y::Z::qs' },
      { from: 'X', mid: 'Y', to: 'Z', role: 'conclusion', offset: -20, label: 'X+' },
    ],
  },

  'Theory.DKLM.SbtwTest::SbtwList.merge_two': {
    caption: 'Merge two SbtwList chains overlapping on two consecutive points [X, Y].',
    points: {
      A: pt(0, 0, [0, 16], 'given'),
      X: pt(1.5, 0, [0, 16], 'conclusion'),
      Y: pt(3.0, 0, [0, 16], 'conclusion'),
      B: pt(4.5, 0, [0, 16], 'given'),
    },
    lines: [{ p1: 'A', p2: 'B', role: 'conclusion' }],
    betweenBrackets: [
      { from: 'A', mid: 'X', to: 'Y', role: 'given', offset: 18, label: 'chain 1' },
      { from: 'X', mid: 'Y', to: 'B', role: 'given', offset: -20, label: 'chain 2' },
    ],
  },

  'Theory.DKLM.SbtwTest::SameRayFrom.of_sbtwList_sublist': {
    caption: 'Forward sublist [O, P, Q] in SbtwList yields SameRayFrom O P Q.',
    points: {
      O: pt(0.5, 0, [0, 16], 'given'),
      P: pt(2.3, 0, [0, 16], 'conclusion'),
      Q: pt(4.3, 0, [0, 16], 'conclusion'),
    },
    rays: [{ from: 'O', through: 'Q', role: 'conclusion' }],
    betweenBrackets: [{ from: 'O', mid: 'P', to: 'Q', role: 'given', offset: 18, label: 'SameRayFrom O' }],
  },

  'Theory.DKLM.SbtwTest::SameRayFrom.of_sbtwList_sublist_rev': {
    caption: 'Reversed sublist [Q, P, O] in SbtwList yields SameRayFrom O P Q.',
    points: {
      Q: pt(0.5, 0, [0, 16], 'conclusion'),
      P: pt(2.4, 0, [0, 16], 'conclusion'),
      O: pt(4.3, 0, [0, 16], 'given'),
    },
    rays: [{ from: 'O', through: 'Q', role: 'conclusion' }],
    betweenBrackets: [{ from: 'Q', mid: 'P', to: 'O', role: 'given', offset: 18, label: 'SameRayFrom O' }],
  },

  'Theory.DKLM.SbtwTest::SbtwList.nonCollinear_of_mem': {
    caption: 'If P is off SbtwList chain ps (NonCollinear P A B), then NonCollinear P U V for any U ≠ V in ps.',
    points: {
      P: pt(2.2, 2.5, [0, -14], 'given'),
      A: pt(0.2, 0, [0, 16], 'given'),
      U: pt(1.5, 0, [0, 16], 'conclusion'),
      B: pt(3.0, 0, [0, 16], 'given'),
      V: pt(4.5, 0, [0, 16], 'conclusion'),
    },
    lines: [{ p1: 'A', p2: 'V', role: 'given' }],
    polygons: [{ vertices: ['P', 'U', 'V'], role: 'conclusion', opacity: 0.14 }],
    segments: [
      { from: 'P', to: 'U', role: 'conclusion' },
      { from: 'P', to: 'V', role: 'conclusion' },
    ],
  },

  // ==================== DKLM.RayTest (4) ====================
  'Theory.DKLM.RayTest::cos_sin_eq_of_rayPoint_eq': {
    caption: 'If rayPoint O θ₁ r₁ = rayPoint O θ₂ r₂ (r₁, r₂ > 0), then cos θ₁ = cos θ₂ and sin θ₁ = sin θ₂.',
    points: {
      O: pt(0, 0, [-14, 12], 'given'),
      P: pt(...rayPt(0, 0, 38, 2.8), [14, -8], 'conclusion', { label: 'P₁ = P₂' }),
      X: pt(3.2, 0, [0, 0], 'aux', { hidden: true }),
    },
    rays: [{ from: 'O', through: 'X', role: 'aux', dashed: true }],
    segments: [{ from: 'O', to: 'P', role: 'conclusion' }],
    angles: [{ a: 'X', vertex: 'O', c: 'P', role: 'conclusion', arcs: 1, label: 'θ₁ ≡ θ₂' }],
  },

  'Theory.DKLM.RayTest::angle_eq_of_rayPoint_eq': {
    caption: 'Equal positive-radius rayPoints with |θ₁ − θ₂| < 2π must have identical angles θ₁ = θ₂.',
    points: {
      O: pt(0, 0, [-14, 12], 'given'),
      P: pt(...rayPt(0, 0, 48, 2.8), [14, -8], 'conclusion'),
      X: pt(3.2, 0, [0, 0], 'aux', { hidden: true }),
    },
    rays: [{ from: 'O', through: 'X', role: 'aux', dashed: true }],
    segments: [{ from: 'O', to: 'P', role: 'conclusion' }],
    angles: [{ a: 'X', vertex: 'O', c: 'P', role: 'conclusion', arcs: 1, label: 'θ₁ = θ₂' }],
  },

  'Theory.DKLM.RayTest::rayPoint_add_of_cos_one': {
    caption: 'Shifting angle α by δ with cos δ = 1, sin δ = 0 leaves rayPoint O α r unchanged.',
    points: {
      O: pt(0, 0, [-14, 12], 'given'),
      P: pt(...rayPt(0, 0, 35, 2.4), [14, -8], 'conclusion'),
    },
    circles: [{ center: 'O', through: 'P', role: 'aux', dashed: true }],
    segments: [{ from: 'O', to: 'P', role: 'conclusion', label: 'α + δ' }],
  },

  'Theory.DKLM.RayTest::shift_ccw_data': {
    caption: 'Shifting every angle in an OrderedRaysCCW witness by 2kπ preserves all rayPoints.',
    points: {
      O: pt(0, 0, [0, 16], 'given'),
      P1: pt(...rayPt(0, 0, 20, 2.2), [14, 0], 'conclusion', { label: 'P₁' }),
      P2: pt(...rayPt(0, 0, 80, 2.2), [8, -14], 'conclusion', { label: 'P₂' }),
      P3: pt(...rayPt(0, 0, 150, 2.2), [-14, -8], 'conclusion', { label: 'P₃' }),
    },
    circles: [{ center: 'O', radius: 2.2, role: 'aux', dashed: true }],
    rays: [
      { from: 'O', through: 'P1', role: 'conclusion' },
      { from: 'O', through: 'P2', role: 'conclusion' },
      { from: 'O', through: 'P3', role: 'conclusion' },
    ],
  },

  // ==================== DKLM.DKLMBridge (2) ====================
  'Theory.DKLM.DKLMBridge::SbtwList.nonCollinear_of_sublist': {
    caption: 'Non-collinearity with off-line point O transfers between any two pairs [A, B], [C, D] on an SbtwList.',
    points: {
      O: pt(2.2, 2.6, [0, -14], 'given'),
      A: pt(0.2, 0, [0, 16], 'given'),
      C: pt(1.5, 0, [0, 16], 'conclusion'),
      B: pt(2.9, 0, [0, 16], 'given'),
      D: pt(4.4, 0, [0, 16], 'conclusion'),
    },
    lines: [{ p1: 'A', p2: 'D', role: 'given' }],
    polygons: [{ vertices: ['O', 'C', 'D'], role: 'conclusion', opacity: 0.14 }],
    segments: [
      { from: 'O', to: 'C', role: 'conclusion' },
      { from: 'O', to: 'D', role: 'conclusion' },
    ],
  },

  'Theory.DKLM.DKLMBridge::SbtwList.project_to_rays': {
    caption: 'DKLM Bridge: ordered chain P::Q::rest off O projects to OrderedRays O (P::Q::rest ++ [mirror O P]).',
    points: {
      O: pt(2.1, 0, [0, 16], 'given'),
      P: pt(0.2, 1.8, [-14, -8], 'given'),
      Q: pt(1.8, 1.8, [0, -14], 'given'),
      R: pt(3.7, 1.8, [14, -8], 'given'),
      Pm: pt(4.0, -1.8, [14, 10], 'conclusion', { label: "P'" }),
    },
    lines: [{ p1: 'P', p2: 'R', role: 'given' }],
    rays: [
      { from: 'O', through: 'P', role: 'conclusion' },
      { from: 'O', through: 'Q', role: 'conclusion' },
      { from: 'O', through: 'R', role: 'conclusion' },
      { from: 'O', through: 'Pm', role: 'conclusion', dashed: true },
    ],
  },

  // ==================== DKLM.Common (7) ====================
  'Theory.DKLM.Common::SbtwList.distinct': {
    caption: 'All points in an SbtwList chain are pairwise distinct (Distinct ps).',
    points: {
      P1: pt(0, 0, [0, 16], 'conclusion', { label: 'P₁' }),
      P2: pt(1.5, 0, [0, 16], 'conclusion', { label: 'P₂' }),
      P3: pt(3.0, 0, [0, 16], 'conclusion', { label: 'P₃' }),
      P4: pt(4.5, 0, [0, 16], 'conclusion', { label: 'P₄' }),
    },
    lines: [{ p1: 'P1', p2: 'P4', role: 'given' }],
    labels: [{ x: 2.25, y: 0.9, text: 'Pᵢ ≠ Pⱼ (i ≠ j)', role: 'conclusion' }],
  },

  'Theory.DKLM.Common::SbtwList.ne_of_nonCollinear_mem': {
    caption: 'A point P non-collinear with two points on SbtwList ps is distinct from every U ∈ ps.',
    points: {
      P: pt(2.2, 2.3, [0, -14], 'given'),
      A: pt(0.3, 0, [0, 16], 'given'),
      U: pt(2.2, 0, [0, 16], 'conclusion'),
      B: pt(4.2, 0, [0, 16], 'given'),
    },
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
    segments: [{ from: 'P', to: 'U', role: 'conclusion', dashed: true, label: 'P ≠ U' }],
  },

  'Theory.DKLM.Common::IsConvexQuad.nonCollinear_ABC': {
    caption: 'In convex quadrilateral ABCD, vertices A, B, C are non-collinear.',
    points: {
      A: pt(0.2, 0.2, [-14, 12], 'conclusion'),
      B: pt(4.1, 0, [14, 12], 'conclusion'),
      C: pt(4.7, 2.6, [14, -10], 'conclusion'),
      D: pt(1.0, 3.0, [-14, -10], 'given'),
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'conclusion', opacity: 0.16 }],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion' },
      { from: 'B', to: 'C', role: 'conclusion' },
      { from: 'C', to: 'D', role: 'given' },
      { from: 'D', to: 'A', role: 'given' },
      { from: 'A', to: 'C', role: 'conclusion', dashed: true },
    ],
  },

  'Theory.DKLM.Common::IsConvexQuad.nonCollinear_ABD': {
    caption: 'In convex quadrilateral ABCD, vertices A, B, D are non-collinear.',
    points: {
      A: pt(0.2, 0.2, [-14, 12], 'conclusion'),
      B: pt(4.1, 0, [14, 12], 'conclusion'),
      C: pt(4.7, 2.6, [14, -10], 'given'),
      D: pt(1.0, 3.0, [-14, -10], 'conclusion'),
    },
    polygons: [{ vertices: ['A', 'B', 'D'], role: 'conclusion', opacity: 0.16 }],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion' },
      { from: 'B', to: 'C', role: 'given' },
      { from: 'C', to: 'D', role: 'given' },
      { from: 'D', to: 'A', role: 'conclusion' },
      { from: 'B', to: 'D', role: 'conclusion', dashed: true },
    ],
  },

  'Theory.DKLM.Common::IsConvexQuad.nonCollinear_CDA': {
    caption: 'In convex quadrilateral ABCD, vertices C, D, A are non-collinear.',
    points: {
      A: pt(0.2, 0.2, [-14, 12], 'conclusion'),
      B: pt(4.1, 0, [14, 12], 'given'),
      C: pt(4.7, 2.6, [14, -10], 'conclusion'),
      D: pt(1.0, 3.0, [-14, -10], 'conclusion'),
    },
    polygons: [{ vertices: ['C', 'D', 'A'], role: 'conclusion', opacity: 0.16 }],
    segments: [
      { from: 'A', to: 'B', role: 'given' },
      { from: 'B', to: 'C', role: 'given' },
      { from: 'C', to: 'D', role: 'conclusion' },
      { from: 'D', to: 'A', role: 'conclusion' },
      { from: 'A', to: 'C', role: 'conclusion', dashed: true },
    ],
  },

  'Theory.DKLM.Common::IsConvexQuad.nonCollinear_CDB': {
    caption: 'In convex quadrilateral ABCD, vertices C, D, B are non-collinear.',
    points: {
      A: pt(0.2, 0.2, [-14, 12], 'given'),
      B: pt(4.1, 0, [14, 12], 'conclusion'),
      C: pt(4.7, 2.6, [14, -10], 'conclusion'),
      D: pt(1.0, 3.0, [-14, -10], 'conclusion'),
    },
    polygons: [{ vertices: ['C', 'D', 'B'], role: 'conclusion', opacity: 0.16 }],
    segments: [
      { from: 'A', to: 'B', role: 'given' },
      { from: 'B', to: 'C', role: 'conclusion' },
      { from: 'C', to: 'D', role: 'conclusion' },
      { from: 'D', to: 'A', role: 'given' },
      { from: 'B', to: 'D', role: 'conclusion', dashed: true },
    ],
  },

  'Theory.DKLM.Common::common_angle_refl_pt': {
    caption: 'Common angle reflexivity: ∠AOB = ∠AOB.',
    points: {
      O: pt(0, 0, [-14, 12], 'base'),
      A: pt(3.2, 0.4, [14, 4], 'conclusion'),
      B: pt(2.1, 2.5, [0, -14], 'conclusion'),
    },
    rays: [
      { from: 'O', through: 'A', role: 'conclusion' },
      { from: 'O', through: 'B', role: 'conclusion' },
    ],
    angles: [{ a: 'A', vertex: 'O', c: 'B', role: 'conclusion', arcs: 1 }],
  },

  // ==================== DKLM.DKLMTactic (11) ====================
  'Theory.DKLM.DKLMTactic::dklm_sbtw_symm': {
    caption: 'DKLM closure rule: Sbtw A B C ⟹ Sbtw C B A.',
    points: {
      A: pt(0, 0, [0, 16], 'given'),
      B: pt(2.2, 0, [0, 16], 'given'),
      C: pt(4.4, 0, [0, 16], 'given'),
    },
    lines: [{ p1: 'A', p2: 'C', role: 'given' }],
    betweenBrackets: [
      { from: 'A', mid: 'B', to: 'C', role: 'given', offset: 18 },
      { from: 'C', mid: 'B', to: 'A', role: 'conclusion', offset: -20, label: 'C–B–A' },
    ],
  },

  'Theory.DKLM.DKLMTactic::dklm_sbtw_trans_left': {
    caption: 'DKLM betweenness closure: Sbtw A C D and Sbtw A B C ⟹ Sbtw A B D.',
    points: {
      A: pt(0, 0, [0, 16], 'given'),
      B: pt(1.5, 0, [0, 16], 'conclusion'),
      C: pt(3.0, 0, [0, 16], 'given'),
      D: pt(4.5, 0, [0, 16], 'given'),
    },
    lines: [{ p1: 'A', p2: 'D', role: 'given' }],
    betweenBrackets: [
      { from: 'A', mid: 'B', to: 'C', role: 'given', offset: 16 },
      { from: 'A', mid: 'B', to: 'D', role: 'conclusion', offset: -22, label: 'A–B–D' },
    ],
  },

  'Theory.DKLM.DKLMTactic::dklm_sbtw_trans_left_right': {
    caption: 'DKLM betweenness closure: Sbtw A C D and Sbtw A B C ⟹ Sbtw B C D.',
    points: {
      A: pt(0, 0, [0, 16], 'given'),
      B: pt(1.5, 0, [0, 16], 'given'),
      C: pt(3.0, 0, [0, 16], 'conclusion'),
      D: pt(4.5, 0, [0, 16], 'given'),
    },
    lines: [{ p1: 'A', p2: 'D', role: 'given' }],
    betweenBrackets: [
      { from: 'A', mid: 'C', to: 'D', role: 'given', offset: 18 },
      { from: 'B', mid: 'C', to: 'D', role: 'conclusion', offset: -22, label: 'B–C–D' },
    ],
  },

  'Theory.DKLM.DKLMTactic::dklm_sbtw_trans_expand_left': {
    caption: 'DKLM betweenness expansion: Sbtw A B C and Sbtw B C D ⟹ Sbtw A B D.',
    points: {
      A: pt(0, 0, [0, 16], 'given'),
      B: pt(1.5, 0, [0, 16], 'conclusion'),
      C: pt(3.0, 0, [0, 16], 'given'),
      D: pt(4.5, 0, [0, 16], 'given'),
    },
    lines: [{ p1: 'A', p2: 'D', role: 'given' }],
    betweenBrackets: [
      { from: 'A', mid: 'B', to: 'C', role: 'given', offset: 16 },
      { from: 'A', mid: 'B', to: 'D', role: 'conclusion', offset: -22, label: 'A–B–D' },
    ],
  },

  'Theory.DKLM.DKLMTactic::dklm_sbtw_trans_expand_right': {
    caption: 'DKLM betweenness expansion: Sbtw A B C and Sbtw B C D ⟹ Sbtw A C D.',
    points: {
      A: pt(0, 0, [0, 16], 'given'),
      B: pt(1.5, 0, [0, 16], 'given'),
      C: pt(3.0, 0, [0, 16], 'conclusion'),
      D: pt(4.5, 0, [0, 16], 'given'),
    },
    lines: [{ p1: 'A', p2: 'D', role: 'given' }],
    betweenBrackets: [
      { from: 'B', mid: 'C', to: 'D', role: 'given', offset: 16 },
      { from: 'A', mid: 'C', to: 'D', role: 'conclusion', offset: -22, label: 'A–C–D' },
    ],
  },

  'Theory.DKLM.DKLMTactic::dklm_halfOrder_trans_outer': {
    caption: "Half-plane ray transitivity (outer): [A, P, Q, A'] & [A, Q, R, A'] ⟹ [A, P, R, A'].",
    points: {
      O: pt(0, 0, [0, 16], 'given'),
      A: pt(...rayPt(0, 0, 0, 2.3), [14, 0], 'given'),
      P: pt(...rayPt(0, 0, 38, 2.3), [12, -10], 'conclusion'),
      Q: pt(...rayPt(0, 0, 88, 2.3), [0, -14], 'aux'),
      R: pt(...rayPt(0, 0, 138, 2.3), [-12, -10], 'conclusion'),
      Am: pt(...rayPt(0, 0, 180, 2.3), [-16, 0], 'given', { label: "A'" }),
    },
    rays: [
      { from: 'O', through: 'A', role: 'given' },
      { from: 'O', through: 'Am', role: 'given', dashed: true },
      { from: 'O', through: 'P', role: 'conclusion' },
      { from: 'O', through: 'Q', role: 'aux', dashed: true },
      { from: 'O', through: 'R', role: 'conclusion' },
    ],
  },

  'Theory.DKLM.DKLMTactic::dklm_halfOrder_trans_inner': {
    caption: "Half-plane ray transitivity (inner): [A, P, Q, A'] & [A, Q, R, A'] ⟹ [P, Q, R, P'].",
    points: {
      O: pt(0, 0, [0, 16], 'given'),
      A: pt(...rayPt(0, 0, 0, 2.2), [14, 0], 'aux'),
      P: pt(...rayPt(0, 0, 38, 2.2), [12, -10], 'conclusion'),
      Q: pt(...rayPt(0, 0, 88, 2.2), [0, -14], 'conclusion'),
      R: pt(...rayPt(0, 0, 138, 2.2), [-12, -10], 'conclusion'),
      Pm: pt(...rayPt(0, 0, 218, 2.2), [-14, 10], 'conclusion', { label: "P'" }),
    },
    rays: [
      { from: 'O', through: 'A', role: 'aux', dashed: true },
      { from: 'O', through: 'P', role: 'conclusion' },
      { from: 'O', through: 'Q', role: 'conclusion' },
      { from: 'O', through: 'R', role: 'conclusion' },
      { from: 'O', through: 'Pm', role: 'conclusion', dashed: true },
    ],
  },

  'Theory.DKLM.DKLMTactic::dklm_convexQuad_rot': {
    caption: 'DKLM closure rule: IsConvexQuad A B C D ⟹ IsConvexQuad B C D A.',
    points: {
      A: pt(0.2, 0.2, [-14, 12], 'given'),
      B: pt(4.1, 0, [14, 12], 'conclusion'),
      C: pt(4.7, 2.6, [14, -10], 'given'),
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

  'Theory.DKLM.DKLMTactic::dklm_convexQuad_sameSide': {
    caption: 'DKLM closure rule: IsConvexQuad A B C D ⟹ SameSide C D A B.',
    points: {
      A: pt(0.2, 0.2, [-14, 12], 'given'),
      B: pt(4.1, 0.2, [14, 12], 'given'),
      C: pt(4.7, 2.6, [14, -10], 'conclusion'),
      D: pt(1.0, 2.9, [-14, -10], 'conclusion'),
    },
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
    halfPlanes: [{ p1: 'A', p2: 'B', side: 'left', role: 'conclusion' }],
    segments: [
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'D', role: 'conclusion' },
      { from: 'D', to: 'A', role: 'base' },
    ],
  },

  'Theory.DKLM.DKLMTactic::dklm_convexQuad_diffSide': {
    caption: 'DKLM closure rule: IsConvexQuad A B C D ⟹ DiffSide B D A C.',
    points: {
      A: pt(0.2, 0.2, [-14, 12], 'given'),
      B: pt(4.1, 0.2, [14, 12], 'conclusion'),
      C: pt(4.7, 2.6, [14, -10], 'given'),
      D: pt(1.0, 2.9, [-14, -10], 'conclusion'),
    },
    lines: [{ p1: 'A', p2: 'C', role: 'given' }],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'D', role: 'base' },
      { from: 'D', to: 'A', role: 'base' },
      { from: 'B', to: 'D', role: 'conclusion', dashed: true },
    ],
  },

  'Theory.DKLM.DKLMTactic::dklm_angle_refl_pt': {
    caption: 'DKLM angle reflexivity: ∠AOB = ∠AOB.',
    points: {
      O: pt(0, 0, [-14, 12], 'base'),
      A: pt(3.2, 0.4, [14, 4], 'conclusion'),
      B: pt(2.1, 2.5, [0, -14], 'conclusion'),
    },
    rays: [
      { from: 'O', through: 'A', role: 'conclusion' },
      { from: 'O', through: 'B', role: 'conclusion' },
    ],
    angles: [{ a: 'A', vertex: 'O', c: 'B', role: 'conclusion', arcs: 1 }],
  },
};

fs.writeFileSync(outPath, JSON.stringify(diagrams, null, 2) + '\n', 'utf8');
console.log(`Wrote ${Object.keys(diagrams).length} diagrams -> ${outPath}`);
