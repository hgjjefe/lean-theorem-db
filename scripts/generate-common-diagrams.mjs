import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');

function polar(deg, r = 1.65) {
  const rad = (deg * Math.PI) / 180;
  return { x: +(Math.cos(rad) * r).toFixed(3), y: +(Math.sin(rad) * r).toFixed(3) };
}

function polarPt(deg, r, label, role = 'base') {
  const p = polar(deg, r);
  const rad = (deg * Math.PI) / 180;
  return {
    x: p.x,
    y: p.y,
    ...(label ? { label } : {}),
    labelOffset: [Math.round(Math.cos(rad) * 14), Math.round(-Math.sin(rad) * 14)],
    role,
  };
}

// Helper for two symmetric circles ⊙ A B and ⊙ B A (radius = AB = 2.0, A=(-1,0), B=(1,0))
// Intersections at (0, ±sqrt(3)) = (0, ±1.732)
function makeSymmInterCC(caption, highlightPt, highlightCircle) {
  return {
    caption,
    points: {
      A: { x: -1.0, y: 0, labelOffset: [-13, 12], role: 'given' },
      B: { x: 1.0, y: 0, labelOffset: [13, 12], role: 'given' },
      I1: { x: 0, y: 1.732, label: 'inter.1', labelOffset: [0, -14], role: highlightPt === 1 ? 'conclusion' : 'aux' },
      I2: { x: 0, y: -1.732, label: 'inter.2', labelOffset: [0, 15], role: highlightPt === 2 ? 'conclusion' : 'aux' },
    },
    circles: [
      { center: 'A', through: 'B', role: highlightCircle === 'left' ? 'conclusion' : 'given' },
      { center: 'B', through: 'A', role: highlightCircle === 'right' ? 'conclusion' : 'given' },
    ],
    segments: [{ from: 'A', to: 'B', role: 'aux', dashed: true }],
  };
}

function makeHalfplaneAngLt(caption, smallA, smallC, bigA, bigC) {
  return {
    caption,
    points: {
      O: { x: 0, y: 0, labelOffset: [0, 16], role: 'given' },
      A: polarPt(0, 1.9, 'A', 'given'),
      P: polarPt(52, 1.75, 'P', 'given'),
      B: polarPt(122, 1.75, 'B', 'given'),
      Am: polarPt(180, 1.9, 'mirror A', 'aux'),
    },
    lines: [{ p1: 'Am', p2: 'A', role: 'aux', dashed: true }],
    segments: [
      { from: 'O', to: 'A', role: 'given', arrow: true },
      { from: 'O', to: 'P', role: 'given', arrow: true },
      { from: 'O', to: 'B', role: 'given', arrow: true },
    ],
    angles: [
      { a: smallA, vertex: 'O', c: smallC, role: 'given', radius: 22, label: 'α' },
      { a: bigA, vertex: 'O', c: bigC, role: 'conclusion', radius: 33, label: '> α' },
    ],
  };
}

const commonDiagrams = {
  // === 1–2. ABBREVIATIONS ===
  'WhatIfTest.Common::Distinct': {
    caption: 'Distinct [A, B, C] ↔ pairwise distinct points (A ≠ B, A ≠ C, B ≠ C).',
    points: {
      A: { x: 0.3, y: 0.2, labelOffset: [-12, 11], role: 'conclusion' },
      B: { x: 3.4, y: 0.3, labelOffset: [12, 11], role: 'conclusion' },
      C: { x: 1.7, y: 2.1, labelOffset: [0, -14], role: 'conclusion' },
    },
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', dashed: true, label: '≠' },
      { from: 'B', to: 'C', role: 'conclusion', dashed: true, label: '≠' },
      { from: 'C', to: 'A', role: 'conclusion', dashed: true, label: '≠' },
    ],
  },

  'WhatIfTest.Common::InsideAngle': {
    caption: 'InsideAngle P A B C ↔ SameSide P C B A ∧ SameSide P A B C (P inside ∠ABC).',
    points: {
      B: { x: 0.3, y: 0.2, labelOffset: [-14, 10], role: 'given' },
      C: { x: 3.9, y: 0.2, labelOffset: [13, 10], role: 'given' },
      A: { x: 2.1, y: 2.5, labelOffset: [0, -14], role: 'given' },
      P: { x: 2.9, y: 1.5, labelOffset: [12, -8], role: 'conclusion' },
    },
    polygons: [{ vertices: ['B', 'C', 'P', 'A'], role: 'conclusion', opacity: 0.65 }],
    rays: [
      { from: 'B', through: 'A', role: 'given' },
      { from: 'B', through: 'C', role: 'given' },
      { from: 'B', through: 'P', role: 'conclusion', dashed: true },
    ],
  },

  // === 3–7. LIST / NODUP HELPERS ===
  'WhatIfTest.Common::ne_of_not_mem_of_mem': {
    caption: 'x ∉ l & y ∈ l ⊢ x ≠ y.',
    points: {
      O: { x: 1.2, y: 1.0, hidden: true },
      R: { x: 2.3, y: 1.0, hidden: true },
      y: { x: 1.4, y: 1.1, labelOffset: [11, -10], role: 'given' },
      x: { x: 3.3, y: 1.2, labelOffset: [11, -10], role: 'conclusion' },
    },
    circles: [{ center: 'O', through: 'R', role: 'given', dashed: true }],
    segments: [{ from: 'y', to: 'x', role: 'conclusion', dashed: true, label: 'x ≠ y' }],
    labels: [{ x: 0.6, y: 0.35, text: 'l', role: 'given' }],
  },

  'WhatIfTest.Common::nodup_head_not_mem': {
    caption: '(a :: l).Nodup ⊢ a ∉ l.',
    points: {
      a: { x: 0.4, y: 0.6, labelOffset: [0, -14], role: 'conclusion' },
      x1: { x: 2.0, y: 0.6, label: 'l₁', labelOffset: [0, -14], role: 'given' },
      x2: { x: 3.0, y: 0.6, label: 'l₂', labelOffset: [0, -14], role: 'given' },
      x3: { x: 4.0, y: 0.6, label: 'l₃', labelOffset: [0, -14], role: 'given' },
    },
    segments: [{ from: 'x1', to: 'x3', role: 'given' }],
    labels: [{ x: 1.2, y: 0.1, text: 'a ∉ l', role: 'conclusion' }],
  },

  'WhatIfTest.Common::nodup_tail': {
    caption: '(a :: l).Nodup ⊢ l.Nodup.',
    points: {
      a: { x: 0.4, y: 0.5, labelOffset: [0, -14], role: 'aux' },
      x1: { x: 1.8, y: 0.5, label: 'l₁', labelOffset: [0, -14], role: 'conclusion' },
      x2: { x: 2.9, y: 0.5, label: 'l₂', labelOffset: [0, -14], role: 'conclusion' },
      x3: { x: 4.0, y: 0.5, label: 'l₃', labelOffset: [0, -14], role: 'conclusion' },
    },
    segments: [{ from: 'x1', to: 'x3', role: 'conclusion' }],
    labels: [{ x: 2.9, y: -0.05, text: 'l.Nodup', role: 'conclusion' }],
  },

  'WhatIfTest.Common::mem_cons_here': {
    caption: 'a ∈ a :: l (head membership).',
    points: {
      a: { x: 0.6, y: 0.5, labelOffset: [0, -14], role: 'conclusion' },
      x1: { x: 2.0, y: 0.5, label: 'l₁', labelOffset: [0, -14], role: 'base' },
      x2: { x: 3.3, y: 0.5, label: 'l₂', labelOffset: [0, -14], role: 'base' },
    },
    segments: [{ from: 'a', to: 'x2', role: 'base' }],
    labels: [{ x: 0.6, y: -0.05, text: '∈ a :: l', role: 'conclusion' }],
  },

  'WhatIfTest.Common::mem_cons_there': {
    caption: 'x ∈ l ⊢ x ∈ a :: l (tail membership).',
    points: {
      a: { x: 0.6, y: 0.5, labelOffset: [0, -14], role: 'base' },
      x: { x: 2.1, y: 0.5, labelOffset: [0, -14], role: 'conclusion' },
      x2: { x: 3.5, y: 0.5, label: '…', labelOffset: [0, -14], role: 'base' },
    },
    segments: [{ from: 'a', to: 'x2', role: 'base' }],
    labels: [{ x: 2.1, y: -0.05, text: 'x ∈ a :: l', role: 'conclusion' }],
  },

  // === 8–10. DISTANCE & ANGLE BASICS ===
  'WhatIfTest.Common::ne_of_dist_pos': {
    caption: '0 < dist X Y ⊢ X ≠ Y.',
    points: {
      X: { x: 0.5, y: 0.5, labelOffset: [-12, 10], role: 'conclusion' },
      Y: { x: 3.6, y: 1.2, labelOffset: [12, -10], role: 'conclusion' },
    },
    segments: [{ from: 'X', to: 'Y', role: 'given', label: 'd > 0' }],
    labels: [{ x: 2.05, y: 0.2, text: 'X ≠ Y', role: 'conclusion' }],
  },

  'WhatIfTest.Common::ne_of_dist_ne_zero': {
    caption: 'dist X Y ≠ 0 ⊢ X ≠ Y.',
    points: {
      X: { x: 0.5, y: 0.5, labelOffset: [-12, 10], role: 'conclusion' },
      Y: { x: 3.6, y: 1.2, labelOffset: [12, -10], role: 'conclusion' },
    },
    segments: [{ from: 'X', to: 'Y', role: 'given', label: 'd ≠ 0' }],
    labels: [{ x: 2.05, y: 0.2, text: 'X ≠ Y', role: 'conclusion' }],
  },

  'WhatIfTest.Common::angle_comm_pt': {
    caption: '∠ABC = ∠CBA (angle symmetry around vertex B).',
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

  // === 11–25. DISTINCTNESS & NONCOLLINEARITY ===
  'WhatIfTest.Common::NonCollinear.distinct': {
    caption: 'NonCollinear A B C ⊢ Distinct [A, B, C].',
    points: {
      A: { x: 0.2, y: 0.1, labelOffset: [-13, 10], role: 'conclusion' },
      B: { x: 3.8, y: 0.1, labelOffset: [13, 10], role: 'conclusion' },
      C: { x: 1.8, y: 2.4, labelOffset: [0, -14], role: 'conclusion' },
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'given', opacity: 0.65 }],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion' },
      { from: 'B', to: 'C', role: 'conclusion' },
      { from: 'C', to: 'A', role: 'conclusion' },
    ],
  },

  'WhatIfTest.Common::not_nonCollinear_iff_collinear': {
    caption: '¬ NonCollinear A B C ↔ Collinear {A, B, C}.',
    points: {
      A: { x: 0.4, y: 0.4, labelOffset: [0, 15], role: 'conclusion' },
      B: { x: 2.1, y: 1.0, labelOffset: [0, 15], role: 'conclusion' },
      C: { x: 3.8, y: 1.6, labelOffset: [0, 15], role: 'conclusion' },
    },
    lines: [{ p1: 'A', p2: 'C', role: 'conclusion' }],
  },

  'WhatIfTest.Common::NonCollinear.not_mem_line': {
    caption: 'NonCollinear A B C ⊢ C ∉ A—B.',
    points: {
      A: { x: 0.4, y: 0.2, labelOffset: [0, 15], role: 'given' },
      B: { x: 3.7, y: 0.2, labelOffset: [0, 15], role: 'given' },
      C: { x: 2.0, y: 2.1, labelOffset: [0, -14], role: 'conclusion' },
    },
    lines: [{ p1: 'A', p2: 'B', role: 'given', label: 'A—B' }],
    labels: [{ x: 2.0, y: 1.2, text: 'C ∉ A—B', role: 'conclusion' }],
  },

  'WhatIfTest.Common::line_ne_of_nonCollinear_left': {
    caption: 'A ≠ B & NonCollinear C D A ⊢ A—B ≠ C—D.',
    points: {
      C: { x: 0.3, y: 0.3, labelOffset: [0, 15], role: 'given' },
      D: { x: 3.9, y: 0.3, labelOffset: [0, 15], role: 'given' },
      A: { x: 1.4, y: 2.1, labelOffset: [-12, -10], role: 'conclusion' },
      B: { x: 3.3, y: 1.2, labelOffset: [12, -8], role: 'base' },
    },
    lines: [
      { p1: 'C', p2: 'D', role: 'given', label: 'C—D' },
      { p1: 'A', p2: 'B', role: 'conclusion', label: 'A—B' },
    ],
  },

  'WhatIfTest.Common::line_ne_of_nonCollinear_right': {
    caption: 'A ≠ B & NonCollinear C D B ⊢ A—B ≠ C—D.',
    points: {
      C: { x: 0.3, y: 0.3, labelOffset: [0, 15], role: 'given' },
      D: { x: 3.9, y: 0.3, labelOffset: [0, 15], role: 'given' },
      A: { x: 1.1, y: 1.0, labelOffset: [-12, -10], role: 'base' },
      B: { x: 3.0, y: 2.2, labelOffset: [12, -10], role: 'conclusion' },
    },
    lines: [
      { p1: 'C', p2: 'D', role: 'given', label: 'C—D' },
      { p1: 'A', p2: 'B', role: 'conclusion', label: 'A—B' },
    ],
  },

  'WhatIfTest.Common::IsEquilateral.distinct': {
    caption: 'IsEquilateral A B C ⊢ Distinct [A, B, C].',
    points: {
      A: { x: 0.5, y: 0.1, labelOffset: [-13, 10], role: 'conclusion' },
      B: { x: 3.5, y: 0.1, labelOffset: [13, 10], role: 'conclusion' },
      C: { x: 2.0, y: 2.698, labelOffset: [0, -14], role: 'conclusion' },
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'given', opacity: 0.65 }],
    segments: [
      { from: 'A', to: 'B', role: 'given', ticks: 1 },
      { from: 'B', to: 'C', role: 'given', ticks: 1 },
      { from: 'C', to: 'A', role: 'given', ticks: 1 },
    ],
  },

  'WhatIfTest.Common::Sbtw.distinct': {
    caption: 'Sbtw A B C ⊢ Distinct [A, B, C].',
    points: {
      A: { x: 0.0, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      B: { x: 2.0, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      C: { x: 4.0, y: 0, labelOffset: [0, 16], role: 'conclusion' },
    },
    lines: [{ p1: 'A', p2: 'C', role: 'base' }],
    betweenBrackets: [{ from: 'A', mid: 'B', to: 'C', role: 'given', offset: -26, label: 'A ≠ B ≠ C ≠ A' }],
  },

  'WhatIfTest.Common::OrderedOnLine.distinct': {
    caption: 'OrderedOnLine ps ⊢ Distinct ps.',
    points: {
      'P₁': { x: 0.0, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      'P₂': { x: 1.5, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      'P₃': { x: 3.0, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      'P₄': { x: 4.5, y: 0, labelOffset: [0, 16], role: 'conclusion' },
    },
    lines: [{ p1: 'P₁', p2: 'P₄', role: 'given' }],
    labels: [{ x: 2.25, y: 0.65, text: 'all pairwise distinct', role: 'conclusion' }],
  },

  'WhatIfTest.Common::SameSide.distinct_left': {
    caption: 'SameSide P Q A B ⊢ Distinct [A, B, P].',
    points: {
      A: { x: 0.3, y: 0.2, labelOffset: [-10, 14], role: 'conclusion' },
      B: { x: 3.8, y: 0.2, labelOffset: [10, 14], role: 'conclusion' },
      P: { x: 1.2, y: 1.9, labelOffset: [-10, -12], role: 'conclusion' },
      Q: { x: 3.1, y: 1.7, labelOffset: [10, -12], role: 'given' },
    },
    halfPlanes: [{ p1: 'A', p2: 'B', side: 'left', role: 'given' }],
    polygons: [{ vertices: ['A', 'B', 'P'], role: 'conclusion', opacity: 0.85 }],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
  },

  'WhatIfTest.Common::SameSide.distinct_right': {
    caption: 'SameSide P Q A B ⊢ Distinct [A, B, Q].',
    points: {
      A: { x: 0.3, y: 0.2, labelOffset: [-10, 14], role: 'conclusion' },
      B: { x: 3.8, y: 0.2, labelOffset: [10, 14], role: 'conclusion' },
      P: { x: 1.2, y: 1.9, labelOffset: [-10, -12], role: 'given' },
      Q: { x: 3.1, y: 1.7, labelOffset: [10, -12], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'A', p2: 'B', side: 'left', role: 'given' }],
    polygons: [{ vertices: ['A', 'B', 'Q'], role: 'conclusion', opacity: 0.85 }],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
  },

  'WhatIfTest.Common::DiffSide.nonCollinear_left': {
    caption: 'DiffSide P Q A B ⊢ NonCollinear A B P.',
    points: {
      A: { x: 0.3, y: 1.1, labelOffset: [-12, -10] },
      B: { x: 3.8, y: 1.1, labelOffset: [12, -10] },
      P: { x: 1.5, y: 2.3, labelOffset: [0, -13], role: 'conclusion' },
      Q: { x: 2.7, y: -0.1, labelOffset: [0, 14], role: 'given' },
    },
    polygons: [{ vertices: ['A', 'B', 'P'], role: 'conclusion', opacity: 0.9 }],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
  },

  'WhatIfTest.Common::DiffSide.nonCollinear_right': {
    caption: 'DiffSide P Q A B ⊢ NonCollinear A B Q.',
    points: {
      A: { x: 0.3, y: 1.1, labelOffset: [-12, -10] },
      B: { x: 3.8, y: 1.1, labelOffset: [12, -10] },
      P: { x: 1.5, y: 2.3, labelOffset: [0, -13], role: 'given' },
      Q: { x: 2.7, y: -0.1, labelOffset: [0, 14], role: 'conclusion' },
    },
    polygons: [{ vertices: ['A', 'B', 'Q'], role: 'conclusion', opacity: 0.9 }],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
  },

  'WhatIfTest.Common::DiffSide.distinct': {
    caption: 'DiffSide P Q A B ⊢ Distinct [A, B, P, Q] (all four points pairwise distinct).',
    points: {
      A: { x: 0.3, y: 1.1, labelOffset: [-12, -10], role: 'conclusion' },
      B: { x: 3.8, y: 1.1, labelOffset: [12, -10], role: 'conclusion' },
      P: { x: 1.5, y: 2.3, labelOffset: [0, -13], role: 'conclusion' },
      Q: { x: 2.7, y: -0.1, labelOffset: [0, 14], role: 'conclusion' },
    },
    halfPlanes: [
      { p1: 'A', p2: 'B', side: 'left', role: 'given' },
      { p1: 'A', p2: 'B', side: 'right', role: 'conclusion' },
    ],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
  },

  'WhatIfTest.Common::OrderedOnLine.nonCollinear_of_mem': {
    caption: 'P off line ps (via A, B ∈ ps) ⊢ NonCollinear P U V for any distinct U, V ∈ ps.',
    points: {
      A: { x: 0.2, y: 0.2, labelOffset: [0, 15], role: 'given' },
      U: { x: 1.4, y: 0.2, labelOffset: [0, 15], role: 'conclusion' },
      B: { x: 2.7, y: 0.2, labelOffset: [0, 15], role: 'given' },
      V: { x: 4.0, y: 0.2, labelOffset: [0, 15], role: 'conclusion' },
      P: { x: 2.0, y: 2.2, labelOffset: [0, -14], role: 'conclusion' },
    },
    polygons: [{ vertices: ['P', 'U', 'V'], role: 'conclusion', opacity: 0.85 }],
    lines: [{ p1: 'A', p2: 'V', role: 'given' }],
  },

  'WhatIfTest.Common::OrderedOnLine.ne_of_nonCollinear_mem': {
    caption: 'P off line ps (via A, B ∈ ps) & U ∈ ps ⊢ P ≠ U.',
    points: {
      A: { x: 0.3, y: 0.2, labelOffset: [0, 15], role: 'given' },
      B: { x: 2.0, y: 0.2, labelOffset: [0, 15], role: 'given' },
      U: { x: 3.6, y: 0.2, labelOffset: [0, 15], role: 'conclusion' },
      P: { x: 1.8, y: 2.1, labelOffset: [0, -14], role: 'conclusion' },
    },
    lines: [{ p1: 'A', p2: 'U', role: 'given' }],
    segments: [{ from: 'P', to: 'U', role: 'conclusion', dashed: true, label: 'P ≠ U' }],
  },

  // === 26–28. SAMERAYFROM HELPERS ===
  'WhatIfTest.Common::SameRayFrom.of_sbtw_same_left': {
    caption: 'Sbtw A O P & Sbtw A O Q (blue) ⊢ SameRayFrom O P Q (emerald).',
    points: {
      A: { x: 0.0, y: 0, labelOffset: [0, 16], role: 'given' },
      O: { x: 1.5, y: 0, labelOffset: [0, 16], role: 'given' },
      P: { x: 2.9, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      Q: { x: 4.3, y: 0, labelOffset: [0, 16], role: 'conclusion' },
    },
    lines: [{ p1: 'A', p2: 'O', role: 'base' }],
    rays: [{ from: 'O', through: 'Q', role: 'conclusion' }],
    betweenBrackets: [
      { from: 'A', mid: 'O', to: 'P', role: 'given', offset: -24, label: 'A–O–P' },
      { from: 'A', mid: 'O', to: 'Q', role: 'given', offset: -44, label: 'A–O–Q' },
    ],
  },

  'WhatIfTest.Common::SameRayFrom.angle_eq_comm': {
    caption: 'SameRayFrom O P Q′ & SameRayFrom O Q P′ ⊢ ∠POQ = ∠P′OQ′.',
    points: {
      O: { x: 0.2, y: 0.2, labelOffset: [-13, 11], role: 'given' },
      P: { x: 2.0, y: 0.2, labelOffset: [0, 15], role: 'given' },
      Qp: { x: 3.8, y: 0.2, label: 'Q′', labelOffset: [0, 15], role: 'conclusion' },
      Q: { x: 1.5, y: 1.45, labelOffset: [-13, -8], role: 'given' },
      Pp: { x: 2.8, y: 2.6, label: 'P′', labelOffset: [12, -10], role: 'conclusion' },
    },
    rays: [
      { from: 'O', through: 'Qp', role: 'given' },
      { from: 'O', through: 'Pp', role: 'given' },
    ],
    angles: [
      { a: 'P', vertex: 'O', c: 'Q', role: 'given', radius: 22, label: 'θ' },
      { a: 'Pp', vertex: 'O', c: 'Qp', role: 'conclusion', radius: 33, label: 'θ' },
    ],
  },

  'WhatIfTest.Common::NonCollinear.of_sameRay': {
    caption: 'NonCollinear O A B with A′ on ray OA and B′ on ray OB ⊢ NonCollinear O A′ B′.',
    points: {
      O: { x: 0.2, y: 0.2, labelOffset: [-13, 11], role: 'given' },
      A: { x: 2.0, y: 0.2, labelOffset: [0, 15], role: 'given' },
      Ap: { x: 3.8, y: 0.2, label: 'A′', labelOffset: [0, 15], role: 'conclusion' },
      B: { x: 1.5, y: 1.45, labelOffset: [-13, -8], role: 'given' },
      Bp: { x: 2.8, y: 2.6, label: 'B′', labelOffset: [12, -10], role: 'conclusion' },
    },
    polygons: [{ vertices: ['O', 'Ap', 'Bp'], role: 'conclusion', opacity: 0.75 }],
    rays: [
      { from: 'O', through: 'Ap', role: 'given' },
      { from: 'O', through: 'Bp', role: 'given' },
    ],
  },

  // === 29–31. SUBLIST HELPERS ===
  'WhatIfTest.Common::sublist_nil_any': {
    caption: '[] is a sublist of every list l.',
    points: {
      x1: { x: 0.5, y: 0.5, label: 'l₁', labelOffset: [0, 15], role: 'base' },
      x2: { x: 2.0, y: 0.5, label: 'l₂', labelOffset: [0, 15], role: 'base' },
      x3: { x: 3.5, y: 0.5, label: 'l₃', labelOffset: [0, 15], role: 'base' },
    },
    segments: [{ from: 'x1', to: 'x3', role: 'base' }],
    labels: [{ x: 2.0, y: 1.15, text: '[] ⊆ l', role: 'conclusion' }],
  },

  'WhatIfTest.Common::sublist_cons_skip': {
    caption: 'l₁ ⊆ l₂ ⊢ l₁ ⊆ a :: l₂ (skip head a).',
    points: {
      a: { x: 0.4, y: 0.5, labelOffset: [0, 15], role: 'aux' },
      x1: { x: 1.8, y: 0.5, label: 'l₁', labelOffset: [0, 15], role: 'conclusion' },
      x2: { x: 3.4, y: 0.5, label: 'l₂', labelOffset: [0, 15], role: 'conclusion' },
    },
    segments: [
      { from: 'a', to: 'x1', role: 'aux', dashed: true },
      { from: 'x1', to: 'x2', role: 'conclusion' },
    ],
    labels: [{ x: 0.4, y: 1.1, text: 'skip a', role: 'aux' }],
  },

  'WhatIfTest.Common::sublist_cons_take': {
    caption: 'l₁ ⊆ l₂ ⊢ a :: l₁ ⊆ a :: l₂ (take head a).',
    points: {
      a: { x: 0.4, y: 0.5, labelOffset: [0, 15], role: 'conclusion' },
      x1: { x: 1.8, y: 0.5, label: 'l₁', labelOffset: [0, 15], role: 'conclusion' },
      x2: { x: 3.4, y: 0.5, label: 'l₂', labelOffset: [0, 15], role: 'conclusion' },
    },
    segments: [{ from: 'a', to: 'x2', role: 'conclusion' }],
    labels: [{ x: 0.4, y: 1.1, text: 'take a', role: 'conclusion' }],
  },

  // === 32–38. CIRCLE HELPERS ===
  'WhatIfTest.Common::interCC_symm_fst_mem_left': makeSymmInterCC(
    'First intersection of ⊙ A B and ⊙ B A lies on ⊙ A B.',
    1,
    'left'
  ),
  'WhatIfTest.Common::interCC_symm_fst_mem_right': makeSymmInterCC(
    'First intersection of ⊙ A B and ⊙ B A lies on ⊙ B A.',
    1,
    'right'
  ),
  'WhatIfTest.Common::interCC_symm_snd_mem_left': makeSymmInterCC(
    'Second intersection of ⊙ A B and ⊙ B A lies on ⊙ A B.',
    2,
    'left'
  ),
  'WhatIfTest.Common::interCC_symm_snd_mem_right': makeSymmInterCC(
    'Second intersection of ⊙ A B and ⊙ B A lies on ⊙ B A.',
    2,
    'right'
  ),

  'WhatIfTest.Common::inside_circle_center': {
    caption: 'Center O lies strictly inside circle ⊙ O R.',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 10], role: 'conclusion' },
      R: { x: 1.5, y: 0, labelOffset: [13, 0], role: 'given' },
    },
    circles: [{ center: 'O', through: 'R', role: 'given' }],
    segments: [{ from: 'O', to: 'R', role: 'aux', dashed: true }],
  },

  'WhatIfTest.Common::inside_circle_of_dist_lt': {
    caption: 'O ≠ R & dist O P < dist O R ⊢ Inside P (⊙ O R).',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 10], role: 'given' },
      R: { x: 1.5, y: 0, labelOffset: [13, 0], role: 'given' },
      P: { x: 0.65, y: 0.6, labelOffset: [11, -10], role: 'conclusion' },
    },
    circles: [{ center: 'O', through: 'R', role: 'given' }],
    segments: [
      { from: 'O', to: 'R', role: 'given', label: 'r' },
      { from: 'O', to: 'P', role: 'conclusion', label: '< r' },
    ],
  },

  'WhatIfTest.Common::extend_ray_to_circle': {
    caption: 'A ≠ B & Inside B Γ ⊢ ∃ X ∈ Γ ∩ (A—B) with Sbtw A B X (extend ray past B).',
    points: {
      O: { x: 0, y: 0, hidden: true },
      R: { x: 1.4, y: 0, hidden: true },
      A: { x: -2.2, y: 0.35, labelOffset: [-12, 12], role: 'given' },
      B: { x: -0.1, y: 0.35, labelOffset: [0, 15], role: 'given' },
      X: { x: 1.356, y: 0.35, labelOffset: [12, -12], role: 'conclusion' },
    },
    circles: [{ center: 'O', through: 'R', role: 'given' }],
    rays: [{ from: 'A', through: 'B', role: 'given' }],
    betweenBrackets: [{ from: 'A', mid: 'B', to: 'X', role: 'conclusion', offset: -28, label: 'A–B–X' }],
  },

  // === 39–43. EQUILATERAL, SBTW, MIDPOINT, CROSS2 ===
  'WhatIfTest.Common::IsEquilateral.of_dist_eq': {
    caption: 'A ≠ B & AB = BC = CA ⊢ IsEquilateral A B C (auto non-collinear).',
    points: {
      A: { x: 0.5, y: 0.1, labelOffset: [-13, 10], role: 'given' },
      B: { x: 3.5, y: 0.1, labelOffset: [13, 10], role: 'given' },
      C: { x: 2.0, y: 2.698, labelOffset: [0, -14], role: 'conclusion' },
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'conclusion', opacity: 0.8 }],
    segments: [
      { from: 'A', to: 'B', role: 'given', ticks: 1 },
      { from: 'B', to: 'C', role: 'given', ticks: 1 },
      { from: 'C', to: 'A', role: 'given', ticks: 1 },
    ],
  },

  'WhatIfTest.Common::sbtw_dist_add': {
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

  'WhatIfTest.Common::SameRayFrom.eq_of_dist_eq': {
    caption: 'SameRayFrom O P Q & dist O P = dist O Q ⊢ P = Q.',
    points: {
      O: { x: 0.3, y: 0.4, labelOffset: [-12, 11], role: 'given' },
      PQ: { x: 3.1, y: 1.5, label: 'P = Q', labelOffset: [10, -14], role: 'conclusion' },
    },
    rays: [{ from: 'O', through: 'PQ', role: 'given' }],
    segments: [{ from: 'O', to: 'PQ', role: 'conclusion', ticks: 1, label: 'd' }],
  },

  'WhatIfTest.Common::sbtw_midpoint': {
    caption: 'A ≠ B ⊢ Sbtw A (midpoint A B) B.',
    points: {
      A: { x: 0.2, y: 0, labelOffset: [0, 16], role: 'given' },
      M: { x: 2.1, y: 0, label: 'mid', labelOffset: [0, -15], role: 'conclusion' },
      B: { x: 4.0, y: 0, labelOffset: [0, 16], role: 'given' },
    },
    segments: [
      { from: 'A', to: 'M', role: 'conclusion', ticks: 1 },
      { from: 'M', to: 'B', role: 'conclusion', ticks: 1 },
    ],
  },

  'WhatIfTest.Common::angle_pos_of_cross2_ne_zero': {
    caption: 'cross2 (A − O) (B − O) ≠ 0 ⊢ 0 < ∠AOB.',
    points: {
      O: { x: 0.4, y: 0.2, labelOffset: [-14, 10], role: 'given' },
      A: { x: 3.7, y: 0.3, labelOffset: [12, 10], role: 'given' },
      B: { x: 2.3, y: 2.3, labelOffset: [0, -14], role: 'given' },
    },
    segments: [
      { from: 'O', to: 'A', role: 'given', arrow: true },
      { from: 'O', to: 'B', role: 'given', arrow: true },
    ],
    angles: [{ a: 'A', vertex: 'O', c: 'B', role: 'conclusion', radius: 26, label: '> 0' }],
  },

  // === 44–53. HALF-PLANE ORDERED RAYS & ANGLE REORIENT ===
  'WhatIfTest.Common::OrderedRays.ang_lt_of_halfplane': makeHalfplaneAngLt(
    'OrderedRays O [A, P, B, mirror A] ⊢ ∠AOP < ∠AOB ∧ ∠POB < ∠AOB.',
    'A',
    'P',
    'A',
    'B'
  ),

  'WhatIfTest.Common::OrderedRays.rev': {
    caption: 'OrderedRays O ps ⊢ OrderedRays O ps.reverse.',
    points: {
      O: { x: 0, y: 0, labelOffset: [0, 14], role: 'given' },
      'P₁': polarPt(20, 1.65, 'P₁', 'conclusion'),
      'P₂': polarPt(110, 1.65, 'P₂', 'conclusion'),
      'P₃': polarPt(215, 1.65, 'P₃', 'conclusion'),
      'P₄': polarPt(310, 1.65, 'P₄', 'conclusion'),
    },
    segments: [
      { from: 'O', to: 'P₁', role: 'given', arrow: true },
      { from: 'O', to: 'P₂', role: 'given', arrow: true },
      { from: 'O', to: 'P₃', role: 'given', arrow: true },
      { from: 'O', to: 'P₄', role: 'given', arrow: true },
    ],
    circles: [{ center: 'O', radius: 0.85, role: 'conclusion', dashed: true }],
  },

  'WhatIfTest.Common::OrderedRays.ang_lt_ll': makeHalfplaneAngLt(
    'OrderedRays O [A, P, B, mirror A] ⊢ ∠AOP < ∠AOB.',
    'A',
    'P',
    'A',
    'B'
  ),
  'WhatIfTest.Common::OrderedRays.ang_lt_rl': makeHalfplaneAngLt(
    'OrderedRays O [A, P, B, mirror A] ⊢ ∠POA < ∠AOB.',
    'P',
    'A',
    'A',
    'B'
  ),
  'WhatIfTest.Common::OrderedRays.ang_lt_lr': makeHalfplaneAngLt(
    'OrderedRays O [A, P, B, mirror A] ⊢ ∠AOP < ∠BOA.',
    'A',
    'P',
    'B',
    'A'
  ),
  'WhatIfTest.Common::OrderedRays.ang_lt_rr': makeHalfplaneAngLt(
    'OrderedRays O [A, P, B, mirror A] ⊢ ∠POA < ∠BOA.',
    'P',
    'A',
    'B',
    'A'
  ),

  'WhatIfTest.Common::OrderedRays.ang_add_halfplane': {
    caption: 'OrderedRays O [A, P, B, mirror A] ⊢ ∠AOP + ∠POB = ∠AOB.',
    points: {
      O: { x: 0, y: 0, labelOffset: [0, 16], role: 'given' },
      A: polarPt(0, 1.9, 'A', 'given'),
      P: polarPt(54, 1.75, 'P', 'given'),
      B: polarPt(122, 1.75, 'B', 'given'),
      Am: polarPt(180, 1.9, 'mirror A', 'aux'),
    },
    lines: [{ p1: 'Am', p2: 'A', role: 'aux', dashed: true }],
    segments: [
      { from: 'O', to: 'A', role: 'given', arrow: true },
      { from: 'O', to: 'P', role: 'given', arrow: true },
      { from: 'O', to: 'B', role: 'given', arrow: true },
    ],
    angles: [
      { a: 'A', vertex: 'O', c: 'P', role: 'given', radius: 22, label: 'α' },
      { a: 'P', vertex: 'O', c: 'B', role: 'given', radius: 22, label: 'β' },
      { a: 'A', vertex: 'O', c: 'B', role: 'conclusion', radius: 33, label: 'α+β' },
    ],
  },

  'WhatIfTest.Common::OrderedRays.diffSide_halfplane': {
    caption: 'OrderedRays O [A, P, mirror A, Q] ⊢ DiffSide P Q O A.',
    points: {
      O: { x: 0, y: 0, labelOffset: [12, 14], role: 'given' },
      A: polarPt(0, 1.9, 'A', 'given'),
      P: polarPt(62, 1.65, 'P', 'conclusion'),
      Am: polarPt(180, 1.9, 'mirror A', 'given'),
      Q: polarPt(250, 1.65, 'Q', 'conclusion'),
    },
    halfPlanes: [
      { p1: 'Am', p2: 'A', side: 'left', role: 'given' },
      { p1: 'Am', p2: 'A', side: 'right', role: 'conclusion' },
    ],
    lines: [{ p1: 'Am', p2: 'A', role: 'given' }],
    segments: [
      { from: 'O', to: 'P', role: 'conclusion', arrow: true },
      { from: 'O', to: 'Q', role: 'conclusion', arrow: true },
    ],
  },

  'WhatIfTest.Common::OrderedRays.sameSide_halfplane': {
    caption: 'OrderedRays O [A, P, B, mirror A] ⊢ SameSide P B O A.',
    points: {
      O: { x: 0, y: 0, labelOffset: [0, 16], role: 'given' },
      A: polarPt(0, 1.9, 'A', 'given'),
      P: polarPt(52, 1.65, 'P', 'conclusion'),
      B: polarPt(126, 1.65, 'B', 'conclusion'),
      Am: polarPt(180, 1.9, 'mirror A', 'given'),
    },
    halfPlanes: [{ p1: 'Am', p2: 'A', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'Am', p2: 'A', role: 'given' }],
    segments: [
      { from: 'O', to: 'P', role: 'conclusion', arrow: true },
      { from: 'O', to: 'B', role: 'conclusion', arrow: true },
    ],
  },

  'WhatIfTest.Common::ang_add_reorient': {
    caption: 'Congruence substitution for angle addition: ∠a₁Ob₁ + ∠a₂Ob₂ = ∠a₃Ob₃ transfers to equal angles ∠cᵢOdᵢ.',
    points: {
      O: { x: 0.3, y: 0.2, labelOffset: [-14, 10], role: 'given' },
      r1: { x: 3.7, y: 0.2, label: 'a₁/c₁', labelOffset: [10, 14], role: 'given' },
      r2: { x: 2.9, y: 1.65, label: 'b₁/d₁', labelOffset: [14, -8], role: 'given' },
      r3: { x: 1.5, y: 2.5, label: 'b₂/d₂', labelOffset: [0, -14], role: 'given' },
    },
    segments: [
      { from: 'O', to: 'r1', role: 'base' },
      { from: 'O', to: 'r2', role: 'base' },
      { from: 'O', to: 'r3', role: 'base' },
    ],
    angles: [
      { a: 'r1', vertex: 'O', c: 'r2', role: 'given', radius: 22, label: 'α' },
      { a: 'r2', vertex: 'O', c: 'r3', role: 'given', radius: 22, label: 'β' },
      { a: 'r1', vertex: 'O', c: 'r3', role: 'conclusion', radius: 33, label: 'α+β' },
    ],
  },

  // === 54–62. SUPP ANGLES, RAY-CIRCLE, PLANE SEP, PASCH ===
  'WhatIfTest.Common::ang_supp_of_sbtw': {
    caption: 'Sbtw A O A′ (blue) ⊢ ∠AOP + ∠POA′ = 180° (emerald).',
    points: {
      A: { x: 0.0, y: 0.0, labelOffset: [0, 15] },
      O: { x: 2.1, y: 0.0, labelOffset: [0, 16], role: 'given' },
      Ap: { x: 4.2, y: 0.0, label: 'A′', labelOffset: [0, 15] },
      P: { x: 3.0, y: 1.9, labelOffset: [10, -10] },
    },
    lines: [{ p1: 'A', p2: 'Ap', role: 'given' }],
    segments: [{ from: 'O', to: 'P', role: 'base' }],
    angles: [
      { a: 'A', vertex: 'O', c: 'P', role: 'conclusion', arcs: 1, radius: 24, label: 'α' },
      { a: 'P', vertex: 'O', c: 'Ap', role: 'conclusion', arcs: 2, radius: 20, label: 'β' },
    ],
    labels: [{ x: 2.1, y: -0.7, text: 'α + β = 180°', role: 'conclusion' }],
  },

  'WhatIfTest.Common::inter_ray_circle': {
    caption: 'O ≠ A & O ≠ B ⊢ ∃ P on ray O→A with dist O P = dist O B.',
    points: {
      O: { x: 0, y: 0, labelOffset: [-13, 10], role: 'given' },
      B: { x: 0.5, y: 1.35, labelOffset: [0, -14], role: 'given' },
      P: { x: 1.36, y: 0.46, labelOffset: [10, -13], role: 'conclusion' },
      A: { x: 2.45, y: 0.83, labelOffset: [12, 8], role: 'given' },
    },
    circles: [{ center: 'O', through: 'B', role: 'given', dashed: true }],
    rays: [{ from: 'O', through: 'A', role: 'given' }],
    segments: [
      { from: 'O', to: 'B', role: 'given', ticks: 1 },
      { from: 'O', to: 'P', role: 'conclusion', ticks: 1 },
    ],
  },

  'WhatIfTest.Common::sbtw_of_sameRay_lt_dist': {
    caption: 'SameRayFrom O A P & dist O P < dist O A ⊢ Sbtw O P A.',
    points: {
      O: { x: 0.2, y: 0.2, labelOffset: [0, 15], role: 'given' },
      P: { x: 2.0, y: 0.8, labelOffset: [0, -14], role: 'conclusion' },
      A: { x: 3.8, y: 1.4, labelOffset: [0, 15], role: 'given' },
    },
    rays: [{ from: 'O', through: 'A', role: 'given' }],
    betweenBrackets: [{ from: 'O', mid: 'P', to: 'A', role: 'conclusion', offset: -26, label: 'O–P–A' }],
  },

  'WhatIfTest.Common::sameSide_of_diffSide_diffSide': {
    caption: 'DiffSide P Q AB & DiffSide P R AB ⊢ SameSide Q R AB.',
    points: {
      A: { x: 0.2, y: 1.1, labelOffset: [-10, -12] },
      B: { x: 4.2, y: 1.1, labelOffset: [10, -12] },
      P: { x: 2.1, y: 2.2, labelOffset: [0, -13], role: 'given' },
      Q: { x: 1.1, y: 0.0, labelOffset: [-12, 10], role: 'conclusion' },
      R: { x: 3.3, y: 0.1, labelOffset: [12, 10], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'A', p2: 'B', side: 'right', role: 'conclusion' }],
    lines: [{ p1: 'A', p2: 'B', role: 'base' }],
    segments: [
      { from: 'P', to: 'Q', role: 'given' },
      { from: 'P', to: 'R', role: 'given' },
      { from: 'Q', to: 'R', role: 'conclusion', dashed: true },
    ],
  },

  'WhatIfTest.Common::diffSide_mirror': {
    caption: 'NonCollinear O A P ⊢ DiffSide P (mirror O P) O A.',
    points: {
      O: { x: 0, y: 0, labelOffset: [12, 13], role: 'given' },
      A: { x: 2.1, y: 0, labelOffset: [0, 15], role: 'given' },
      P: { x: 1.0, y: 1.4, labelOffset: [10, -10], role: 'conclusion' },
      Pm: { x: -1.0, y: -1.4, label: 'mirror O P', labelOffset: [-14, 14], role: 'conclusion' },
    },
    halfPlanes: [
      { p1: 'O', p2: 'A', side: 'left', role: 'given' },
      { p1: 'O', p2: 'A', side: 'right', role: 'conclusion' },
    ],
    lines: [{ p1: 'O', p2: 'A', role: 'given' }],
    segments: [{ from: 'P', to: 'Pm', role: 'conclusion', dashed: true }],
  },

  'WhatIfTest.Common::plane_sep': {
    caption: 'Plane trichotomy: any Q is either SameSide P Q AB, on line AB, or DiffSide P Q AB.',
    points: {
      A: { x: 0.2, y: 1.1, labelOffset: [-10, -12] },
      B: { x: 4.2, y: 1.1, labelOffset: [10, -12] },
      P: { x: 1.2, y: 2.2, labelOffset: [-12, -8], role: 'given' },
      Q1: { x: 3.1, y: 2.1, label: 'Q (same)', labelOffset: [0, -14], role: 'conclusion' },
      Q2: { x: 2.3, y: 1.1, label: 'Q (on)', labelOffset: [0, -14], role: 'conclusion' },
      Q3: { x: 3.0, y: 0.0, label: 'Q (diff)', labelOffset: [0, 14], role: 'conclusion' },
    },
    halfPlanes: [
      { p1: 'A', p2: 'B', side: 'left', role: 'given' },
      { p1: 'A', p2: 'B', side: 'right', role: 'conclusion' },
    ],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
  },

  'WhatIfTest.Common::exists_inter_seg_line_of_diffSide': {
    caption: 'DiffSide P Q AB ⊢ ∃ M on line AB with Sbtw P M Q.',
    points: {
      A: { x: 0.0, y: 1.1, labelOffset: [-10, -12] },
      B: { x: 4.2, y: 1.1, labelOffset: [10, -12] },
      P: { x: 1.3, y: 2.3, labelOffset: [-12, -8], role: 'given' },
      Q: { x: 2.9, y: -0.1, labelOffset: [12, 10], role: 'given' },
      M: { x: 2.1, y: 1.1, labelOffset: [14, -10], role: 'conclusion' },
    },
    halfPlanes: [
      { p1: 'A', p2: 'B', side: 'left', role: 'given' },
      { p1: 'A', p2: 'B', side: 'right', role: 'given' },
    ],
    lines: [{ p1: 'A', p2: 'B', role: 'given' }],
    segments: [{ from: 'P', to: 'Q', role: 'conclusion', dashed: true }],
  },

  'WhatIfTest.Common::nonCollinear_perm': {
    caption: 'NonCollinear A B C is invariant under all 6 permutations of {A, B, C}.',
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
    labels: [{ x: 1.9, y: 0.85, text: 'all 6 perms', role: 'conclusion' }],
  },

  'WhatIfTest.Common::nonCollinear_of_sameSide': {
    caption: 'SameSide P Q O A ⊢ NonCollinear O A P ∧ NonCollinear O A Q.',
    points: {
      O: { x: 0.3, y: 0.2, labelOffset: [-10, 14] },
      A: { x: 3.8, y: 0.2, labelOffset: [10, 14] },
      P: { x: 1.2, y: 1.9, labelOffset: [-10, -12], role: 'conclusion' },
      Q: { x: 3.0, y: 1.8, labelOffset: [10, -12], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'O', p2: 'A', side: 'left', role: 'given' }],
    polygons: [
      { vertices: ['O', 'A', 'P'], role: 'conclusion', opacity: 0.7 },
      { vertices: ['O', 'A', 'Q'], role: 'conclusion', opacity: 0.7 },
    ],
    lines: [{ p1: 'O', p2: 'A', role: 'given' }],
  },
};

const indexPath = path.join(root, 'src', 'data', 'theorems.json');
const indexData = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
const publicIds = indexData.theorems
  .filter((t) => t.fileId === 'WhatIfTest.Common' && !t.isPrivate)
  .map((t) => t.id);

const missing = publicIds.filter((id) => !commonDiagrams[id]);
const extra = Object.keys(commonDiagrams).filter((id) => !publicIds.includes(id));

if (missing.length > 0 || extra.length > 0) {
  console.error('Common coverage mismatch!', { missing, extra });
  process.exit(1);
}

const outPath = path.join(root, 'src', 'data', 'diagrams', 'common.json');
fs.writeFileSync(outPath, JSON.stringify(commonDiagrams, null, 2) + '\n', 'utf8');
console.log(
  `Wrote ${Object.keys(commonDiagrams).length} SVG specs (100% of ${publicIds.length} public declarations) -> src/data/diagrams/common.json`
);
