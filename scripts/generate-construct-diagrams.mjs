import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');

function makeLineMem(caption, points, lineRole = 'given', label = 'L') {
  const keys = Object.keys(points);
  return {
    caption,
    points,
    lines: [{ p1: keys[0], p2: keys[keys.length - 1], role: lineRole, label }],
  };
}

function makeCircleMem(caption, opts = {}) {
  const { centerLabel = 'O', ptLabel = 'P', aLabel = 'A', showA = true, showTicks = true, circleRole = 'given', segRole = 'conclusion' } = opts;
  const points = {
    O: { x: 0, y: 0, label: centerLabel, labelOffset: [-13, 10], role: 'given' },
    ...(showA ? { A: { x: 1.5, y: 0, label: aLabel, labelOffset: [13, 4], role: 'given' } } : { R: { x: 1.5, y: 0, hidden: true } }),
    P: { x: 0.75, y: 1.299, label: ptLabel, labelOffset: [10, -12], role: 'conclusion' },
  };
  const segs = [];
  if (showA) segs.push({ from: 'O', to: 'A', role: 'given', ...(showTicks ? { ticks: 1 } : {}), label: 'r' });
  segs.push({ from: 'O', to: 'P', role: segRole, ...(showTicks ? { ticks: 1 } : {}), dashed: segRole === 'conclusion', label: 'r' });
  return {
    caption,
    points,
    circles: [{ center: 'O', through: showA ? 'A' : 'R', role: circleRole }],
    segments: segs,
  };
}

function makeInterLL(caption, ptLabel = 'P', roleL1 = 'given', roleL2 = 'given') {
  return {
    caption,
    points: {
      a1: { x: 0.2, y: 0.2, hidden: true },
      a2: { x: 4.0, y: 2.2, hidden: true },
      b1: { x: 0.3, y: 2.2, hidden: true },
      b2: { x: 3.9, y: 0.2, hidden: true },
      P: { x: 2.1, y: 1.2, label: ptLabel, labelOffset: [0, -15], role: 'conclusion' },
    },
    lines: [
      { p1: 'a1', p2: 'a2', role: roleL1, label: 'L₁' },
      { p1: 'b1', p2: 'b2', role: roleL2, label: 'L₂' },
    ],
  };
}

function makeInterLC(caption, aInside = true) {
  return {
    caption,
    points: {
      O: { x: 0, y: 0, hidden: true },
      R: { x: 1.5, y: 0, hidden: true },
      P: { x: -1.35, y: 0.654, labelOffset: [-12, -12], role: 'conclusion' },
      Q: { x: 1.35, y: 0.654, labelOffset: [12, -12], role: 'conclusion' },
      ...(aInside ? { A: { x: 0.15, y: 0.654, labelOffset: [0, 15], role: 'given' } } : {}),
    },
    circles: [{ center: 'O', through: 'R', role: 'given' }],
    lines: [{ p1: 'P', p2: 'Q', role: 'given', label: 'L' }],
    ...(aInside ? { betweenBrackets: [{ from: 'P', mid: 'A', to: 'Q', role: 'conclusion', offset: -26, label: 'P–A–Q' }] } : {}),
  };
}

function makeOtherInterLC(caption) {
  return {
    caption,
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 12], role: 'base' },
      A: { x: -1.2, y: 0.9, labelOffset: [-13, -10], role: 'given' },
      B: { x: 1.35, y: 0.654, labelOffset: [13, -10], role: 'conclusion' },
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    lines: [{ p1: 'A', p2: 'B', role: 'given', label: 'L' }],
    segments: [{ from: 'O', to: 'A', role: 'aux', dashed: true }],
  };
}

function makeDiamOpposite(caption) {
  return {
    caption,
    points: {
      O: { x: 0, y: 0, label: 'C.center', labelOffset: [0, 16], role: 'given' },
      A: { x: -1.38, y: -0.58, labelOffset: [-13, 10], role: 'given' },
      B: { x: 1.38, y: 0.58, labelOffset: [13, -10], role: 'conclusion' },
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
    segments: [
      { from: 'A', to: 'O', role: 'given', ticks: 1 },
      { from: 'O', to: 'B', role: 'conclusion', ticks: 1 },
    ],
  };
}

function makeInterCC(caption, pt1 = 'E', pt2 = 'F', symm = false) {
  const c1 = symm ? { x: -1.0, y: 0, label: 'A', labelOffset: [-13, 12], role: 'given' } : { x: -0.9, y: 0, label: 'O₁', labelOffset: [-14, 12], role: 'given' };
  const c2 = symm ? { x: 1.0, y: 0, label: 'B', labelOffset: [13, 12], role: 'given' } : { x: 0.9, y: 0, label: 'O₂', labelOffset: [14, 12], role: 'given' };
  const yInt = symm ? 1.732 : 1.137;
  return {
    caption,
    points: {
      O1: c1,
      O2: c2,
      E: { x: 0, y: yInt, label: pt1, labelOffset: [0, -14], role: 'conclusion' },
      F: { x: 0, y: -yInt, label: pt2, labelOffset: [0, 15], role: 'conclusion' },
    },
    circles: [
      { center: 'O1', through: symm ? 'O2' : 'E', role: 'given' },
      { center: 'O2', through: symm ? 'O1' : 'E', role: 'given' },
    ],
    lines: [{ p1: 'O1', p2: 'O2', role: 'aux', dashed: true }],
  };
}

function makePerpBisector(caption, opts = {}) {
  const { showCircles = false, showM = false, showP = false, lineLabel = 'L' } = opts;
  const pts = {
    A: { x: -1.2, y: 0, labelOffset: [-13, 12], role: 'given' },
    B: { x: 1.2, y: 0, labelOffset: [13, 12], role: 'given' },
    M: { x: 0, y: 0, label: showM ? 'M' : '', labelOffset: [12, 13], hidden: !showM, role: 'conclusion' },
    E: { x: 0, y: 1.65, label: showP ? 'P' : 'E', labelOffset: [12, -10], role: 'conclusion' },
    F: { x: 0, y: -1.65, label: 'F', labelOffset: [12, 10], hidden: showP, role: 'conclusion' },
  };
  return {
    caption,
    points: pts,
    ...(showCircles
      ? {
          circles: [
            { center: 'A', through: 'B', role: 'given', dashed: true },
            { center: 'B', through: 'A', role: 'given', dashed: true },
          ],
        }
      : {}),
    lines: [{ p1: 'E', p2: 'F', role: 'conclusion', label: lineLabel }],
    segments: [
      { from: 'A', to: 'M', role: 'given', ticks: 1 },
      { from: 'M', to: 'B', role: 'given', ticks: 1 },
      ...(showP
        ? [
            { from: 'E', to: 'A', role: 'conclusion', ticks: 2, dashed: true },
            { from: 'E', to: 'B', role: 'conclusion', ticks: 2, dashed: true },
          ]
        : []),
    ],
    angles: [{ a: 'E', vertex: 'M', c: 'B', role: 'conclusion', rightAngle: true, radius: 11 }],
  };
}

const constructDiagrams = {
  // === 1–19. LINE ===
  'Construct::Construct.Line': makeLineMem('Structure Line: 1D affine span of two distinct points A ≠ B.', {
    A: { x: 0.6, y: 0.5, labelOffset: [0, 15], role: 'given' },
    B: { x: 3.4, y: 1.7, labelOffset: [0, 15], role: 'given' },
  }, 'conclusion', 'L'),

  'Construct::Construct.Line.mem_toSubspace': makeLineMem('P ∈ L.toSubspace ↔ P ∈ L.', {
    A: { x: 0.4, y: 0.4, hidden: true },
    P: { x: 2.1, y: 1.1, labelOffset: [0, -14], role: 'conclusion' },
    B: { x: 3.8, y: 1.8, hidden: true },
  }, 'given', 'L'),

  'Construct::Construct.Line.ext': makeLineMem('Line extensionality: (∀ P, P ∈ L₁ ↔ P ∈ L₂) ⊢ L₁ = L₂.', {
    A: { x: 0.5, y: 0.5, hidden: true },
    P: { x: 2.1, y: 1.1, labelOffset: [0, -14], role: 'given' },
    B: { x: 3.7, y: 1.7, hidden: true },
  }, 'conclusion', 'L₁ = L₂'),

  'Construct::Construct.Line.xAxis': {
    caption: 'Line.xAxis: canonical fallback line through (0, 0) and (1, 0).',
    points: {
      O: { x: 0, y: 0, label: '(0,0)', labelOffset: [0, 16], role: 'given' },
      U: { x: 2.2, y: 0, label: '(1,0)', labelOffset: [0, 16], role: 'given' },
    },
    lines: [{ p1: 'O', p2: 'U', role: 'conclusion', label: 'x-axis' }],
  },

  'Construct::Construct.line': makeLineMem('line A B (A—B): unique line through distinct A, B.', {
    A: { x: 0.6, y: 0.5, labelOffset: [0, 15], role: 'given' },
    B: { x: 3.4, y: 1.7, labelOffset: [0, 15], role: 'given' },
  }, 'conclusion', 'A—B'),

  'Construct::Construct.line_toSubspace': makeLineMem('For A ≠ B: (line A B).toSubspace = affineSpan {A, B}.', {
    A: { x: 0.6, y: 0.5, labelOffset: [0, 15], role: 'given' },
    B: { x: 3.4, y: 1.7, labelOffset: [0, 15], role: 'given' },
  }, 'conclusion', 'span{A,B}'),

  'Construct::Construct.mem_line_iff_mem_affineSpan': makeLineMem('P ∈ line A B ↔ P ∈ affineSpan {A, B}.', {
    A: { x: 0.5, y: 0.5, labelOffset: [0, 15], role: 'given' },
    P: { x: 2.2, y: 1.15, labelOffset: [0, -14], role: 'conclusion' },
    B: { x: 3.7, y: 1.75, labelOffset: [0, 15], role: 'given' },
  }, 'given', 'A—B'),

  'Construct::Construct.left_mem_line': makeLineMem('For A ≠ B: A ∈ line A B.', {
    A: { x: 0.7, y: 0.5, labelOffset: [0, -14], role: 'conclusion' },
    B: { x: 3.5, y: 1.7, labelOffset: [0, 15], role: 'given' },
  }, 'given', 'A—B'),

  'Construct::Construct.right_mem_line': makeLineMem('For A ≠ B: B ∈ line A B.', {
    A: { x: 0.7, y: 0.5, labelOffset: [0, 15], role: 'given' },
    B: { x: 3.5, y: 1.7, labelOffset: [0, -14], role: 'conclusion' },
  }, 'given', 'A—B'),

  'Construct::Construct.line_comm': makeLineMem('line A B = line B A (symmetry of line constructor).', {
    A: { x: 0.7, y: 0.5, labelOffset: [0, 15], role: 'conclusion' },
    B: { x: 3.5, y: 1.7, labelOffset: [0, 15], role: 'conclusion' },
  }, 'conclusion', 'A—B = B—A'),

  'Construct::Construct.mem_line_iff_collinear': makeLineMem('For A ≠ B: P ∈ line A B ↔ Collinear {P, A, B}.', {
    A: { x: 0.5, y: 0.5, labelOffset: [0, 15], role: 'given' },
    B: { x: 2.4, y: 1.2, labelOffset: [0, 15], role: 'given' },
    P: { x: 3.9, y: 1.75, labelOffset: [0, -14], role: 'conclusion' },
  }, 'given', 'A—B'),

  'Construct::Construct.mem_line_iff_onLine': makeLineMem('For A ≠ B: P ∈ line A B ↔ OnLine P A B.', {
    A: { x: 0.5, y: 0.6, labelOffset: [0, 15], role: 'given' },
    B: { x: 2.6, y: 1.4, labelOffset: [0, 15], role: 'given' },
    P: { x: 3.9, y: 1.9, labelOffset: [0, -14], role: 'conclusion' },
  }, 'given', 'A—B'),

  'Construct::Construct.Line.exists_two_points': makeLineMem('Every Line L contains two distinct points A ≠ B.', {
    A: { x: 0.9, y: 0.6, labelOffset: [0, -14], role: 'conclusion' },
    B: { x: 3.3, y: 1.6, labelOffset: [0, -14], role: 'conclusion' },
  }, 'given', 'L'),

  'Construct::Construct.Line.collinear_of_mem': makeLineMem('A, B, C ∈ L ⊢ Collinear {A, B, C}.', {
    A: { x: 0.5, y: 0.4, labelOffset: [0, 15], role: 'given' },
    B: { x: 2.1, y: 1.05, labelOffset: [0, 15], role: 'given' },
    C: { x: 3.7, y: 1.7, labelOffset: [0, 15], role: 'given' },
  }, 'conclusion', 'L'),

  'Construct::Construct.line_eq_of_mem': makeLineMem('Given: A ∈ L, B ∈ L, A ≠ B. Deduced: line A B = L.', {
    A: { x: 0.8, y: 0.7, labelOffset: [-8, -14], role: 'given' },
    B: { x: 3.4, y: 1.8, labelOffset: [-8, -14], role: 'given' },
  }, 'conclusion', 'L = A—B'),

  'Construct::Construct.Line.eq_of_mem_of_mem': makeLineMem('Euclid Postulate 1: distinct A, B ∈ L₁ ∩ L₂ ⊢ L₁ = L₂.', {
    A: { x: 0.8, y: 0.6, labelOffset: [0, 15], role: 'given' },
    B: { x: 3.4, y: 1.7, labelOffset: [0, 15], role: 'given' },
  }, 'conclusion', 'L₁ = L₂'),

  'Construct::Construct.Line.mem_of_collinear': makeLineMem('A ≠ B ∈ L & Collinear {P, A, B} ⊢ P ∈ L.', {
    A: { x: 0.5, y: 0.5, labelOffset: [0, 15], role: 'given' },
    B: { x: 2.3, y: 1.15, labelOffset: [0, 15], role: 'given' },
    P: { x: 3.9, y: 1.73, labelOffset: [0, -14], role: 'conclusion' },
  }, 'given', 'L'),

  'Construct::Construct.Line.mem_of_wbtw': {
    caption: 'A, C ∈ L & Wbtw A B C ⊢ B ∈ L.',
    points: {
      A: { x: 0.4, y: 0.4, labelOffset: [0, 15], role: 'given' },
      B: { x: 2.1, y: 1.05, labelOffset: [0, -14], role: 'conclusion' },
      C: { x: 3.8, y: 1.7, labelOffset: [0, 15], role: 'given' },
    },
    lines: [{ p1: 'A', p2: 'C', role: 'given', label: 'L' }],
  },

  'Construct::Construct.Line.mem_of_sbtw': {
    caption: 'A, C ∈ L & Sbtw A B C ⊢ B ∈ L.',
    points: {
      A: { x: 0.4, y: 0.4, labelOffset: [0, 15], role: 'given' },
      B: { x: 2.1, y: 1.05, labelOffset: [0, -14], role: 'conclusion' },
      C: { x: 3.8, y: 1.7, labelOffset: [0, 15], role: 'given' },
    },
    lines: [{ p1: 'A', p2: 'C', role: 'given', label: 'L' }],
    betweenBrackets: [{ from: 'A', mid: 'B', to: 'C', role: 'given', offset: 28, label: 'A–B–C' }],
  },

  // === 20–35. CIRCLE ===
  'Construct::Construct.Circle': makeCircleMem('Structure Circle: center + positive radius (0 < radius).', { centerLabel: 'center', showA: false, ptLabel: 'P', showTicks: false, circleRole: 'conclusion' }),
  'Construct::Construct.Circle.mem_iff': makeCircleMem('P ∈ C ↔ dist C.center P = C.radius.', { centerLabel: 'O', showA: false, ptLabel: 'P', showTicks: false }),
  "Construct::Construct.Circle.mem_iff'": makeCircleMem('P ∈ C ↔ dist P C.center = C.radius.', { centerLabel: 'O', showA: false, ptLabel: 'P', showTicks: false }),

  'Construct::Construct.Circle.ext_iff_mem': {
    caption: 'Circle extensionality: C₁ = C₂ ↔ (∀ P, P ∈ C₁ ↔ P ∈ C₂).',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 10], role: 'base' },
      P: { x: 1.1, y: 1.02, labelOffset: [12, -10], role: 'given' },
    },
    circles: [{ center: 'O', through: 'P', role: 'conclusion' }],
    labels: [{ x: -1.2, y: 1.2, text: 'C₁ = C₂', role: 'conclusion' }],
  },

  'Construct::Construct.circle': makeCircleMem('circle O A (⊙ O A): collapsing compass centered at O through A.', { circleRole: 'conclusion', segRole: 'given', showTicks: false }),
  'Construct::Construct.circle_center': makeCircleMem('(circle O A).center = O.', { centerLabel: 'O', circleRole: 'given', segRole: 'aux', showTicks: false }),
  'Construct::Construct.circle_radius': makeCircleMem('For O ≠ A: (circle O A).radius = dist O A.', { showTicks: false }),
  'Construct::Construct.mem_circle_iff': makeCircleMem('For O ≠ A: P ∈ circle O A ↔ dist O P = dist O A.'),
  "Construct::Construct.mem_circle_iff'": makeCircleMem('For O ≠ A: P ∈ circle O A ↔ dist P O = dist A O.'),

  'Construct::Construct.right_mem_circle': {
    caption: 'For O ≠ A: A ∈ circle O A.',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 10], role: 'given' },
      A: { x: 1.5, y: 0, labelOffset: [14, 0], role: 'conclusion' },
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    segments: [{ from: 'O', to: 'A', role: 'conclusion' }],
  },

  'Construct::Construct.Circle.center_not_mem': {
    caption: 'C.center ∉ C (since C.radius > 0).',
    points: {
      O: { x: 0, y: 0, label: 'C.center', labelOffset: [0, 16], role: 'conclusion' },
      R: { x: 1.5, y: 0, hidden: true },
    },
    circles: [{ center: 'O', through: 'R', role: 'given' }],
    labels: [{ x: 0, y: -0.7, text: 'C.center ∉ C', role: 'conclusion' }],
  },

  'Construct::Construct.Circle.ne_center_of_mem': {
    caption: 'P ∈ C ⊢ P ≠ C.center.',
    points: {
      O: { x: 0, y: 0, label: 'O', labelOffset: [-12, 10], role: 'given' },
      P: { x: 1.15, y: 0.96, labelOffset: [12, -10], role: 'conclusion' },
    },
    circles: [{ center: 'O', through: 'P', role: 'given' }],
    segments: [{ from: 'O', to: 'P', role: 'conclusion', label: 'r > 0' }],
  },

  'Construct::Construct.Circle.dist_eq_of_mem': {
    caption: 'P, Q ∈ C ⊢ dist C.center P = dist C.center Q.',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 12], role: 'given' },
      P: { x: 1.35, y: 0.65, labelOffset: [12, -8], role: 'given' },
      Q: { x: -0.6, y: 1.38, labelOffset: [-10, -12], role: 'given' },
    },
    circles: [{ center: 'O', through: 'P', role: 'given' }],
    segments: [
      { from: 'O', to: 'P', role: 'conclusion', ticks: 1 },
      { from: 'O', to: 'Q', role: 'conclusion', ticks: 1 },
    ],
  },

  'Construct::Construct.circle_eq_of_mem': {
    caption: 'A ∈ C ⊢ circle C.center A = C.',
    points: {
      O: { x: 0, y: 0, label: 'C.center', labelOffset: [0, 16], role: 'given' },
      A: { x: 1.2, y: 0.9, labelOffset: [12, -10], role: 'given' },
    },
    circles: [{ center: 'O', through: 'A', role: 'conclusion' }],
    segments: [{ from: 'O', to: 'A', role: 'given' }],
  },

  'Construct::Construct.circle_eq_circle_of_dist_eq': {
    caption: 'O ≠ A & dist O A = dist O B ⊢ circle O A = circle O B.',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 12], role: 'given' },
      A: { x: 1.5, y: 0, labelOffset: [13, 0], role: 'given' },
      B: { x: 0.55, y: 1.39, labelOffset: [10, -12], role: 'given' },
    },
    circles: [{ center: 'O', through: 'A', role: 'conclusion' }],
    segments: [
      { from: 'O', to: 'A', role: 'given', ticks: 1 },
      { from: 'O', to: 'B', role: 'given', ticks: 1 },
    ],
  },

  'Construct::Construct.Circle.concyclic_of_mem': {
    caption: 'A, B, P, Q ∈ C ⊢ Concyclic A B P Q.',
    points: {
      O: { x: 0, y: 0, hidden: true },
      A: { x: -1.3, y: 0.75, labelOffset: [-12, -10], role: 'conclusion' },
      B: { x: 1.0, y: 1.12, labelOffset: [12, -10], role: 'conclusion' },
      P: { x: 1.35, y: -0.65, labelOffset: [13, 8], role: 'conclusion' },
      Q: { x: -0.9, y: -1.2, labelOffset: [-12, 12], role: 'conclusion' },
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    polygons: [{ vertices: ['A', 'B', 'P', 'Q'], role: 'conclusion', opacity: 0.6 }],
  },

  // === 36–50. PARALLEL & PERP ===
  'Construct::Construct.Line.Parallel': {
    caption: 'L₁.Parallel L₂ ↔ same 1D direction subspace.',
    points: {
      a1: { x: 0.4, y: 1.7, hidden: true },
      a2: { x: 3.8, y: 1.7, hidden: true },
      b1: { x: 0.4, y: 0.4, hidden: true },
      b2: { x: 3.8, y: 0.4, hidden: true },
    },
    lines: [
      { p1: 'a1', p2: 'a2', role: 'conclusion', parallelMarks: 1, label: 'L₁' },
      { p1: 'b1', p2: 'b2', role: 'conclusion', parallelMarks: 1, label: 'L₂' },
    ],
  },

  'Construct::Construct.Line.Parallel.refl': makeLineMem('L.Parallel L (reflexivity of line parallelism).', {
    a: { x: 0.5, y: 0.6, hidden: true },
    b: { x: 3.7, y: 1.6, hidden: true },
  }, 'conclusion', 'L ∥ L'),

  'Construct::Construct.Line.Parallel.symm': {
    caption: 'L₁.Parallel L₂ ⊢ L₂.Parallel L₁.',
    points: {
      a1: { x: 0.4, y: 1.7, hidden: true },
      a2: { x: 3.8, y: 1.7, hidden: true },
      b1: { x: 0.4, y: 0.4, hidden: true },
      b2: { x: 3.8, y: 0.4, hidden: true },
    },
    lines: [
      { p1: 'a1', p2: 'a2', role: 'given', parallelMarks: 1, label: 'L₁' },
      { p1: 'b1', p2: 'b2', role: 'conclusion', parallelMarks: 1, label: 'L₂' },
    ],
  },

  'Construct::Construct.Line.Parallel.trans': {
    caption: 'L₁ ∥ L₂ & L₂ ∥ L₃ ⊢ L₁ ∥ L₃.',
    points: {
      a1: { x: 0.4, y: 2.2, hidden: true },
      a2: { x: 3.8, y: 2.2, hidden: true },
      b1: { x: 0.4, y: 1.2, hidden: true },
      b2: { x: 3.8, y: 1.2, hidden: true },
      c1: { x: 0.4, y: 0.2, hidden: true },
      c2: { x: 3.8, y: 0.2, hidden: true },
    },
    lines: [
      { p1: 'a1', p2: 'a2', role: 'conclusion', parallelMarks: 1, label: 'L₁' },
      { p1: 'b1', p2: 'b2', role: 'given', parallelMarks: 1, label: 'L₂' },
      { p1: 'c1', p2: 'c2', role: 'conclusion', parallelMarks: 1, label: 'L₃' },
    ],
  },

  'Construct::Construct.Line.mem_iff_exists_smul': {
    caption: 'For distinct A, B ∈ L: P ∈ L ↔ ∃ t : ℝ, A + t • (B − A) = P.',
    points: {
      A: { x: 0.5, y: 0.4, labelOffset: [0, 15], role: 'given' },
      B: { x: 2.2, y: 1.0, labelOffset: [0, 15], role: 'given' },
      P: { x: 3.9, y: 1.6, labelOffset: [0, -14], role: 'conclusion' },
    },
    lines: [{ p1: 'A', p2: 'B', role: 'given', label: 'L' }],
    segments: [{ from: 'A', to: 'P', role: 'conclusion', arrow: true, label: 't·(B−A)' }],
  },

  'Construct::Construct.Line.parallel_iff_points': {
    caption: 'L₁.Parallel L₂ ↔ Parallel A B C D for A, B ∈ L₁ and C, D ∈ L₂.',
    points: {
      A: { x: 0.5, y: 1.8, labelOffset: [0, -13], role: 'given' },
      B: { x: 3.5, y: 1.8, labelOffset: [0, -13], role: 'given' },
      C: { x: 0.7, y: 0.4, labelOffset: [0, 15], role: 'given' },
      D: { x: 3.7, y: 0.4, labelOffset: [0, 15], role: 'given' },
    },
    lines: [
      { p1: 'A', p2: 'B', role: 'conclusion', parallelMarks: 1, label: 'L₁' },
      { p1: 'C', p2: 'D', role: 'conclusion', parallelMarks: 1, label: 'L₂' },
    ],
  },

  'Construct::Construct.line_parallel_line_iff': {
    caption: '(line A B).Parallel (line C D) ↔ Parallel A B C D.',
    points: {
      A: { x: 0.5, y: 1.8, labelOffset: [0, -13], role: 'given' },
      B: { x: 3.5, y: 1.8, labelOffset: [0, -13], role: 'given' },
      C: { x: 0.7, y: 0.4, labelOffset: [0, 15], role: 'given' },
      D: { x: 3.7, y: 0.4, labelOffset: [0, 15], role: 'given' },
    },
    lines: [
      { p1: 'A', p2: 'B', role: 'conclusion', parallelMarks: 1 },
      { p1: 'C', p2: 'D', role: 'conclusion', parallelMarks: 1 },
    ],
  },

  'Construct::Construct.Line.Perp': {
    caption: 'L₁.Perp L₂ ↔ orthogonal direction vectors (⟨u, v⟩ = 0).',
    points: {
      O: { x: 1.8, y: 1.0, hidden: true },
      A: { x: 3.6, y: 1.0, hidden: true },
      B: { x: 1.8, y: 2.3, hidden: true },
    },
    lines: [
      { p1: 'O', p2: 'A', role: 'conclusion', label: 'L₁' },
      { p1: 'O', p2: 'B', role: 'conclusion', label: 'L₂' },
    ],
    angles: [{ a: 'A', vertex: 'O', c: 'B', role: 'conclusion', rightAngle: true, radius: 13 }],
  },

  'Construct::Construct.Line.Perp.symm': {
    caption: 'L₁.Perp L₂ ⊢ L₂.Perp L₁.',
    points: {
      O: { x: 1.8, y: 1.0, hidden: true },
      A: { x: 3.6, y: 1.0, hidden: true },
      B: { x: 1.8, y: 2.3, hidden: true },
    },
    lines: [
      { p1: 'O', p2: 'A', role: 'given', label: 'L₁' },
      { p1: 'O', p2: 'B', role: 'conclusion', label: 'L₂' },
    ],
    angles: [{ a: 'A', vertex: 'O', c: 'B', role: 'conclusion', rightAngle: true, radius: 13 }],
  },

  'Construct::Construct.Line.perp_iff_inner': {
    caption: 'L₁.Perp L₂ ↔ ⟨B − A, D − C⟩ = 0.',
    points: {
      A: { x: 0.4, y: 1.0, labelOffset: [0, 15], role: 'given' },
      B: { x: 3.6, y: 1.0, labelOffset: [0, 15], role: 'given' },
      C: { x: 2.0, y: 0.0, labelOffset: [13, 8], role: 'given' },
      D: { x: 2.0, y: 2.3, labelOffset: [13, -8], role: 'given' },
      O: { x: 2.0, y: 1.0, hidden: true },
    },
    lines: [
      { p1: 'A', p2: 'B', role: 'given', label: 'L₁' },
      { p1: 'C', p2: 'D', role: 'given', label: 'L₂' },
    ],
    angles: [{ a: 'B', vertex: 'O', c: 'D', role: 'conclusion', rightAngle: true, radius: 13 }],
  },

  'Construct::Construct.line_perp_line_iff': {
    caption: '(line A B).Perp (line C D) ↔ ⟨B − A, D − C⟩ = 0.',
    points: {
      A: { x: 0.4, y: 1.0, labelOffset: [0, 15], role: 'given' },
      B: { x: 3.6, y: 1.0, labelOffset: [0, 15], role: 'given' },
      C: { x: 2.0, y: 0.0, labelOffset: [13, 8], role: 'given' },
      D: { x: 2.0, y: 2.3, labelOffset: [13, -8], role: 'given' },
      O: { x: 2.0, y: 1.0, hidden: true },
    },
    lines: [
      { p1: 'A', p2: 'B', role: 'conclusion' },
      { p1: 'C', p2: 'D', role: 'conclusion' },
    ],
    angles: [{ a: 'B', vertex: 'O', c: 'D', role: 'conclusion', rightAngle: true, radius: 13 }],
  },

  'Construct::Construct.Line.angle_eq_90_of_perp': {
    caption: 'L₁ ⊥ L₂ meeting at O with A ∈ L₁, B ∈ L₂ ⊢ ∠AOB = 90°.',
    points: {
      O: { x: 1.4, y: 0.6, labelOffset: [-14, 12], role: 'given' },
      A: { x: 3.6, y: 0.6, labelOffset: [0, 15], role: 'given' },
      B: { x: 1.4, y: 2.3, labelOffset: [-14, 0], role: 'given' },
    },
    lines: [
      { p1: 'O', p2: 'A', role: 'given', label: 'L₁' },
      { p1: 'O', p2: 'B', role: 'given', label: 'L₂' },
    ],
    angles: [{ a: 'A', vertex: 'O', c: 'B', role: 'conclusion', rightAngle: true, radius: 14 }],
  },

  'Construct::Construct.Line.perp_of_angle_eq_90': {
    caption: '∠AOB = 90° at O ∈ L₁ ∩ L₂ (blue) ⊢ L₁.Perp L₂ (emerald).',
    points: {
      O: { x: 1.4, y: 0.6, labelOffset: [-14, 12], role: 'given' },
      A: { x: 3.6, y: 0.6, labelOffset: [0, 15], role: 'given' },
      B: { x: 1.4, y: 2.3, labelOffset: [-14, 0], role: 'given' },
    },
    lines: [
      { p1: 'O', p2: 'A', role: 'conclusion', label: 'L₁' },
      { p1: 'O', p2: 'B', role: 'conclusion', label: 'L₂' },
    ],
    angles: [{ a: 'A', vertex: 'O', c: 'B', role: 'given', rightAngle: true, radius: 14 }],
  },

  'Construct::Construct.Line.not_parallel_of_perp': {
    caption: 'L₁.Perp L₂ ⊢ ¬ L₁.Parallel L₂.',
    points: {
      O: { x: 1.8, y: 1.0, hidden: true },
      A: { x: 3.6, y: 1.0, hidden: true },
      B: { x: 1.8, y: 2.3, hidden: true },
    },
    lines: [
      { p1: 'O', p2: 'A', role: 'given', label: 'L₁' },
      { p1: 'O', p2: 'B', role: 'given', label: 'L₂' },
    ],
    angles: [{ a: 'A', vertex: 'O', c: 'B', role: 'given', rightAngle: true, radius: 13 }],
    labels: [{ x: 3.0, y: 1.9, text: 'L₁ ∦ L₂', role: 'conclusion' }],
  },

  'Construct::Construct.Line.parallel_of_perp_perp': {
    caption: 'L₁ ⊥ L₃ & L₂ ⊥ L₃ (blue) ⊢ L₁ ∥ L₂ (emerald).',
    points: {
      O1: { x: 1.1, y: 0.4, hidden: true },
      O2: { x: 3.1, y: 0.4, hidden: true },
      T1: { x: 1.1, y: 2.3, hidden: true },
      T2: { x: 3.1, y: 2.3, hidden: true },
    },
    lines: [
      { p1: 'O1', p2: 'O2', role: 'given', label: 'L₃' },
      { p1: 'O1', p2: 'T1', role: 'conclusion', parallelMarks: 1, label: 'L₁' },
      { p1: 'O2', p2: 'T2', role: 'conclusion', parallelMarks: 1, label: 'L₂' },
    ],
    angles: [
      { a: 'O2', vertex: 'O1', c: 'T1', role: 'given', rightAngle: true, radius: 11 },
      { a: 'O1', vertex: 'O2', c: 'T2', role: 'given', rightAngle: true, radius: 11 },
    ],
  },

  // === 51–59. TANGENT & INTERSECTION EXISTENCE ===
  'Construct::Construct.Tangent': {
    caption: 'Tangent L C P: P is the unique intersection of line L and circle C.',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 10], role: 'base' },
      P: { x: 0, y: 1.4, labelOffset: [12, -12], role: 'conclusion' },
      T: { x: 2.0, y: 1.4, hidden: true },
    },
    circles: [{ center: 'O', through: 'P', role: 'given' }],
    lines: [{ p1: 'P', p2: 'T', role: 'conclusion', label: 'L' }],
    segments: [{ from: 'O', to: 'P', role: 'aux', dashed: true }],
  },

  'Construct::Construct.tangent_iff_perp': {
    caption: 'Tangent L C P ↔ P ∈ L ∧ P ∈ C ∧ L ⊥ (O—P) (tangent perpendicular to radius).',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 10], role: 'given' },
      P: { x: 0, y: 1.4, labelOffset: [12, -12], role: 'conclusion' },
      T: { x: 2.0, y: 1.4, hidden: true },
    },
    circles: [{ center: 'O', through: 'P', role: 'given' }],
    lines: [{ p1: 'P', p2: 'T', role: 'conclusion', label: 'L' }],
    segments: [{ from: 'O', to: 'P', role: 'given' }],
    angles: [{ a: 'O', vertex: 'P', c: 'T', role: 'conclusion', rightAngle: true, radius: 12 }],
  },

  'Construct::Construct.exists_unique_inter_line_line': makeInterLL('¬ L₁.Parallel L₂ ⊢ ∃! P ∈ L₁ ∩ L₂.'),
  'Construct::Construct.exists_inter_line_circle_of_lt': makeInterLC('A ∈ L strictly inside C ⊢ ∃ P ≠ Q ∈ L ∩ C with Sbtw P A Q.', true),
  'Construct::Construct.exists_other_inter_line_circle': makeOtherInterLC('Non-tangent L through A ∈ C meets C at unique second point B ≠ A.'),
  'Construct::Construct.exists_diam_opposite': makeDiamOpposite('A ∈ C ⊢ unique diametrically opposite point B ∈ (C.center—A) ∩ C.'),
  'Construct::Construct.exists_inter_circle_circle': makeInterCC('|r₁−r₂| < d < r₁+r₂ ⊢ ∃ E ≠ F ∈ C₁ ∩ C₂ on opposite sides of O₁O₂.', 'E', 'F', false),
  'Construct::Construct.exists_other_inter_circle_circle': makeInterCC('P ∈ C₁ ∩ C₂ off center-line O₁O₂ ⊢ reflection Q ≠ P ∈ C₁ ∩ C₂.', 'P', 'Q', false),
  'Construct::Construct.exists_inter_circle_symm': makeInterCC('A ≠ B ⊢ ⊙ A B and ⊙ B A intersect at E ≠ F on opposite sides of AB.', 'E', 'F', true),

  // === 60–64. PERPENDICULAR BISECTOR ===
  'Construct::Construct.IsPerpBisector': makePerpBisector('IsPerpBisector L A B: locus of points P with dist P A = dist P B.', { showP: true, lineLabel: 'L' }),
  'Construct::Construct.isPerpBisector_line_of_perpBisects': makePerpBisector('PerpBisects E F A B ⊢ IsPerpBisector (E—F) A B.', { lineLabel: 'E—F' }),
  'Construct::Construct.IsPerpBisector.perp': makePerpBisector('IsPerpBisector L A B ⊢ L.Perp (A—B).', { showM: false, lineLabel: 'L' }),
  'Construct::Construct.IsPerpBisector.midpoint_mem': makePerpBisector('Midpoint (A + B) / 2 lies on the perpendicular bisector L of AB.', { showM: true, lineLabel: 'L' }),
  'Construct::Construct.IsPerpBisector.eq_midpoint_of_inter': makePerpBisector('M ∈ L ∩ (A—B) ⊢ M = midpoint A B ∧ dist A M = dist M B ∧ Sbtw A M B.', { showM: true, lineLabel: 'L' }),

  // === 65–83. CONSTRUCTIVE TOOLS & SPECS ===
  'Construct::Construct.interLL': makeInterLL('interLL L₁ L₂: constructive intersection point of non-parallel lines L₁, L₂.', 'interLL'),
  'Construct::Construct.interLL_mem_left': makeInterLL('¬ L₁ ∥ L₂ ⊢ interLL L₁ L₂ ∈ L₁.', 'interLL', 'conclusion', 'given'),
  'Construct::Construct.interLL_mem_right': makeInterLL('¬ L₁ ∥ L₂ ⊢ interLL L₁ L₂ ∈ L₂.', 'interLL', 'given', 'conclusion'),
  'Construct::Construct.interLL_eq_of_mem': makeInterLL('¬ L₁ ∥ L₂ & P ∈ L₁ ∩ L₂ ⊢ interLL L₁ L₂ = P.', 'P = interLL'),
  'Construct::Construct.interLL_comm': makeInterLL('interLL L₁ L₂ = interLL L₂ L₁.', 'L₁∩L₂ = L₂∩L₁'),

  'Construct::Construct.interLC': makeInterLC('interLC L C: constructive pair (P, Q) of line–circle intersections.', false),
  'Construct::Construct.interLC_spec': makeInterLC('interLC_spec: (P, Q) = interLC L C satisfies P ≠ Q, P, Q ∈ L ∩ C, Sbtw P A Q.', true),
  'Construct::Construct.otherInterLC': makeOtherInterLC('otherInterLC L C A: constructive second intersection B ≠ A of secant L with C.'),
  'Construct::Construct.otherInterLC_spec': makeOtherInterLC('otherInterLC_spec: B = otherInterLC L C A satisfies B ≠ A ∧ B ∈ L ∩ C.'),
  'Construct::Construct.otherInterLC_eq_of_mem': makeOtherInterLC('Uniqueness: B ≠ A ∈ L ∩ C ⊢ otherInterLC L C A = B.'),

  'Construct::Construct.diamOpposite': makeDiamOpposite('diamOpposite C A: constructive diametrically opposite point of A on C.'),
  'Construct::Construct.diamOpposite_spec': makeDiamOpposite('diamOpposite_spec: B = diamOpposite C A satisfies B ≠ A, B ∈ C, Sbtw A O B.'),

  'Construct::Construct.interCC': makeInterCC('interCC C₁ C₂: constructive pair (E, F) of circle–circle intersections.', 'E', 'F', false),
  'Construct::Construct.interCC_spec': makeInterCC('interCC_spec: (E, F) = interCC C₁ C₂ satisfies E ≠ F, E, F ∈ C₁ ∩ C₂, DiffSide E F O₁ O₂.', 'E', 'F', false),
  'Construct::Construct.interCC_symm_spec': makeInterCC('interCC_symm_spec: (E, F) = interCC (⊙ A B) (⊙ B A) with DiffSide E F A B.', 'E', 'F', true),

  'Construct::Construct.otherInterCC': makeInterCC('otherInterCC C₁ C₂ P: constructive second intersection Q ≠ P of C₁ and C₂.', 'P', 'Q', false),
  'Construct::Construct.otherInterCC_spec': makeInterCC('otherInterCC_spec: Q = otherInterCC C₁ C₂ P satisfies Q ≠ P, Q ∈ C₁ ∩ C₂, DiffSide P Q O₁ O₂.', 'P', 'Q', false),

  'Construct::Construct.perpBisector': makePerpBisector('Euclidea L-tool: perpBisector A B built from ⊙ A B and ⊙ B A.', { showCircles: true, lineLabel: 'perpBisector' }),
  'Construct::Construct.isPerpBisector_perpBisector': makePerpBisector('A ≠ B ⊢ IsPerpBisector (perpBisector A B) A B.', { showCircles: true, showM: true, lineLabel: 'perpBisector' }),
};

const indexPath = path.join(root, 'src', 'data', 'theorems.json');
const indexData = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
const publicIds = indexData.theorems
  .filter((t) => t.fileId === 'Construct' && !t.isPrivate)
  .map((t) => t.id);

const missing = publicIds.filter((id) => !constructDiagrams[id]);
const extra = Object.keys(constructDiagrams).filter((id) => !publicIds.includes(id));

if (missing.length > 0 || extra.length > 0) {
  console.error('Construct coverage mismatch!', { missing, extra });
  process.exit(1);
}

const outPath = path.join(root, 'src', 'data', 'diagrams', 'construct.json');
fs.writeFileSync(outPath, JSON.stringify(constructDiagrams, null, 2) + '\n', 'utf8');
console.log(
  `Wrote ${Object.keys(constructDiagrams).length} Construct SVG specs (100% of ${publicIds.length} public declarations) -> src/data/diagrams/construct.json`
);
