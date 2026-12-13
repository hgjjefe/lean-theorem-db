import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');

// Reusable CCW triangle & convex quad coordinates
const TRI_ABC = {
  A: { x: 0.2, y: 0.1, labelOffset: [-13, 10] },
  B: { x: 3.8, y: 0.1, labelOffset: [13, 10] },
  C: { x: 1.7, y: 2.5, labelOffset: [0, -14] },
};

const QUAD_ABCD = {
  A: { x: 0.3, y: 0.2, labelOffset: [-13, 10] },
  B: { x: 3.4, y: 0.0, labelOffset: [13, 10] },
  C: { x: 3.9, y: 2.2, labelOffset: [13, -10] },
  D: { x: 0.9, y: 2.5, labelOffset: [-13, -10] },
};

const QUAD_EDGES = [
  { from: 'A', to: 'B', role: 'base' },
  { from: 'B', to: 'C', role: 'base' },
  { from: 'C', to: 'D', role: 'base' },
  { from: 'D', to: 'A', role: 'base' },
];

const TRI_EDGES = [
  { from: 'A', to: 'B', role: 'base' },
  { from: 'B', to: 'C', role: 'base' },
  { from: 'C', to: 'A', role: 'base' },
];

function makeBetween4(caption, givenBrackets, concBrackets) {
  return {
    caption,
    points: {
      A: { x: 0.0, y: 0.0, labelOffset: [0, 16] },
      B: { x: 1.5, y: 0.0, labelOffset: [0, 16], role: 'given' },
      C: { x: 3.0, y: 0.0, labelOffset: [0, 16], role: 'given' },
      D: { x: 4.5, y: 0.0, labelOffset: [0, 16] },
    },
    lines: [{ p1: 'A', p2: 'D', role: 'base' }],
    betweenBrackets: [...givenBrackets, ...concBrackets],
  };
}

function makeRayAngleTransfer({ caption, vertex = 'A', givenArc, concArc, valLabel }) {
  // Collinear A - B - C along horizontal, ray to D above
  const isC = vertex === 'C';
  const points = isC
    ? {
        A: { x: 0.0, y: 0.2, labelOffset: [0, 15] },
        B: { x: 1.9, y: 0.2, labelOffset: [0, 15], role: 'given' },
        C: { x: 3.8, y: 0.2, labelOffset: [12, 12], role: 'given' },
        D: { x: 1.3, y: 2.3, labelOffset: [-10, -12] },
      }
    : {
        A: { x: 0.2, y: 0.2, labelOffset: [-12, 12], role: 'given' },
        B: { x: 2.0, y: 0.2, labelOffset: [0, 15], role: 'given' },
        C: { x: 3.8, y: 0.2, labelOffset: [0, 15] },
        D: { x: 2.6, y: 2.3, labelOffset: [10, -12] },
      };

  return {
    caption,
    points,
    segments: [
      { from: 'A', to: 'C', role: 'given' },
      { from: vertex, to: 'D', role: 'base' },
    ],
    angles: [
      { ...givenArc, role: 'given', radius: 22, label: valLabel ? `${valLabel}` : undefined },
      {
        ...concArc,
        role: 'conclusion',
        radius: 31,
        arcs: 1,
        label: valLabel ? `${valLabel}` : undefined,
      },
    ],
  };
}

function makeDualRayAngle(caption) {
  return {
    caption,
    points: {
      O: { x: 0.2, y: 0.2, labelOffset: [-13, 11], role: 'given' },
      'P₁': { x: 2.1, y: 0.2, labelOffset: [0, 15], role: 'given' },
      'Q₁': { x: 3.9, y: 0.2, labelOffset: [0, 15] },
      'P₂': { x: 1.6, y: 1.45, labelOffset: [-13, -8], role: 'given' },
      'Q₂': { x: 2.9, y: 2.6, labelOffset: [12, -10] },
    },
    segments: [
      { from: 'O', to: 'Q₁', role: 'given' },
      { from: 'O', to: 'Q₂', role: 'given' },
    ],
    angles: [
      { a: 'P₁', vertex: 'O', c: 'P₂', role: 'given', radius: 22, label: 'θ' },
      { a: 'Q₁', vertex: 'O', c: 'Q₂', role: 'conclusion', radius: 33, label: 'θ' },
    ],
  };
}

const diagrams = {
  // === 1–4. BETWEENNESS (B4, B5, B7) ===
  'Diagrammatic::sbtw_lineMap_of_ne': {
    caption: 'Given: A ≠ B and 0 < t < 1. Deduced: lineMap A B t lies strictly between A and B.',
    points: {
      A: { x: 0.0, y: 0.0, labelOffset: [0, 16], role: 'given' },
      M: { x: 2.4, y: 0.0, label: 'lineMap(t)', labelOffset: [0, -16], role: 'conclusion' },
      B: { x: 4.0, y: 0.0, labelOffset: [0, 16], role: 'given' },
    },
    segments: [{ from: 'A', to: 'B', role: 'given' }],
    betweenBrackets: [{ from: 'A', mid: 'M', to: 'B', role: 'conclusion', offset: 28, label: '0 < t < 1' }],
  },

  "Diagrammatic::sbtw_of_sbtw_of_sbtw'": makeBetween4(
    'System E (B4): A–B–C & A–C–D (blue) ⊢ A–B–D & B–C–D (emerald).',
    [
      { from: 'A', mid: 'B', to: 'C', role: 'given', offset: -24, label: 'A–B–C' },
      { from: 'A', mid: 'C', to: 'D', role: 'given', offset: -44, label: 'A–C–D' },
    ],
    [
      { from: 'B', mid: 'C', to: 'D', role: 'conclusion', offset: 28, label: 'B–C–D' },
      { from: 'A', mid: 'B', to: 'D', role: 'conclusion', offset: 48, label: 'A–B–D' },
    ]
  ),

  'Diagrammatic::sbtw_of_sbtw_of_sbtw': makeBetween4(
    'System E (B5): A–B–C & B–C–D (blue) ⊢ A–B–D & A–C–D (emerald).',
    [
      { from: 'A', mid: 'B', to: 'C', role: 'given', offset: -24, label: 'A–B–C' },
      { from: 'B', mid: 'C', to: 'D', role: 'given', offset: -44, label: 'B–C–D' },
    ],
    [
      { from: 'A', mid: 'C', to: 'D', role: 'conclusion', offset: 28, label: 'A–C–D' },
      { from: 'A', mid: 'B', to: 'D', role: 'conclusion', offset: 48, label: 'A–B–D' },
    ]
  ),

  'Diagrammatic::not_sbtw_of_sbtw_of_sbtw': {
    caption: 'System E (B7): A–B–C & A–B–D (blue) ⊢ B is NOT between C and D (emerald).',
    points: {
      A: { x: 0.0, y: 0.0, labelOffset: [0, 16] },
      B: { x: 1.5, y: 0.0, labelOffset: [0, 16], role: 'given' },
      C: { x: 3.1, y: 0.0, labelOffset: [0, 16], role: 'conclusion' },
      D: { x: 4.5, y: 0.0, labelOffset: [0, 16], role: 'conclusion' },
    },
    lines: [{ p1: 'A', p2: 'D', role: 'base' }],
    betweenBrackets: [
      { from: 'A', mid: 'B', to: 'C', role: 'given', offset: -24, label: 'A–B–C' },
      { from: 'A', mid: 'B', to: 'D', role: 'given', offset: -44, label: 'A–B–D' },
    ],
    labels: [{ x: 3.1, y: -0.75, text: '¬ Sbtw C B D', role: 'conclusion' }],
  },

  // === 5–15. SAMESIDE / DIFFSIDE AXIOMS (S1–S5) ===
  'Diagrammatic::SameSide.refl': {
    caption: 'System E (S1): P not on line AB ⊢ SameSide P P A B.',
    points: {
      A: { x: 0.3, y: 0.3, labelOffset: [0, 15] },
      B: { x: 3.9, y: 0.3, labelOffset: [0, 15] },
      P: { x: 2.1, y: 1.9, labelOffset: [0, -14], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'A', p2: 'B', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
  },

  'Diagrammatic::SameSide.symm': {
    caption: 'System E (S2): SameSide P Q A B ⊢ SameSide Q P A B.',
    points: {
      A: { x: 0.2, y: 0.2, labelOffset: [0, 15] },
      B: { x: 4.0, y: 0.2, labelOffset: [0, 15] },
      P: { x: 1.3, y: 1.8, labelOffset: [-12, -10], role: 'given' },
      Q: { x: 3.0, y: 1.6, labelOffset: [12, -10], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'A', p2: 'B', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
    segments: [{ from: 'P', to: 'Q', role: 'conclusion', dashed: true, label: 'symm' }],
  },

  'Diagrammatic::DiffSide.symm': {
    caption: 'System E (S2): DiffSide P Q A B ⊢ DiffSide Q P A B.',
    points: {
      A: { x: 0.2, y: 1.1, labelOffset: [-10, -12] },
      B: { x: 4.0, y: 1.1, labelOffset: [10, -12] },
      P: { x: 1.5, y: 2.2, labelOffset: [-12, -8], role: 'given' },
      Q: { x: 2.8, y: 0.0, labelOffset: [12, 10], role: 'conclusion' },
    },
    halfPlanes: [
      { p1: 'A', p2: 'B', side: 'left', role: 'given' },
      { p1: 'A', p2: 'B', side: 'right', role: 'conclusion' },
    ],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
    segments: [{ from: 'P', to: 'Q', role: 'conclusion', dashed: true }],
  },

  'Diagrammatic::SameSide.swap_line': {
    caption: 'Swapping line endpoints: SameSide P Q A B ⊢ SameSide P Q B A.',
    points: {
      A: { x: 0.4, y: 0.3, labelOffset: [0, 15], role: 'conclusion' },
      B: { x: 3.8, y: 0.3, labelOffset: [0, 15], role: 'conclusion' },
      P: { x: 1.3, y: 1.8, labelOffset: [-12, -10], role: 'given' },
      Q: { x: 2.9, y: 1.7, labelOffset: [12, -10], role: 'given' },
    },
    halfPlanes: [{ p1: 'A', p2: 'B', side: 'left', role: 'given' }],
    lines: [{ p1: 'A', p2: 'B', role: 'conclusion', label: 'A↔B' }],
  },

  'Diagrammatic::DiffSide.swap_line': {
    caption: 'Swapping line endpoints: DiffSide P Q A B ⊢ DiffSide P Q B A.',
    points: {
      A: { x: 0.4, y: 1.1, labelOffset: [0, -13], role: 'conclusion' },
      B: { x: 3.8, y: 1.1, labelOffset: [0, -13], role: 'conclusion' },
      P: { x: 1.5, y: 2.2, labelOffset: [-12, -8], role: 'given' },
      Q: { x: 2.7, y: 0.0, labelOffset: [12, 10], role: 'given' },
    },
    halfPlanes: [
      { p1: 'A', p2: 'B', side: 'left', role: 'given' },
      { p1: 'A', p2: 'B', side: 'right', role: 'conclusion' },
    ],
    lines: [{ p1: 'A', p2: 'B', role: 'conclusion', label: 'A↔B' }],
  },

  'Diagrammatic::SameSide.nonCollinear': {
    caption: 'System E (S3): SameSide P Q A B ⊢ NonCollinear A B P ∧ NonCollinear A B Q.',
    points: {
      A: { x: 0.3, y: 0.2, labelOffset: [-10, 14] },
      B: { x: 3.8, y: 0.2, labelOffset: [10, 14] },
      P: { x: 1.2, y: 1.9, labelOffset: [-10, -12], role: 'conclusion' },
      Q: { x: 3.0, y: 1.8, labelOffset: [10, -12], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'A', p2: 'B', side: 'left', role: 'given' }],
    polygons: [
      { vertices: ['A', 'B', 'P'], role: 'conclusion', opacity: 0.7 },
      { vertices: ['A', 'B', 'Q'], role: 'conclusion', opacity: 0.7 },
    ],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
  },

  'Diagrammatic::DiffSide.nonCollinear': {
    caption: 'System E (S3): DiffSide P Q A B ⊢ NonCollinear A B P ∧ NonCollinear A B Q.',
    points: {
      A: { x: 0.3, y: 1.1, labelOffset: [-12, -10] },
      B: { x: 3.8, y: 1.1, labelOffset: [12, -10] },
      P: { x: 1.5, y: 2.3, labelOffset: [0, -13], role: 'conclusion' },
      Q: { x: 2.6, y: -0.1, labelOffset: [0, 14], role: 'conclusion' },
    },
    polygons: [
      { vertices: ['A', 'B', 'P'], role: 'conclusion', opacity: 0.8 },
      { vertices: ['A', 'B', 'Q'], role: 'conclusion', opacity: 0.8 },
    ],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
  },

  'Diagrammatic::SameSide.trans': {
    caption: 'System E (S4): SameSide P Q AB & SameSide Q R AB ⊢ SameSide P R AB.',
    points: {
      A: { x: 0.2, y: 0.2, labelOffset: [0, 15] },
      B: { x: 4.2, y: 0.2, labelOffset: [0, 15] },
      P: { x: 0.9, y: 1.7, labelOffset: [-12, -10], role: 'conclusion' },
      Q: { x: 2.2, y: 2.1, labelOffset: [0, -14], role: 'given' },
      R: { x: 3.5, y: 1.6, labelOffset: [12, -10], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'A', p2: 'B', side: 'left', role: 'given' }],
    lines: [{ p1: 'A', p2: 'B', role: 'base' }],
    segments: [
      { from: 'P', to: 'Q', role: 'given' },
      { from: 'Q', to: 'R', role: 'given' },
      { from: 'P', to: 'R', role: 'conclusion', dashed: true },
    ],
  },

  'Diagrammatic::SameSide.trans_diffSide': {
    caption: 'SameSide P Q AB & DiffSide Q R AB ⊢ DiffSide P R AB.',
    points: {
      A: { x: 0.2, y: 1.1, labelOffset: [-10, -12] },
      B: { x: 4.2, y: 1.1, labelOffset: [10, -12] },
      P: { x: 1.1, y: 2.1, labelOffset: [-12, -8], role: 'conclusion' },
      Q: { x: 2.8, y: 2.1, labelOffset: [12, -8], role: 'given' },
      R: { x: 3.1, y: 0.0, labelOffset: [12, 10], role: 'conclusion' },
    },
    halfPlanes: [
      { p1: 'A', p2: 'B', side: 'left', role: 'given' },
      { p1: 'A', p2: 'B', side: 'right', role: 'conclusion' },
    ],
    lines: [{ p1: 'A', p2: 'B', role: 'base' }],
    segments: [
      { from: 'P', to: 'Q', role: 'given' },
      { from: 'Q', to: 'R', role: 'given' },
      { from: 'P', to: 'R', role: 'conclusion', dashed: true },
    ],
  },

  'Diagrammatic::DiffSide.trans_diffSide': {
    caption: 'DiffSide P Q AB & DiffSide Q R AB ⊢ SameSide P R AB.',
    points: {
      A: { x: 0.2, y: 1.1, labelOffset: [-10, -12] },
      B: { x: 4.2, y: 1.1, labelOffset: [10, -12] },
      P: { x: 1.1, y: 2.1, labelOffset: [-12, -8], role: 'conclusion' },
      Q: { x: 2.2, y: 0.0, labelOffset: [0, 14], role: 'given' },
      R: { x: 3.3, y: 2.1, labelOffset: [12, -8], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'A', p2: 'B', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'A', p2: 'B', role: 'base' }],
    segments: [
      { from: 'P', to: 'Q', role: 'given' },
      { from: 'Q', to: 'R', role: 'given' },
      { from: 'P', to: 'R', role: 'conclusion', dashed: true },
    ],
  },

  'Diagrammatic::sameSide_or_sameSide_of_diffSide': {
    caption: 'System E (S5): Plane separation — R ∉ AB shares a half-plane with either P or Q.',
    points: {
      A: { x: 0.2, y: 1.1, labelOffset: [-10, -12] },
      B: { x: 4.2, y: 1.1, labelOffset: [10, -12] },
      P: { x: 1.2, y: 2.1, labelOffset: [-12, -8], role: 'given' },
      Q: { x: 1.2, y: 0.1, labelOffset: [-12, 10], role: 'given' },
      R: { x: 3.1, y: 2.0, labelOffset: [12, -8], role: 'conclusion' },
      R2: { x: 3.1, y: 0.2, label: 'R?', labelOffset: [14, 10], role: 'aux' },
    },
    halfPlanes: [
      { p1: 'A', p2: 'B', side: 'left', role: 'conclusion' },
      { p1: 'A', p2: 'B', side: 'right', role: 'given' },
    ],
    lines: [{ p1: 'A', p2: 'B', role: 'base' }],
    segments: [
      { from: 'P', to: 'R', role: 'conclusion', dashed: true },
      { from: 'Q', to: 'R2', role: 'aux', dashed: true },
    ],
  },

  // === 16–19. PASCH & SIDE-BETWEENNESS (P1, P2, P3, I1+CI1) ===
  'Diagrammatic::sameSide_of_sbtw_of_sameSide': {
    caption: 'System E (P1): Half-plane convexity — Sbtw P Q R & SameSide P R AB ⊢ SameSide P Q AB ∧ SameSide Q R AB.',
    points: {
      A: { x: 0.2, y: 0.2, labelOffset: [0, 15] },
      B: { x: 4.2, y: 0.2, labelOffset: [0, 15] },
      P: { x: 0.9, y: 1.4, labelOffset: [-12, -10], role: 'given' },
      Q: { x: 2.2, y: 1.8, labelOffset: [0, -14], role: 'conclusion' },
      R: { x: 3.5, y: 2.2, labelOffset: [12, -10], role: 'given' },
    },
    halfPlanes: [{ p1: 'A', p2: 'B', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'A', p2: 'B', role: 'base' }],
    segments: [{ from: 'P', to: 'R', role: 'given' }],
  },

  'Diagrammatic::sameSide_of_sbtw_of_collinear': {
    caption: 'System E (P2): Sbtw P Q R with P ∈ AB & Q ∉ AB ⊢ SameSide Q R AB.',
    points: {
      A: { x: 0.2, y: 0.3, labelOffset: [0, 15] },
      B: { x: 4.2, y: 0.3, labelOffset: [0, 15] },
      P: { x: 1.4, y: 0.3, labelOffset: [0, 15], role: 'given' },
      Q: { x: 2.4, y: 1.35, labelOffset: [-12, -10], role: 'conclusion' },
      R: { x: 3.4, y: 2.4, labelOffset: [12, -10], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'A', p2: 'B', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
    segments: [{ from: 'P', to: 'R', role: 'given' }],
  },

  'Diagrammatic::diffSide_of_sbtw_of_collinear': {
    caption: 'System E (P3): Sbtw P Q R with Q ∈ AB & P ∉ AB ⊢ DiffSide P R AB.',
    points: {
      A: { x: 0.0, y: 1.1, labelOffset: [-10, -12] },
      B: { x: 4.2, y: 1.1, labelOffset: [10, -12] },
      Q: { x: 2.1, y: 1.1, labelOffset: [13, -10], role: 'given' },
      P: { x: 1.4, y: 2.3, labelOffset: [-12, -8], role: 'conclusion' },
      R: { x: 2.8, y: -0.1, labelOffset: [12, 10], role: 'conclusion' },
    },
    halfPlanes: [
      { p1: 'A', p2: 'B', side: 'left', role: 'given' },
      { p1: 'A', p2: 'B', side: 'right', role: 'conclusion' },
    ],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
    segments: [{ from: 'P', to: 'R', role: 'conclusion', dashed: true }],
  },

  'Diagrammatic::exists_sbtw_collinear_of_diffSide': {
    caption: 'System E (I1+CI1): DiffSide P Q AB ⊢ ∃ X on AB with Sbtw P X Q.',
    points: {
      A: { x: 0.0, y: 1.1, labelOffset: [-10, -12] },
      B: { x: 4.2, y: 1.1, labelOffset: [10, -12] },
      P: { x: 1.3, y: 2.3, labelOffset: [-12, -8], role: 'given' },
      Q: { x: 2.9, y: -0.1, labelOffset: [12, 10], role: 'given' },
      X: { x: 2.1, y: 1.1, labelOffset: [14, -10], role: 'conclusion' },
    },
    halfPlanes: [
      { p1: 'A', p2: 'B', side: 'left', role: 'given' },
      { p1: 'A', p2: 'B', side: 'right', role: 'given' },
    ],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
    segments: [{ from: 'P', to: 'Q', role: 'conclusion', dashed: true }],
  },

  // === 20–21. ANGLE ADDITION ===
  'Diagrammatic::ang_add_of_sameSide': {
    caption: 'System E (DA2): D inside ∠ABC (SameSide D C AB & D A BC) ⊢ ∠ABD + ∠DBC = ∠ABC.',
    points: {
      B: { x: 0.4, y: 0.3, labelOffset: [-14, 10] },
      A: { x: 2.2, y: 2.5, labelOffset: [0, -14] },
      C: { x: 3.8, y: 0.3, labelOffset: [14, 8] },
      D: { x: 3.0, y: 1.75, labelOffset: [12, -8], role: 'given' },
    },
    rays: [
      { from: 'B', through: 'A', role: 'base' },
      { from: 'B', through: 'C', role: 'base' },
      { from: 'B', through: 'D', role: 'given' },
    ],
    angles: [
      { a: 'A', vertex: 'B', c: 'D', role: 'conclusion', arcs: 1, radius: 25, label: 'α' },
      { a: 'D', vertex: 'B', c: 'C', role: 'conclusion', arcs: 2, radius: 21, label: 'β' },
    ],
  },

  'Diagrammatic::ang_add_of_diffSide': {
    caption: 'Given: DiffSide A C OB & ∠AOB + ∠BOC ≤ 180°. Deduced: ∠AOC = ∠AOB + ∠BOC.',
    points: {
      O: { x: 0.5, y: 1.1, labelOffset: [-14, 2] },
      B: { x: 3.9, y: 1.1, labelOffset: [12, 12], role: 'given' },
      A: { x: 2.8, y: 2.4, labelOffset: [10, -10], role: 'given' },
      C: { x: 2.9, y: -0.1, labelOffset: [10, 10], role: 'given' },
    },
    halfPlanes: [
      { p1: 'O', p2: 'B', side: 'left', role: 'given' },
      { p1: 'O', p2: 'B', side: 'right', role: 'aux' },
    ],
    lines: [{ p1: 'O', p2: 'B', role: 'given' }],
    rays: [
      { from: 'O', through: 'A', role: 'base' },
      { from: 'O', through: 'C', role: 'base' },
    ],
    angles: [
      { a: 'A', vertex: 'O', c: 'B', role: 'given', radius: 22, label: 'α' },
      { a: 'B', vertex: 'O', c: 'C', role: 'given', radius: 22, label: 'β' },
      { a: 'A', vertex: 'O', c: 'C', role: 'conclusion', radius: 33, label: 'α+β' },
    ],
  },

  // === 22–25. PARALLEL & RAY-SIDE HELPERS ===
  'Diagrammatic::Parallel.trans': {
    caption: 'Given: AB ∥ CD and CD ∥ EF (blue). Deduced: AB ∥ EF (emerald).',
    points: {
      A: { x: 0.4, y: 2.2, labelOffset: [-10, -12] },
      B: { x: 3.6, y: 2.2, labelOffset: [10, -12] },
      C: { x: 0.4, y: 1.2, labelOffset: [-10, -12] },
      D: { x: 3.6, y: 1.2, labelOffset: [10, -12] },
      E: { x: 0.4, y: 0.2, labelOffset: [-10, 13] },
      F: { x: 3.6, y: 0.2, labelOffset: [10, 13] },
    },
    lines: [
      { p1: 'A', p2: 'B', role: 'conclusion', parallelMarks: 1 },
      { p1: 'C', p2: 'D', role: 'given', parallelMarks: 1 },
      { p1: 'E', p2: 'F', role: 'conclusion', parallelMarks: 1 },
    ],
  },

  'Diagrammatic::parallel_shift': {
    caption: 'Translating vector A − B to start at E yields a parallel line E—E′.',
    points: {
      B: { x: 0.6, y: 1.8, labelOffset: [-12, -8], role: 'given' },
      A: { x: 3.2, y: 2.3, labelOffset: [12, -8], role: 'given' },
      E: { x: 1.0, y: 0.3, labelOffset: [-12, 10], role: 'given' },
      Ep: { x: 3.6, y: 0.8, label: 'E+(A−B)', labelOffset: [6, 15], role: 'conclusion' },
    },
    segments: [
      { from: 'B', to: 'A', role: 'given', arrow: true, parallelMarks: 1 },
      { from: 'E', to: 'Ep', role: 'conclusion', arrow: true, parallelMarks: 1 },
    ],
  },

  'Diagrammatic::diffSide_of_sameRay': {
    caption: 'Given: vectors D→C and E→F have the same direction (SameRay). Deduced: DiffSide D F C E.',
    points: {
      D: { x: 0.2, y: 2.1, labelOffset: [-12, -8], role: 'conclusion' },
      C: { x: 2.2, y: 2.1, labelOffset: [10, -12], role: 'given' },
      E: { x: 1.5, y: 0.3, labelOffset: [-12, 11], role: 'given' },
      F: { x: 3.5, y: 0.3, labelOffset: [12, 11], role: 'conclusion' },
    },
    halfPlanes: [
      { p1: 'E', p2: 'C', side: 'left', role: 'given' },
      { p1: 'E', p2: 'C', side: 'right', role: 'conclusion' },
    ],
    lines: [{ p1: 'C', p2: 'E', role: 'base' }],
    segments: [
      { from: 'D', to: 'C', role: 'given', arrow: true, parallelMarks: 1 },
      { from: 'E', to: 'F', role: 'given', arrow: true, parallelMarks: 1 },
    ],
  },

  'Diagrammatic::diffSide_of_between_parallel': {
    caption: 'Line EF parallel to AB, CD and strictly between them separates A and C (DiffSide A C EF).',
    points: {
      A: { x: 0.7, y: 2.3, labelOffset: [-10, -12], role: 'conclusion' },
      B: { x: 3.5, y: 2.3, labelOffset: [10, -12] },
      E: { x: 1.0, y: 1.2, labelOffset: [-10, -12], role: 'given' },
      F: { x: 3.5, y: 1.2, labelOffset: [10, -12] },
      C: { x: 0.7, y: 0.1, labelOffset: [-10, 13], role: 'conclusion' },
      D: { x: 3.5, y: 0.1, labelOffset: [10, 13] },
    },
    halfPlanes: [
      { p1: 'E', p2: 'F', side: 'left', role: 'given' },
      { p1: 'E', p2: 'F', side: 'right', role: 'conclusion' },
    ],
    lines: [
      { p1: 'A', p2: 'B', role: 'given', parallelMarks: 1 },
      { p1: 'E', p2: 'F', role: 'conclusion', parallelMarks: 1 },
      { p1: 'C', p2: 'D', role: 'given', parallelMarks: 1 },
    ],
  },

  // === 26–27. AREA SPLITTING ===
  'Diagrammatic::area_add_of_sbtw': {
    caption: 'System E (DR2): Sbtw A C B ⊢ △ACD + △CBD = △ABD.',
    points: {
      A: { x: 0.0, y: 0.0, labelOffset: [-13, 10] },
      C: { x: 1.7, y: 0.0, labelOffset: [0, 15], role: 'given' },
      B: { x: 4.0, y: 0.0, labelOffset: [13, 10] },
      D: { x: 2.1, y: 2.4, labelOffset: [0, -14] },
    },
    polygons: [
      { vertices: ['A', 'C', 'D'], role: 'given', opacity: 0.8 },
      { vertices: ['C', 'B', 'D'], role: 'conclusion', opacity: 0.8 },
    ],
    segments: [
      { from: 'A', to: 'B', role: 'given' },
      { from: 'A', to: 'D', role: 'base' },
      { from: 'B', to: 'D', role: 'base' },
      { from: 'C', to: 'D', role: 'conclusion', dashed: true },
    ],
    labels: [
      { x: 1.15, y: 0.7, text: '△ACD', role: 'given' },
      { x: 2.6, y: 0.7, text: '△CBD', role: 'conclusion' },
    ],
  },

  'Diagrammatic::area_quad_of_diffSide': {
    caption: 'Given: DiffSide B C P Q. Deduced: Area [B, P, C, Q] = △BPQ + △PQC.',
    points: {
      B: { x: 0.2, y: 1.2, labelOffset: [-14, 0], role: 'given' },
      P: { x: 1.8, y: 2.4, labelOffset: [0, -14] },
      C: { x: 3.9, y: 1.3, labelOffset: [14, 0], role: 'given' },
      Q: { x: 2.2, y: 0.0, labelOffset: [0, 15] },
    },
    polygons: [
      { vertices: ['B', 'P', 'Q'], role: 'given', opacity: 0.85 },
      { vertices: ['P', 'Q', 'C'], role: 'conclusion', opacity: 0.85 },
    ],
    segments: [
      { from: 'B', to: 'P', role: 'base' },
      { from: 'P', to: 'C', role: 'base' },
      { from: 'C', to: 'Q', role: 'base' },
      { from: 'Q', to: 'B', role: 'base' },
      { from: 'P', to: 'Q', role: 'conclusion', dashed: true },
    ],
    labels: [
      { x: 1.3, y: 1.2, text: '△BPQ', role: 'given' },
      { x: 2.75, y: 1.2, text: '△PQC', role: 'conclusion' },
    ],
  },

  // === 28–31. TRIANGLE & CONVEX QUAD BRIDGES ===
  'Diagrammatic::sameSide_of_inside_tri': {
    caption: 'P inside △ABC lies on the same side of each sideline as the opposite vertex.',
    points: {
      ...TRI_ABC,
      P: { x: 1.85, y: 0.95, labelOffset: [12, -8], role: 'conclusion' },
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'conclusion', opacity: 0.85 }],
    segments: [
      ...TRI_EDGES,
      { from: 'P', to: 'A', role: 'conclusion', dashed: true },
      { from: 'P', to: 'B', role: 'conclusion', dashed: true },
      { from: 'P', to: 'C', role: 'conclusion', dashed: true },
    ],
  },

  'Diagrammatic::IsConvexQuad.sameSide_sides': {
    caption: 'In convex quad ABCD, the other two vertices lie on the same side of every sideline.',
    points: QUAD_ABCD,
    polygons: [{ vertices: ['A', 'B', 'C', 'D'], role: 'conclusion', opacity: 0.85 }],
    lines: [
      { p1: 'A', p2: 'B', role: 'given', dashed: true },
      { p1: 'B', p2: 'C', role: 'given', dashed: true },
      { p1: 'C', p2: 'D', role: 'given', dashed: true },
      { p1: 'D', p2: 'A', role: 'given', dashed: true },
    ],
    segments: QUAD_EDGES,
  },

  'Diagrammatic::IsConvexQuad.diffSide_diags': {
    caption: 'In convex quad ABCD, each diagonal separates the other two opposite vertices.',
    points: QUAD_ABCD,
    polygons: [{ vertices: ['A', 'B', 'C', 'D'], role: 'given', opacity: 0.6 }],
    segments: [
      ...QUAD_EDGES,
      { from: 'A', to: 'C', role: 'conclusion', dashed: true },
      { from: 'B', to: 'D', role: 'conclusion', dashed: true },
    ],
  },

  'Diagrammatic::IsConvexQuad.sameSide_of_inside': {
    caption: 'P inside convex quad ABCD lies on the same side of every sideline as the opposite vertices.',
    points: {
      ...QUAD_ABCD,
      P: { x: 2.1, y: 1.2, labelOffset: [12, -8], role: 'conclusion' },
    },
    polygons: [{ vertices: ['A', 'B', 'C', 'D'], role: 'given', opacity: 0.7 }],
    segments: [
      ...QUAD_EDGES,
      { from: 'P', to: 'A', role: 'conclusion', dashed: true },
      { from: 'P', to: 'B', role: 'conclusion', dashed: true },
      { from: 'P', to: 'C', role: 'conclusion', dashed: true },
      { from: 'P', to: 'D', role: 'conclusion', dashed: true },
    ],
  },

  // === 32–38. NONCOLLINEARITY RULES ===
  'Diagrammatic::nonCollinear_of_sbtw_right': {
    caption: 'Given: NonCollinear A B C & Sbtw A D C. Deduced: NonCollinear A B D.',
    points: {
      A: { x: 0.2, y: 0.1, labelOffset: [-13, 10] },
      C: { x: 3.8, y: 0.1, labelOffset: [13, 10] },
      B: { x: 1.8, y: 2.5, labelOffset: [0, -14] },
      D: { x: 2.2, y: 0.1, labelOffset: [0, 15], role: 'given' },
    },
    polygons: [{ vertices: ['A', 'B', 'D'], role: 'conclusion', opacity: 0.9 }],
    segments: [
      { from: 'A', to: 'C', role: 'given' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'A', to: 'B', role: 'conclusion' },
      { from: 'B', to: 'D', role: 'conclusion', dashed: true },
    ],
  },

  'Diagrammatic::nonCollinear_of_sbtw_left': {
    caption: 'Given: NonCollinear A B C & Sbtw A D C. Deduced: NonCollinear D B C.',
    points: {
      A: { x: 0.2, y: 0.1, labelOffset: [-13, 10] },
      C: { x: 3.8, y: 0.1, labelOffset: [13, 10] },
      B: { x: 1.8, y: 2.5, labelOffset: [0, -14] },
      D: { x: 1.7, y: 0.1, labelOffset: [0, 15], role: 'given' },
    },
    polygons: [{ vertices: ['D', 'B', 'C'], role: 'conclusion', opacity: 0.9 }],
    segments: [
      { from: 'A', to: 'C', role: 'given' },
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'conclusion' },
      { from: 'B', to: 'D', role: 'conclusion', dashed: true },
    ],
  },

  'Diagrammatic::NonCollinear.swap_12': {
    caption: 'Swapping first two vertices preserves non-collinearity: NonCollinear A B C ⊢ NonCollinear B A C.',
    points: {
      A: { ...TRI_ABC.A, role: 'conclusion' },
      B: { ...TRI_ABC.B, role: 'conclusion' },
      C: TRI_ABC.C,
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'conclusion', opacity: 0.75 }],
    segments: [{ from: 'A', to: 'B', role: 'conclusion', label: 'A ↔ B' }, ...TRI_EDGES.slice(1)],
  },

  'Diagrammatic::NonCollinear.swap_23': {
    caption: 'Swapping last two vertices preserves non-collinearity: NonCollinear A B C ⊢ NonCollinear A C B.',
    points: {
      A: TRI_ABC.A,
      B: { ...TRI_ABC.B, role: 'conclusion' },
      C: { ...TRI_ABC.C, role: 'conclusion' },
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'conclusion', opacity: 0.75 }],
    segments: [TRI_EDGES[0], { from: 'B', to: 'C', role: 'conclusion', label: 'B ↔ C' }, TRI_EDGES[2]],
  },

  'Diagrammatic::NonCollinear.ne_12': {
    caption: 'NonCollinear A B C ⊢ A ≠ B.',
    points: { A: { ...TRI_ABC.A, role: 'conclusion' }, B: { ...TRI_ABC.B, role: 'conclusion' }, C: TRI_ABC.C },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'given', opacity: 0.55 }],
    segments: [{ from: 'A', to: 'B', role: 'conclusion', label: 'A ≠ B' }, TRI_EDGES[1], TRI_EDGES[2]],
  },

  'Diagrammatic::NonCollinear.ne_13': {
    caption: 'NonCollinear A B C ⊢ A ≠ C.',
    points: { A: { ...TRI_ABC.A, role: 'conclusion' }, B: TRI_ABC.B, C: { ...TRI_ABC.C, role: 'conclusion' } },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'given', opacity: 0.55 }],
    segments: [TRI_EDGES[0], TRI_EDGES[1], { from: 'A', to: 'C', role: 'conclusion', label: 'A ≠ C' }],
  },

  'Diagrammatic::NonCollinear.ne_23': {
    caption: 'NonCollinear A B C ⊢ B ≠ C.',
    points: { A: TRI_ABC.A, B: { ...TRI_ABC.B, role: 'conclusion' }, C: { ...TRI_ABC.C, role: 'conclusion' } },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'given', opacity: 0.55 }],
    segments: [TRI_EDGES[0], { from: 'B', to: 'C', role: 'conclusion', label: 'B ≠ C' }, TRI_EDGES[2]],
  },

  // === 39–41. SUBSEGMENT & TRIANGLE-SIDE SAMESIDE ===
  'Diagrammatic::sameSide_sub_left': {
    caption: 'Restricting line AC to subsegment AD (Sbtw A D C) preserves SameSide P Q.',
    points: {
      A: { x: 0.2, y: 0.2, labelOffset: [0, 15], role: 'conclusion' },
      D: { x: 2.1, y: 0.2, labelOffset: [0, 15], role: 'conclusion' },
      C: { x: 4.0, y: 0.2, labelOffset: [0, 15] },
      P: { x: 1.2, y: 1.8, labelOffset: [-12, -10], role: 'given' },
      Q: { x: 3.1, y: 1.7, labelOffset: [12, -10], role: 'given' },
    },
    halfPlanes: [{ p1: 'A', p2: 'C', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'A', p2: 'C', role: 'given', dashed: true }],
    segments: [{ from: 'A', to: 'D', role: 'conclusion', label: 'AD' }],
  },

  'Diagrammatic::sameSide_sub_right': {
    caption: 'Restricting line AC to subsegment DC (Sbtw A D C) preserves SameSide P Q.',
    points: {
      A: { x: 0.2, y: 0.2, labelOffset: [0, 15] },
      D: { x: 2.1, y: 0.2, labelOffset: [0, 15], role: 'conclusion' },
      C: { x: 4.0, y: 0.2, labelOffset: [0, 15], role: 'conclusion' },
      P: { x: 1.2, y: 1.8, labelOffset: [-12, -10], role: 'given' },
      Q: { x: 3.1, y: 1.7, labelOffset: [12, -10], role: 'given' },
    },
    halfPlanes: [{ p1: 'A', p2: 'C', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'A', p2: 'C', role: 'given', dashed: true }],
    segments: [{ from: 'D', to: 'C', role: 'conclusion', label: 'DC' }],
  },

  'Diagrammatic::sameSide_of_sbtw_side': {
    caption: 'Given: NonCollinear A B C & Sbtw B F C. Deduced: B and F lie on the same side of AC.',
    points: {
      A: { x: 0.0, y: 0.2, labelOffset: [-12, 12] },
      C: { x: 3.8, y: 0.2, labelOffset: [12, 12] },
      B: { x: 1.3, y: 2.3, labelOffset: [-10, -12], role: 'conclusion' },
      F: { x: 2.6, y: 1.21, labelOffset: [13, -8], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'A', p2: 'C', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'A', p2: 'C', role: 'given' }],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'given' },
    ],
  },

  // === 42–45. DIAGRAMRULES: SBTW PROJECTIONS ===
  'Diagrammatic::DiagramRules.sbtw_124_of_123_234': makeBetween4(
    'Forward rule (B5 left): Sbtw A B C & Sbtw B C D ⊢ Sbtw A B D.',
    [
      { from: 'A', mid: 'B', to: 'C', role: 'given', offset: -24, label: 'A–B–C' },
      { from: 'B', mid: 'C', to: 'D', role: 'given', offset: -44, label: 'B–C–D' },
    ],
    [{ from: 'A', mid: 'B', to: 'D', role: 'conclusion', offset: 34, label: 'A–B–D' }]
  ),

  'Diagrammatic::DiagramRules.sbtw_134_of_123_234': makeBetween4(
    'Forward rule (B5 right): Sbtw A B C & Sbtw B C D ⊢ Sbtw A C D.',
    [
      { from: 'A', mid: 'B', to: 'C', role: 'given', offset: -24, label: 'A–B–C' },
      { from: 'B', mid: 'C', to: 'D', role: 'given', offset: -44, label: 'B–C–D' },
    ],
    [{ from: 'A', mid: 'C', to: 'D', role: 'conclusion', offset: 34, label: 'A–C–D' }]
  ),

  'Diagrammatic::DiagramRules.sbtw_124_of_123_134': makeBetween4(
    'Forward rule (B4 left): Sbtw A B C & Sbtw A C D ⊢ Sbtw A B D.',
    [
      { from: 'A', mid: 'B', to: 'C', role: 'given', offset: -24, label: 'A–B–C' },
      { from: 'A', mid: 'C', to: 'D', role: 'given', offset: -44, label: 'A–C–D' },
    ],
    [{ from: 'A', mid: 'B', to: 'D', role: 'conclusion', offset: 34, label: 'A–B–D' }]
  ),

  'Diagrammatic::DiagramRules.sbtw_234_of_123_134': makeBetween4(
    'Forward rule (B4 right): Sbtw A B C & Sbtw A C D ⊢ Sbtw B C D.',
    [
      { from: 'A', mid: 'B', to: 'C', role: 'given', offset: -24, label: 'A–B–C' },
      { from: 'A', mid: 'C', to: 'D', role: 'given', offset: -44, label: 'A–C–D' },
    ],
    [{ from: 'B', mid: 'C', to: 'D', role: 'conclusion', offset: 34, label: 'B–C–D' }]
  ),

  // === 46–49. DIAGRAMRULES: SAMESIDE/DIFFSIDE -> NONCOLLINEAR PROJECTIONS ===
  'Diagrammatic::DiagramRules.sameSide_nonCollinear_left': {
    caption: 'SameSide P Q A B ⊢ NonCollinear A B P.',
    points: {
      A: { x: 0.3, y: 0.2, labelOffset: [-10, 14] },
      B: { x: 3.8, y: 0.2, labelOffset: [10, 14] },
      P: { x: 1.2, y: 1.9, labelOffset: [-10, -12], role: 'conclusion' },
      Q: { x: 3.0, y: 1.8, labelOffset: [10, -12], role: 'given' },
    },
    halfPlanes: [{ p1: 'A', p2: 'B', side: 'left', role: 'given' }],
    polygons: [{ vertices: ['A', 'B', 'P'], role: 'conclusion', opacity: 0.9 }],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
  },

  'Diagrammatic::DiagramRules.sameSide_nonCollinear_right': {
    caption: 'SameSide P Q A B ⊢ NonCollinear A B Q.',
    points: {
      A: { x: 0.3, y: 0.2, labelOffset: [-10, 14] },
      B: { x: 3.8, y: 0.2, labelOffset: [10, 14] },
      P: { x: 1.2, y: 1.9, labelOffset: [-10, -12], role: 'given' },
      Q: { x: 3.0, y: 1.8, labelOffset: [10, -12], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'A', p2: 'B', side: 'left', role: 'given' }],
    polygons: [{ vertices: ['A', 'B', 'Q'], role: 'conclusion', opacity: 0.9 }],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
  },

  'Diagrammatic::DiagramRules.diffSide_nonCollinear_left': {
    caption: 'DiffSide P Q A B ⊢ NonCollinear A B P.',
    points: {
      A: { x: 0.3, y: 1.1, labelOffset: [-12, -10] },
      B: { x: 3.8, y: 1.1, labelOffset: [12, -10] },
      P: { x: 1.5, y: 2.3, labelOffset: [0, -13], role: 'conclusion' },
      Q: { x: 2.6, y: -0.1, labelOffset: [0, 14], role: 'given' },
    },
    polygons: [{ vertices: ['A', 'B', 'P'], role: 'conclusion', opacity: 0.9 }],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
  },

  'Diagrammatic::DiagramRules.diffSide_nonCollinear_right': {
    caption: 'DiffSide P Q A B ⊢ NonCollinear A B Q.',
    points: {
      A: { x: 0.3, y: 1.1, labelOffset: [-12, -10] },
      B: { x: 3.8, y: 1.1, labelOffset: [12, -10] },
      P: { x: 1.5, y: 2.3, labelOffset: [0, -13], role: 'given' },
      Q: { x: 2.6, y: -0.1, labelOffset: [0, 14], role: 'conclusion' },
    },
    polygons: [{ vertices: ['A', 'B', 'Q'], role: 'conclusion', opacity: 0.9 }],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
  },

  // === 50–51. DIAGRAMRULES: P1 PROJECTIONS ===
  'Diagrammatic::DiagramRules.sameSide_left_of_sbtw': {
    caption: 'Forward rule (P1 left): Sbtw P Q R & SameSide P R AB ⊢ SameSide P Q AB.',
    points: {
      A: { x: 0.2, y: 0.2, labelOffset: [0, 15] },
      B: { x: 4.2, y: 0.2, labelOffset: [0, 15] },
      P: { x: 0.9, y: 1.4, labelOffset: [-12, -10], role: 'conclusion' },
      Q: { x: 2.2, y: 1.8, labelOffset: [0, -14], role: 'conclusion' },
      R: { x: 3.5, y: 2.2, labelOffset: [12, -10], role: 'given' },
    },
    halfPlanes: [{ p1: 'A', p2: 'B', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'A', p2: 'B', role: 'base' }],
    segments: [
      { from: 'P', to: 'R', role: 'given' },
      { from: 'P', to: 'Q', role: 'conclusion' },
    ],
  },

  'Diagrammatic::DiagramRules.sameSide_right_of_sbtw': {
    caption: 'Forward rule (P1 right): Sbtw P Q R & SameSide P R AB ⊢ SameSide Q R AB.',
    points: {
      A: { x: 0.2, y: 0.2, labelOffset: [0, 15] },
      B: { x: 4.2, y: 0.2, labelOffset: [0, 15] },
      P: { x: 0.9, y: 1.4, labelOffset: [-12, -10], role: 'given' },
      Q: { x: 2.2, y: 1.8, labelOffset: [0, -14], role: 'conclusion' },
      R: { x: 3.5, y: 2.2, labelOffset: [12, -10], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'A', p2: 'B', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'A', p2: 'B', role: 'base' }],
    segments: [
      { from: 'P', to: 'R', role: 'given' },
      { from: 'Q', to: 'R', role: 'conclusion' },
    ],
  },

  // === 52–54. DIAGRAMRULES: INSIDE TRIANGLE PROJECTIONS ===
  'Diagrammatic::DiagramRules.sameSide_PA_BC_of_inside_tri': {
    caption: 'P inside △ABC ⊢ SameSide P A B C (same side of BC as A).',
    points: {
      ...TRI_ABC,
      A: { ...TRI_ABC.A, role: 'conclusion' },
      P: { x: 1.85, y: 0.95, labelOffset: [12, -8], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'B', p2: 'C', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'B', p2: 'C', role: 'given' }],
    segments: [TRI_EDGES[0], TRI_EDGES[2], { from: 'P', to: 'A', role: 'conclusion', dashed: true }],
  },

  'Diagrammatic::DiagramRules.sameSide_PB_CA_of_inside_tri': {
    caption: 'P inside △ABC ⊢ SameSide P B C A (same side of CA as B).',
    points: {
      ...TRI_ABC,
      B: { ...TRI_ABC.B, role: 'conclusion' },
      P: { x: 1.85, y: 0.95, labelOffset: [-12, -8], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'C', p2: 'A', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'C', p2: 'A', role: 'given' }],
    segments: [TRI_EDGES[0], TRI_EDGES[1], { from: 'P', to: 'B', role: 'conclusion', dashed: true }],
  },

  'Diagrammatic::DiagramRules.sameSide_PC_AB_of_inside_tri': {
    caption: 'P inside △ABC ⊢ SameSide P C A B (same side of AB as C).',
    points: {
      ...TRI_ABC,
      C: { ...TRI_ABC.C, role: 'conclusion' },
      P: { x: 1.85, y: 0.95, labelOffset: [12, 4], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'A', p2: 'B', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
    segments: [TRI_EDGES[1], TRI_EDGES[2], { from: 'P', to: 'C', role: 'conclusion', dashed: true }],
  },

  // === 55–58. DIAGRAMRULES: CONVEX QUAD SIDELINES ===
  'Diagrammatic::DiagramRules.convexQuad_sameSide_CD_AB': {
    caption: 'IsConvexQuad ABCD ⊢ SameSide C D A B (C and D on same side of AB).',
    points: { ...QUAD_ABCD, C: { ...QUAD_ABCD.C, role: 'conclusion' }, D: { ...QUAD_ABCD.D, role: 'conclusion' } },
    halfPlanes: [{ p1: 'A', p2: 'B', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
    segments: QUAD_EDGES,
  },

  'Diagrammatic::DiagramRules.convexQuad_sameSide_DA_BC': {
    caption: 'IsConvexQuad ABCD ⊢ SameSide D A B C (D and A on same side of BC).',
    points: { ...QUAD_ABCD, D: { ...QUAD_ABCD.D, role: 'conclusion' }, A: { ...QUAD_ABCD.A, role: 'conclusion' } },
    halfPlanes: [{ p1: 'B', p2: 'C', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'B', p2: 'C', role: 'given' }],
    segments: QUAD_EDGES,
  },

  'Diagrammatic::DiagramRules.convexQuad_sameSide_AB_CD': {
    caption: 'IsConvexQuad ABCD ⊢ SameSide A B C D (A and B on same side of CD).',
    points: { ...QUAD_ABCD, A: { ...QUAD_ABCD.A, role: 'conclusion' }, B: { ...QUAD_ABCD.B, role: 'conclusion' } },
    halfPlanes: [{ p1: 'C', p2: 'D', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'C', p2: 'D', role: 'given' }],
    segments: QUAD_EDGES,
  },

  'Diagrammatic::DiagramRules.convexQuad_sameSide_BC_DA': {
    caption: 'IsConvexQuad ABCD ⊢ SameSide B C D A (B and C on same side of DA).',
    points: { ...QUAD_ABCD, B: { ...QUAD_ABCD.B, role: 'conclusion' }, C: { ...QUAD_ABCD.C, role: 'conclusion' } },
    halfPlanes: [{ p1: 'D', p2: 'A', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'D', p2: 'A', role: 'given' }],
    segments: QUAD_EDGES,
  },

  // === 59–60. DIAGRAMRULES: CONVEX QUAD DIAGONALS ===
  'Diagrammatic::DiagramRules.convexQuad_diffSide_BD_AC': {
    caption: 'IsConvexQuad ABCD ⊢ DiffSide B D A C (B and D on opposite sides of diagonal AC).',
    points: { ...QUAD_ABCD, B: { ...QUAD_ABCD.B, role: 'conclusion' }, D: { ...QUAD_ABCD.D, role: 'conclusion' } },
    halfPlanes: [
      { p1: 'A', p2: 'C', side: 'left', role: 'given' },
      { p1: 'A', p2: 'C', side: 'right', role: 'conclusion' },
    ],
    lines: [{ p1: 'A', p2: 'C', role: 'given' }],
    segments: QUAD_EDGES,
  },

  'Diagrammatic::DiagramRules.convexQuad_diffSide_AC_BD': {
    caption: 'IsConvexQuad ABCD ⊢ DiffSide A C B D (A and C on opposite sides of diagonal BD).',
    points: { ...QUAD_ABCD, A: { ...QUAD_ABCD.A, role: 'conclusion' }, C: { ...QUAD_ABCD.C, role: 'conclusion' } },
    halfPlanes: [
      { p1: 'B', p2: 'D', side: 'left', role: 'given' },
      { p1: 'B', p2: 'D', side: 'right', role: 'conclusion' },
    ],
    lines: [{ p1: 'B', p2: 'D', role: 'given' }],
    segments: QUAD_EDGES,
  },

  // === 61–64. DIAGRAMRULES: INSIDE CONVEX QUAD PROJECTIONS ===
  'Diagrammatic::DiagramRules.convexQuad_inside_PC_AB': {
    caption: 'P inside convex quad ABCD ⊢ SameSide P C A B.',
    points: {
      ...QUAD_ABCD,
      C: { ...QUAD_ABCD.C, role: 'conclusion' },
      P: { x: 2.1, y: 1.2, labelOffset: [-12, -8], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'A', p2: 'B', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
    segments: [...QUAD_EDGES, { from: 'P', to: 'C', role: 'conclusion', dashed: true }],
  },

  'Diagrammatic::DiagramRules.convexQuad_inside_PD_BC': {
    caption: 'P inside convex quad ABCD ⊢ SameSide P D B C.',
    points: {
      ...QUAD_ABCD,
      D: { ...QUAD_ABCD.D, role: 'conclusion' },
      P: { x: 2.1, y: 1.2, labelOffset: [12, 8], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'B', p2: 'C', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'B', p2: 'C', role: 'given' }],
    segments: [...QUAD_EDGES, { from: 'P', to: 'D', role: 'conclusion', dashed: true }],
  },

  'Diagrammatic::DiagramRules.convexQuad_inside_PA_CD': {
    caption: 'P inside convex quad ABCD ⊢ SameSide P A C D.',
    points: {
      ...QUAD_ABCD,
      A: { ...QUAD_ABCD.A, role: 'conclusion' },
      P: { x: 2.1, y: 1.2, labelOffset: [12, -8], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'C', p2: 'D', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'C', p2: 'D', role: 'given' }],
    segments: [...QUAD_EDGES, { from: 'P', to: 'A', role: 'conclusion', dashed: true }],
  },

  'Diagrammatic::DiagramRules.convexQuad_inside_PB_DA': {
    caption: 'P inside convex quad ABCD ⊢ SameSide P B D A.',
    points: {
      ...QUAD_ABCD,
      B: { ...QUAD_ABCD.B, role: 'conclusion' },
      P: { x: 2.1, y: 1.2, labelOffset: [-12, -8], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'D', p2: 'A', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'D', p2: 'A', role: 'given' }],
    segments: [...QUAD_EDGES, { from: 'P', to: 'B', role: 'conclusion', dashed: true }],
  },

  // === 65–71. DIAGRAMRULES: RAY ANGLE EQUALITY VARIANTS ===
  'Diagrammatic::DiagramRules.ang_eq_of_sbtw_symm': makeRayAngleTransfer({
    caption: 'Sbtw A B C ⊢ ∠CAD = ∠BAD (B and C lie on the same ray from A).',
    givenArc: { a: 'B', vertex: 'A', c: 'D' },
    concArc: { a: 'C', vertex: 'A', c: 'D' },
    valLabel: 'θ',
  }),

  'Diagrammatic::DiagramRules.ang_eq_of_sbtw_right': makeRayAngleTransfer({
    caption: 'Sbtw A B C ⊢ ∠DAB = ∠DAC (right-side ray extension from A).',
    givenArc: { a: 'D', vertex: 'A', c: 'B' },
    concArc: { a: 'D', vertex: 'A', c: 'C' },
    valLabel: 'θ',
  }),

  'Diagrammatic::DiagramRules.ang_eq_of_sbtw_right_symm': makeRayAngleTransfer({
    caption: 'Sbtw A B C ⊢ ∠DAC = ∠DAB (right-side ray shrink from A).',
    givenArc: { a: 'D', vertex: 'A', c: 'C' },
    concArc: { a: 'D', vertex: 'A', c: 'B' },
    valLabel: 'θ',
  }),

  'Diagrammatic::DiagramRules.ang_eq_of_sbtw_lr': makeRayAngleTransfer({
    caption: 'Sbtw A B C ⊢ ∠BAD = ∠DAC (ray extension + orientation swap).',
    givenArc: { a: 'B', vertex: 'A', c: 'D' },
    concArc: { a: 'D', vertex: 'A', c: 'C' },
    valLabel: 'θ',
  }),

  'Diagrammatic::DiagramRules.ang_eq_of_sbtw_rl': makeRayAngleTransfer({
    caption: 'Sbtw A B C ⊢ ∠DAB = ∠CAD (ray extension + reversed orientation).',
    givenArc: { a: 'D', vertex: 'A', c: 'B' },
    concArc: { a: 'C', vertex: 'A', c: 'D' },
    valLabel: 'θ',
  }),

  'Diagrammatic::DiagramRules.ang_eq_of_sbtw_lr_symm': makeRayAngleTransfer({
    caption: 'Sbtw A B C ⊢ ∠DAC = ∠BAD (ray shrink + orientation swap).',
    givenArc: { a: 'D', vertex: 'A', c: 'C' },
    concArc: { a: 'B', vertex: 'A', c: 'D' },
    valLabel: 'θ',
  }),

  'Diagrammatic::DiagramRules.ang_eq_of_sbtw_rl_symm': makeRayAngleTransfer({
    caption: 'Sbtw A B C ⊢ ∠CAD = ∠DAB (ray shrink + reversed orientation).',
    givenArc: { a: 'C', vertex: 'A', c: 'D' },
    concArc: { a: 'D', vertex: 'A', c: 'B' },
    valLabel: 'θ',
  }),

  // === 72–75. DIAGRAMRULES: BOTH-RAY ANGLE EQUALITY ===
  'Diagrammatic::DiagramRules.ang_eq_of_sbtw_both': makeDualRayAngle(
    'Sbtw O P₁ Q₁ & Sbtw O P₂ Q₂ ⊢ ∠P₁OP₂ = ∠Q₁OQ₂ (extending both rays).'
  ),
  'Diagrammatic::DiagramRules.ang_eq_of_sbtw_both_symm': makeDualRayAngle(
    'Sbtw O P₁ Q₁ & Sbtw O P₂ Q₂ ⊢ ∠Q₁OQ₂ = ∠P₁OP₂ (shrinking both rays).'
  ),
  'Diagrammatic::DiagramRules.ang_eq_of_sbtw_both_comm': makeDualRayAngle(
    'Sbtw O P₁ Q₁ & Sbtw O P₂ Q₂ ⊢ ∠P₁OP₂ = ∠Q₂OQ₁ (extending both rays + comm).'
  ),
  'Diagrammatic::DiagramRules.ang_eq_of_sbtw_both_comm_symm': makeDualRayAngle(
    'Sbtw O P₁ Q₁ & Sbtw O P₂ Q₂ ⊢ ∠Q₂OQ₁ = ∠P₁OP₂ (shrinking both rays + comm).'
  ),

  // === 76–83. DIAGRAMRULES: METRIC ANGLE VALUE TRANSFER ===
  'Diagrammatic::DiagramRules.ang_val_left_ext': makeRayAngleTransfer({
    caption: 'Sbtw A B C & ∠BAD = r (blue) ⊢ ∠CAD = r (emerald).',
    givenArc: { a: 'B', vertex: 'A', c: 'D' },
    concArc: { a: 'C', vertex: 'A', c: 'D' },
    valLabel: 'r',
  }),

  'Diagrammatic::DiagramRules.ang_val_left_shrink': makeRayAngleTransfer({
    caption: 'Sbtw A B C & ∠CAD = r (blue) ⊢ ∠BAD = r (emerald).',
    givenArc: { a: 'C', vertex: 'A', c: 'D' },
    concArc: { a: 'B', vertex: 'A', c: 'D' },
    valLabel: 'r',
  }),

  'Diagrammatic::DiagramRules.ang_val_right_ext': makeRayAngleTransfer({
    caption: 'Sbtw A B C & ∠DAB = r (blue) ⊢ ∠DAC = r (emerald).',
    givenArc: { a: 'D', vertex: 'A', c: 'B' },
    concArc: { a: 'D', vertex: 'A', c: 'C' },
    valLabel: 'r',
  }),

  'Diagrammatic::DiagramRules.ang_val_right_shrink': makeRayAngleTransfer({
    caption: 'Sbtw A B C & ∠DAC = r (blue) ⊢ ∠DAB = r (emerald).',
    givenArc: { a: 'D', vertex: 'A', c: 'C' },
    concArc: { a: 'D', vertex: 'A', c: 'B' },
    valLabel: 'r',
  }),

  "Diagrammatic::DiagramRules.ang_val_left_ext'": makeRayAngleTransfer({
    caption: 'Sbtw A B C & ∠BCD = r (blue) ⊢ ∠ACD = r (emerald, vertex at C).',
    vertex: 'C',
    givenArc: { a: 'B', vertex: 'C', c: 'D' },
    concArc: { a: 'A', vertex: 'C', c: 'D' },
    valLabel: 'r',
  }),

  "Diagrammatic::DiagramRules.ang_val_left_shrink'": makeRayAngleTransfer({
    caption: 'Sbtw A B C & ∠ACD = r (blue) ⊢ ∠BCD = r (emerald, vertex at C).',
    vertex: 'C',
    givenArc: { a: 'A', vertex: 'C', c: 'D' },
    concArc: { a: 'B', vertex: 'C', c: 'D' },
    valLabel: 'r',
  }),

  "Diagrammatic::DiagramRules.ang_val_right_ext'": makeRayAngleTransfer({
    caption: 'Sbtw A B C & ∠DCB = r (blue) ⊢ ∠DCA = r (emerald, vertex at C).',
    vertex: 'C',
    givenArc: { a: 'D', vertex: 'C', c: 'B' },
    concArc: { a: 'D', vertex: 'C', c: 'A' },
    valLabel: 'r',
  }),

  "Diagrammatic::DiagramRules.ang_val_right_shrink'": makeRayAngleTransfer({
    caption: 'Sbtw A B C & ∠DCA = r (blue) ⊢ ∠DCB = r (emerald, vertex at C).',
    vertex: 'C',
    givenArc: { a: 'D', vertex: 'C', c: 'A' },
    concArc: { a: 'D', vertex: 'C', c: 'B' },
    valLabel: 'r',
  }),

  // === 84. ANGLE VALUE COMMUTATIVITY ===
  'Diagrammatic::DiagramRules.ang_eq_val_comm': {
    caption: 'Angle symmetry: ∠CBA = r (blue) ⊢ ∠ABC = r (emerald).',
    points: {
      B: { x: 0.4, y: 0.2, labelOffset: [-14, 10], role: 'given' },
      A: { x: 2.3, y: 2.3, labelOffset: [0, -14] },
      C: { x: 3.8, y: 0.2, labelOffset: [14, 10] },
    },
    segments: [
      { from: 'B', to: 'A', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
    ],
    angles: [
      { a: 'C', vertex: 'B', c: 'A', role: 'given', radius: 22, label: 'r' },
      { a: 'A', vertex: 'B', c: 'C', role: 'conclusion', radius: 32, label: 'r' },
    ],
  },
};

// Verify exact 1-to-1 coverage of all 84 public declarations in Diagrammatic.lean
const indexPath = path.join(root, 'src', 'data', 'theorems.json');
const indexData = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
const publicDiagrammaticIds = indexData.theorems
  .filter((t) => t.fileId === 'Diagrammatic' && !t.isPrivate)
  .map((t) => t.id);

const missing = publicDiagrammaticIds.filter((id) => !diagrams[id]);
const extra = Object.keys(diagrams).filter((id) => !publicDiagrammaticIds.includes(id));

if (missing.length > 0 || extra.length > 0) {
  console.error('Coverage mismatch!', { missing, extra });
  process.exit(1);
}

const outPath = path.join(root, 'src', 'data', 'diagrams', 'diagrammatic.json');
fs.writeFileSync(outPath, JSON.stringify(diagrams, null, 2) + '\n', 'utf8');
console.log(
  `Wrote ${Object.keys(diagrams).length} Diagrammatic SVG specs (100% of ${publicDiagrammaticIds.length} public declarations) -> src/data/diagrams/diagrammatic.json`
);
