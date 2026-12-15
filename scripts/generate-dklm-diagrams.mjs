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

function makeSubsegSide(caption, kind, givenSeg, concSeg) {
  // U — V — W along horizontal y = 0.2 (or y = 1.1 for DiffSide)
  const isDiff = kind === 'diff';
  const yLine = isDiff ? 1.1 : 0.2;
  const pts = {
    U: { x: 0.2, y: yLine, labelOffset: [0, 15], role: concSeg.includes('U') ? 'conclusion' : 'given' },
    V: { x: 2.1, y: yLine, labelOffset: [0, 15], role: concSeg.includes('V') ? 'conclusion' : 'given' },
    W: { x: 4.0, y: yLine, labelOffset: [0, 15], role: concSeg.includes('W') ? 'conclusion' : 'given' },
    P: isDiff
      ? { x: 1.4, y: 2.25, labelOffset: [-12, -8], role: 'given' }
      : { x: 1.2, y: 1.85, labelOffset: [-12, -10], role: 'given' },
    Q: isDiff
      ? { x: 2.8, y: -0.05, labelOffset: [12, 10], role: 'given' }
      : { x: 3.1, y: 1.75, labelOffset: [12, -10], role: 'given' },
  };
  return {
    caption,
    points: pts,
    halfPlanes: isDiff
      ? [
          { p1: 'U', p2: 'W', side: 'left', role: 'given' },
          { p1: 'U', p2: 'W', side: 'right', role: 'conclusion' },
        ]
      : [{ p1: 'U', p2: 'W', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'U', p2: 'W', role: 'given', dashed: true }],
    segments: [
      { from: givenSeg[0], to: givenSeg[1], role: 'given' },
      { from: concSeg[0], to: concSeg[1], role: 'conclusion', label: `${concSeg[0]}${concSeg[1]}` },
    ],
  };
}

function makeNcSbtw(caption, triVerts) {
  return {
    caption,
    points: {
      U: { x: 0.2, y: 0.1, labelOffset: [-12, 11], role: triVerts.includes('U') ? 'conclusion' : 'given' },
      V: { x: 2.1, y: 0.1, labelOffset: [0, 15], role: triVerts.includes('V') ? 'conclusion' : 'given' },
      W: { x: 4.0, y: 0.1, labelOffset: [12, 11], role: triVerts.includes('W') ? 'conclusion' : 'given' },
      P: { x: 1.9, y: 2.4, labelOffset: [0, -14], role: 'conclusion' },
    },
    polygons: [{ vertices: triVerts, role: 'conclusion', opacity: 0.85 }],
    lines: [{ p1: 'U', p2: 'W', role: 'given' }],
    segments: [
      { from: 'P', to: triVerts[1], role: 'conclusion' },
      { from: 'P', to: triVerts[2], role: 'conclusion' },
    ],
  };
}

function makeSet3Perm(caption, permLabel) {
  return {
    caption,
    points: {
      a: { x: 0.4, y: 0.2, labelOffset: [-12, 10], role: 'conclusion' },
      b: { x: 3.6, y: 0.2, labelOffset: [12, 10], role: 'conclusion' },
      c: { x: 2.0, y: 2.2, labelOffset: [0, -14], role: 'conclusion' },
    },
    polygons: [{ vertices: ['a', 'b', 'c'], role: 'given', opacity: 0.65 }],
    segments: [
      { from: 'a', to: 'b', role: 'conclusion', dashed: true },
      { from: 'b', to: 'c', role: 'conclusion', dashed: true },
      { from: 'c', to: 'a', role: 'conclusion', dashed: true },
    ],
    labels: [{ x: 2.0, y: 0.9, text: permLabel, role: 'conclusion' }],
  };
}

// =========================================================================
// 1. DKLMBridge diagrams (35 public declarations)
// =========================================================================
const dklmBridgeDiagrams = {
  'WhatIfTest.DKLMBridge::mirror_invol': {
    caption: 'mirror O (mirror O X) = X (180° reflection is an involution).',
    points: {
      O: { x: 0, y: 0, labelOffset: [0, 15], role: 'given' },
      X: { ...polarPt(25, 1.8, 'X', 'conclusion') },
      MX: { ...polarPt(205, 1.8, 'mirror O X', 'given'), labelOffset: [-14, 14] },
    },
    segments: [
      { from: 'O', to: 'X', role: 'conclusion', ticks: 1 },
      { from: 'O', to: 'MX', role: 'given', ticks: 1 },
    ],
    circles: [{ center: 'O', through: 'X', role: 'aux', dashed: true }],
  },

  'WhatIfTest.DKLMBridge::mirror_sbtw_of_ne': {
    caption: 'X ≠ O ⊢ Sbtw X O (mirror O X).',
    points: {
      X: { x: 0.0, y: 0, labelOffset: [0, 16], role: 'given' },
      O: { x: 2.0, y: 0, labelOffset: [0, 16], role: 'given' },
      MX: { x: 4.0, y: 0, label: 'mirror O X', labelOffset: [0, 16], role: 'conclusion' },
    },
    segments: [
      { from: 'X', to: 'O', role: 'given', ticks: 1 },
      { from: 'O', to: 'MX', role: 'conclusion', ticks: 1 },
    ],
    betweenBrackets: [{ from: 'X', mid: 'O', to: 'MX', role: 'conclusion', offset: -26, label: 'X–O–mirror(X)' }],
  },

  'WhatIfTest.DKLMBridge::exists_rayPoint': {
    caption: 'P ≠ O ⊢ ∃ θ, r > 0 with P = rayPoint O θ r.',
    points: {
      O: { x: 0, y: 0, labelOffset: [-14, 12], role: 'given' },
      X: { x: 2.2, y: 0, hidden: true },
      P: { ...polarPt(40, 2.0, 'P', 'given') },
    },
    rays: [{ from: 'O', through: 'X', role: 'aux', dashed: true }],
    segments: [{ from: 'O', to: 'P', role: 'conclusion', arrow: true, label: 'r > 0' }],
    angles: [{ a: 'X', vertex: 'O', c: 'P', role: 'conclusion', radius: 26, label: 'θ' }],
  },

  'WhatIfTest.DKLMBridge::OrderedRaysCCW.mem_ne_origin': {
    caption: 'OrderedRaysCCW O ps & P ∈ ps ⊢ P ≠ O.',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 13], role: 'given' },
      P: polarPt(35, 1.75, 'P', 'conclusion'),
      Q: polarPt(130, 1.6, '·', 'aux'),
      R: polarPt(245, 1.6, '·', 'aux'),
    },
    segments: [
      { from: 'O', to: 'P', role: 'conclusion', arrow: true, label: 'P ≠ O' },
      { from: 'O', to: 'Q', role: 'aux', dashed: true },
      { from: 'O', to: 'R', role: 'aux', dashed: true },
    ],
  },

  'WhatIfTest.DKLMBridge::OrderedRays.mem_ne_origin': {
    caption: 'OrderedRays O ps & P ∈ ps ⊢ P ≠ O.',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 13], role: 'given' },
      P: polarPt(42, 1.75, 'P', 'conclusion'),
      Q: polarPt(145, 1.6, '·', 'aux'),
      R: polarPt(265, 1.6, '·', 'aux'),
    },
    segments: [
      { from: 'O', to: 'P', role: 'conclusion', arrow: true, label: 'P ≠ O' },
      { from: 'O', to: 'Q', role: 'aux', dashed: true },
      { from: 'O', to: 'R', role: 'aux', dashed: true },
    ],
  },

  'WhatIfTest.DKLMBridge::OrderedRaysCCW.not_reverse_triple': {
    caption: 'Orientation uniqueness: [A, B, C] and [C, B, A] cannot both be CCW around O.',
    points: {
      O: { x: 0, y: 0, labelOffset: [0, 15], role: 'given' },
      A: polarPt(15, 1.7, 'A', 'given'),
      B: polarPt(130, 1.7, 'B', 'given'),
      C: polarPt(255, 1.7, 'C', 'given'),
    },
    segments: [
      { from: 'O', to: 'A', role: 'given', arrow: true },
      { from: 'O', to: 'B', role: 'given', arrow: true },
      { from: 'O', to: 'C', role: 'given', arrow: true },
    ],
    circles: [{ center: 'O', radius: 0.85, role: 'conclusion', dashed: true }],
    labels: [{ x: 1.45, y: -1.3, text: '↺ ∧ ↻ → ⊥', role: 'conclusion' }],
  },

  // === 7–16. SAMERAYFROM DEFINITION & BASIC PROPERTIES ===
  'WhatIfTest.DKLMBridge::SameRayFrom': {
    caption: 'SameRayFrom O P Q ↔ P ≠ O ∧ ∃ k > 0, Q − O = k · (P − O).',
    points: {
      O: { x: 0.2, y: 0.2, labelOffset: [-12, 12], role: 'given' },
      P: { x: 1.9, y: 0.9, labelOffset: [0, -14], role: 'conclusion' },
      Q: { x: 3.6, y: 1.6, labelOffset: [0, -14], role: 'conclusion' },
    },
    rays: [{ from: 'O', through: 'Q', role: 'conclusion' }],
  },

  'WhatIfTest.DKLMBridge::SameRayFrom.ne_left': {
    caption: 'SameRayFrom O P Q ⊢ P ≠ O.',
    points: {
      O: { x: 0.2, y: 0.2, labelOffset: [-12, 12], role: 'conclusion' },
      P: { x: 2.0, y: 0.95, labelOffset: [0, -14], role: 'conclusion' },
      Q: { x: 3.7, y: 1.65, labelOffset: [0, -14], role: 'given' },
    },
    rays: [{ from: 'O', through: 'Q', role: 'given' }],
    segments: [{ from: 'O', to: 'P', role: 'conclusion', label: 'P ≠ O' }],
  },

  'WhatIfTest.DKLMBridge::SameRayFrom.ne_right': {
    caption: 'SameRayFrom O P Q ⊢ Q ≠ O.',
    points: {
      O: { x: 0.2, y: 0.2, labelOffset: [-12, 12], role: 'conclusion' },
      P: { x: 2.0, y: 0.95, labelOffset: [0, -14], role: 'given' },
      Q: { x: 3.7, y: 1.65, labelOffset: [0, -14], role: 'conclusion' },
    },
    rays: [{ from: 'O', through: 'Q', role: 'given' }],
    segments: [{ from: 'O', to: 'Q', role: 'conclusion', label: 'Q ≠ O' }],
  },

  'WhatIfTest.DKLMBridge::SameRayFrom.refl': {
    caption: 'P ≠ O ⊢ SameRayFrom O P P.',
    points: {
      O: { x: 0.3, y: 0.3, labelOffset: [-12, 12], role: 'given' },
      P: { x: 3.2, y: 1.4, labelOffset: [0, -14], role: 'conclusion' },
    },
    rays: [{ from: 'O', through: 'P', role: 'conclusion' }],
  },

  'WhatIfTest.DKLMBridge::SameRayFrom.symm': {
    caption: 'SameRayFrom O P Q ⊢ SameRayFrom O Q P.',
    points: {
      O: { x: 0.2, y: 0.2, labelOffset: [-12, 12], role: 'given' },
      P: { x: 1.9, y: 0.9, labelOffset: [0, -14], role: 'conclusion' },
      Q: { x: 3.6, y: 1.6, labelOffset: [0, -14], role: 'conclusion' },
    },
    rays: [{ from: 'O', through: 'Q', role: 'conclusion' }],
    labels: [{ x: 2.7, y: 0.7, text: 'P ↔ Q', role: 'conclusion' }],
  },

  'WhatIfTest.DKLMBridge::SameRayFrom.trans': {
    caption: 'SameRayFrom O P Q & SameRayFrom O Q R ⊢ SameRayFrom O P R.',
    points: {
      O: { x: 0.1, y: 0.2, labelOffset: [-12, 12], role: 'given' },
      P: { x: 1.4, y: 0.7, labelOffset: [0, -14], role: 'conclusion' },
      Q: { x: 2.6, y: 1.15, labelOffset: [0, -14], role: 'given' },
      R: { x: 3.9, y: 1.65, labelOffset: [0, -14], role: 'conclusion' },
    },
    rays: [{ from: 'O', through: 'R', role: 'conclusion' }],
  },

  'WhatIfTest.DKLMBridge::SameRayFrom.of_sbtw_right': {
    caption: 'Sbtw O P Q (blue) ⊢ SameRayFrom O P Q (emerald).',
    points: {
      O: { x: 0.2, y: 0, labelOffset: [0, 16], role: 'given' },
      P: { x: 2.0, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      Q: { x: 3.9, y: 0, labelOffset: [0, 16], role: 'conclusion' },
    },
    rays: [{ from: 'O', through: 'Q', role: 'conclusion' }],
    betweenBrackets: [{ from: 'O', mid: 'P', to: 'Q', role: 'given', offset: -26, label: 'O–P–Q' }],
  },

  'WhatIfTest.DKLMBridge::SameRayFrom.of_sbtw_left': {
    caption: 'Sbtw O Q P (blue) ⊢ SameRayFrom O P Q (emerald).',
    points: {
      O: { x: 0.2, y: 0, labelOffset: [0, 16], role: 'given' },
      Q: { x: 2.0, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      P: { x: 3.9, y: 0, labelOffset: [0, 16], role: 'conclusion' },
    },
    rays: [{ from: 'O', through: 'P', role: 'conclusion' }],
    betweenBrackets: [{ from: 'O', mid: 'Q', to: 'P', role: 'given', offset: -26, label: 'O–Q–P' }],
  },

  'WhatIfTest.DKLMBridge::SameRayFrom.of_orderedOnLine_sublist': {
    caption: 'OrderedOnLine ps & [O, P, Q].Sublist ps ⊢ SameRayFrom O P Q.',
    points: {
      P0: { x: 0.0, y: 0, label: '·', labelOffset: [0, 14], role: 'aux' },
      O: { x: 0.9, y: 0, labelOffset: [0, 16], role: 'given' },
      P: { x: 2.3, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      Q: { x: 3.7, y: 0, labelOffset: [0, 16], role: 'conclusion' },
    },
    lines: [{ p1: 'P0', p2: 'Q', role: 'given' }],
    rays: [{ from: 'O', through: 'Q', role: 'conclusion' }],
  },

  'WhatIfTest.DKLMBridge::SameRayFrom.of_orderedOnLine_sublist_rev': {
    caption: 'OrderedOnLine ps & [Q, P, O].Sublist ps ⊢ SameRayFrom O P Q.',
    points: {
      Q: { x: 0.3, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      P: { x: 1.8, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      O: { x: 3.3, y: 0, labelOffset: [0, 16], role: 'given' },
      P3: { x: 4.3, y: 0, label: '·', labelOffset: [0, 14], role: 'aux' },
    },
    lines: [{ p1: 'Q', p2: 'P3', role: 'given' }],
    rays: [{ from: 'O', through: 'Q', role: 'conclusion' }],
  },

  // === 17–24. SAMERAYFROM ANGLE / SIDE / RAY-LIST REPLACEMENT ===
  'WhatIfTest.DKLMBridge::SameRayFrom.angle_eq': {
    caption: 'SameRayFrom O A A′ & SameRayFrom O B B′ ⊢ ∠AOB = ∠A′OB′.',
    points: {
      O: { x: 0.2, y: 0.2, labelOffset: [-13, 11], role: 'given' },
      A: { x: 2.0, y: 0.2, labelOffset: [0, 15], role: 'given' },
      Ap: { x: 3.8, y: 0.2, label: 'A′', labelOffset: [0, 15], role: 'conclusion' },
      B: { x: 1.5, y: 1.45, labelOffset: [-13, -8], role: 'given' },
      Bp: { x: 2.8, y: 2.6, label: 'B′', labelOffset: [12, -10], role: 'conclusion' },
    },
    rays: [
      { from: 'O', through: 'Ap', role: 'given' },
      { from: 'O', through: 'Bp', role: 'given' },
    ],
    angles: [
      { a: 'A', vertex: 'O', c: 'B', role: 'given', radius: 22, label: 'θ' },
      { a: 'Ap', vertex: 'O', c: 'Bp', role: 'conclusion', radius: 33, label: 'θ' },
    ],
  },

  'WhatIfTest.DKLMBridge::SameRayFrom.sameSide_pts': {
    caption: 'SameRayFrom O P Q & NonCollinear O A P ⊢ SameSide P Q O A.',
    points: {
      O: { x: 0.3, y: 0.2, labelOffset: [0, 15], role: 'given' },
      A: { x: 3.9, y: 0.2, labelOffset: [0, 15], role: 'given' },
      P: { x: 1.9, y: 1.25, labelOffset: [-12, -10], role: 'conclusion' },
      Q: { x: 3.1, y: 2.05, labelOffset: [12, -10], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'O', p2: 'A', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'O', p2: 'A', role: 'given' }],
    rays: [{ from: 'O', through: 'Q', role: 'conclusion' }],
  },

  'WhatIfTest.DKLMBridge::SameRayFrom.sameSide_line': {
    caption: 'SameRayFrom O A A′ & SameSide P Q O A ⊢ SameSide P Q O A′.',
    points: {
      O: { x: 0.2, y: 0.2, labelOffset: [0, 15], role: 'given' },
      A: { x: 2.1, y: 0.2, labelOffset: [0, 15], role: 'given' },
      Ap: { x: 4.0, y: 0.2, label: 'A′', labelOffset: [0, 15], role: 'conclusion' },
      P: { x: 1.2, y: 1.8, labelOffset: [-12, -10], role: 'given' },
      Q: { x: 3.0, y: 1.7, labelOffset: [12, -10], role: 'given' },
    },
    halfPlanes: [{ p1: 'O', p2: 'Ap', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'O', p2: 'Ap', role: 'conclusion' }],
  },

  'WhatIfTest.DKLMBridge::SameRayFrom.diffSide_line': {
    caption: 'SameRayFrom O A A′ & DiffSide P Q O A ⊢ DiffSide P Q O A′.',
    points: {
      O: { x: 0.2, y: 1.1, labelOffset: [0, -13], role: 'given' },
      A: { x: 2.1, y: 1.1, labelOffset: [0, -13], role: 'given' },
      Ap: { x: 4.0, y: 1.1, label: 'A′', labelOffset: [0, -13], role: 'conclusion' },
      P: { x: 1.4, y: 2.2, labelOffset: [-12, -8], role: 'given' },
      Q: { x: 2.8, y: 0.0, labelOffset: [12, 10], role: 'given' },
    },
    halfPlanes: [
      { p1: 'O', p2: 'Ap', side: 'left', role: 'given' },
      { p1: 'O', p2: 'Ap', side: 'right', role: 'conclusion' },
    ],
    lines: [{ p1: 'O', p2: 'Ap', role: 'conclusion' }],
  },

  'WhatIfTest.DKLMBridge::OrderedRaysCCW.replace_forall₂': {
    caption: 'Replace every point pᵢ in OrderedRaysCCW O ps by qᵢ on the same ray from O.',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 13], role: 'given' },
      p1: polarPt(20, 1.05, 'p₁', 'given'),
      q1: polarPt(20, 1.85, 'q₁', 'conclusion'),
      p2: polarPt(125, 1.05, 'p₂', 'given'),
      q2: polarPt(125, 1.85, 'q₂', 'conclusion'),
      p3: polarPt(250, 1.05, 'p₃', 'given'),
      q3: polarPt(250, 1.85, 'q₃', 'conclusion'),
    },
    segments: [
      { from: 'O', to: 'q1', role: 'conclusion', arrow: true },
      { from: 'O', to: 'q2', role: 'conclusion', arrow: true },
      { from: 'O', to: 'q3', role: 'conclusion', arrow: true },
    ],
  },

  'WhatIfTest.DKLMBridge::OrderedRays.replace_forall₂': {
    caption: 'Replace every point pᵢ in OrderedRays O ps by qᵢ on the same ray from O.',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 13], role: 'given' },
      p1: polarPt(15, 1.05, 'p₁', 'given'),
      q1: polarPt(15, 1.85, 'q₁', 'conclusion'),
      p2: polarPt(130, 1.05, 'p₂', 'given'),
      q2: polarPt(130, 1.85, 'q₂', 'conclusion'),
      p3: polarPt(255, 1.05, 'p₃', 'given'),
      q3: polarPt(255, 1.85, 'q₃', 'conclusion'),
    },
    segments: [
      { from: 'O', to: 'q1', role: 'conclusion', arrow: true },
      { from: 'O', to: 'q2', role: 'conclusion', arrow: true },
      { from: 'O', to: 'q3', role: 'conclusion', arrow: true },
    ],
  },

  'WhatIfTest.DKLMBridge::OrderedRays.replace_at': {
    caption: 'Replace a single point P in OrderedRays O (xs ++ P :: ys) by Q on the same ray.',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 13], role: 'given' },
      X: polarPt(20, 1.65, 'x', 'given'),
      P: polarPt(110, 1.0, 'P', 'given'),
      Q: polarPt(110, 1.85, 'Q', 'conclusion'),
      Y: polarPt(240, 1.65, 'y', 'given'),
    },
    segments: [
      { from: 'O', to: 'X', role: 'given', arrow: true },
      { from: 'O', to: 'Q', role: 'conclusion', arrow: true },
      { from: 'O', to: 'Y', role: 'given', arrow: true },
    ],
  },

  'WhatIfTest.DKLMBridge::OrderedRays.replace_head': {
    caption: 'Replace head point P in OrderedRays O (P :: ys) by Q on the same ray.',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 13], role: 'given' },
      P: polarPt(25, 1.0, 'P', 'given'),
      Q: polarPt(25, 1.85, 'Q', 'conclusion'),
      Y1: polarPt(135, 1.65, 'y₁', 'given'),
      Y2: polarPt(250, 1.65, 'y₂', 'given'),
    },
    segments: [
      { from: 'O', to: 'Q', role: 'conclusion', arrow: true },
      { from: 'O', to: 'Y1', role: 'given', arrow: true },
      { from: 'O', to: 'Y2', role: 'given', arrow: true },
    ],
  },

  // === 25–31. LINE-TO-RAY PROJECTION & HALF-PLANE CONVERSIONS ===
  'WhatIfTest.DKLMBridge::OrderedOnLine.nonCollinear_of_sublist': {
    caption: 'NonCollinear O A B transfers to NonCollinear O C D for any two points C, D on the same OrderedOnLine chain.',
    points: {
      A: { x: 0.2, y: 0.2, labelOffset: [0, 15], role: 'given' },
      C: { x: 1.4, y: 0.2, labelOffset: [0, 15], role: 'conclusion' },
      B: { x: 2.7, y: 0.2, labelOffset: [0, 15], role: 'given' },
      D: { x: 4.0, y: 0.2, labelOffset: [0, 15], role: 'conclusion' },
      O: { x: 2.0, y: 2.2, labelOffset: [0, -14], role: 'conclusion' },
    },
    polygons: [{ vertices: ['O', 'C', 'D'], role: 'conclusion', opacity: 0.85 }],
    lines: [{ p1: 'A', p2: 'D', role: 'given' }],
  },

  'WhatIfTest.DKLMBridge::OrderedOnLine.project_to_rays': {
    caption: 'Line-to-Ray Projection: collinear chain [P, Q, R, S] projects radially from off-line O to OrderedRays O [P, Q, R, S, mirror O P].',
    points: {
      O: { x: 2.0, y: 2.0, labelOffset: [0, -14], role: 'given' },
      P: { x: 0.3, y: 0.3, labelOffset: [0, 15], role: 'given' },
      Q: { x: 1.4, y: 0.3, labelOffset: [0, 15], role: 'given' },
      R: { x: 2.6, y: 0.3, labelOffset: [0, 15], role: 'given' },
      S: { x: 3.7, y: 0.3, labelOffset: [0, 15], role: 'given' },
      Pm: { x: 3.1, y: 3.1, label: 'mirror O P', labelOffset: [12, -10], role: 'conclusion' },
    },
    lines: [{ p1: 'P', p2: 'S', role: 'given' }],
    segments: [
      { from: 'O', to: 'P', role: 'conclusion', arrow: true },
      { from: 'O', to: 'Q', role: 'conclusion', arrow: true },
      { from: 'O', to: 'R', role: 'conclusion', arrow: true },
      { from: 'O', to: 'S', role: 'conclusion', arrow: true },
      { from: 'O', to: 'Pm', role: 'conclusion', arrow: true, dashed: true },
    ],
  },

  'WhatIfTest.DKLMBridge::OrderedRays.of_sbtw_off_line': {
    caption: 'Sbtw A B C & NonCollinear O A C ⊢ OrderedRays O [A, B, C, mirror O A].',
    points: {
      O: { x: 1.9, y: 2.0, labelOffset: [0, -14], role: 'given' },
      A: { x: 0.3, y: 0.2, labelOffset: [0, 15], role: 'given' },
      B: { x: 1.9, y: 0.2, labelOffset: [0, 15], role: 'given' },
      C: { x: 3.6, y: 0.2, labelOffset: [0, 15], role: 'given' },
      Am: { x: 2.9, y: 3.12, label: 'mirror O A', labelOffset: [12, -10], role: 'conclusion' },
    },
    segments: [
      { from: 'A', to: 'C', role: 'given' },
      { from: 'O', to: 'A', role: 'conclusion', arrow: true },
      { from: 'O', to: 'B', role: 'conclusion', arrow: true },
      { from: 'O', to: 'C', role: 'conclusion', arrow: true },
      { from: 'O', to: 'Am', role: 'conclusion', arrow: true, dashed: true },
    ],
  },

  'WhatIfTest.DKLMBridge::OrderedRays.of_interior': {
    caption: 'P inside ∠AOB (SameSide P B OA & P A OB) ⊢ OrderedRays O [A, P, B, mirror O A].',
    points: {
      O: { x: 0, y: 0, labelOffset: [0, 16], role: 'given' },
      A: polarPt(0, 1.9, 'A', 'given'),
      P: polarPt(52, 1.7, 'P', 'conclusion'),
      B: polarPt(118, 1.75, 'B', 'given'),
      Am: polarPt(180, 1.9, 'mirror A', 'conclusion'),
    },
    lines: [{ p1: 'Am', p2: 'A', role: 'aux', dashed: true }],
    segments: [
      { from: 'O', to: 'A', role: 'given', arrow: true },
      { from: 'O', to: 'P', role: 'conclusion', arrow: true },
      { from: 'O', to: 'B', role: 'given', arrow: true },
      { from: 'O', to: 'Am', role: 'conclusion', arrow: true, dashed: true },
    ],
  },

  'WhatIfTest.DKLMBridge::OrderedRays.of_sameSide_diffSide': {
    caption: 'SameSide C D OA & DiffSide A D OC ⊢ OrderedRays O [A, C, D, mirror O A].',
    points: {
      O: { x: 0, y: 0, labelOffset: [0, 16], role: 'given' },
      A: polarPt(0, 1.9, 'A', 'given'),
      C: polarPt(56, 1.75, 'C', 'given'),
      D: polarPt(128, 1.75, 'D', 'given'),
      Am: polarPt(180, 1.9, 'mirror A', 'conclusion'),
    },
    halfPlanes: [{ p1: 'Am', p2: 'A', side: 'left', role: 'given' }],
    lines: [{ p1: 'O', p2: 'C', role: 'aux', dashed: true }],
    segments: [
      { from: 'O', to: 'A', role: 'conclusion', arrow: true },
      { from: 'O', to: 'C', role: 'conclusion', arrow: true },
      { from: 'O', to: 'D', role: 'conclusion', arrow: true },
      { from: 'O', to: 'Am', role: 'conclusion', arrow: true, dashed: true },
    ],
  },

  'WhatIfTest.DKLMBridge::OrderedRays.interior_of_halfplane': {
    caption: 'OrderedRays O [A, P, B, mirror O A] ⊢ SameSide P B OA ∧ SameSide P A OB (P inside ∠AOB).',
    points: {
      O: { x: 0, y: 0, labelOffset: [0, 16], role: 'given' },
      A: polarPt(0, 1.9, 'A', 'given'),
      P: polarPt(52, 1.7, 'P', 'conclusion'),
      B: polarPt(118, 1.75, 'B', 'given'),
      Am: polarPt(180, 1.9, 'mirror A', 'aux'),
    },
    polygons: [{ vertices: ['O', 'A', 'P', 'B'], role: 'conclusion', opacity: 0.7 }],
    segments: [
      { from: 'O', to: 'A', role: 'given', arrow: true },
      { from: 'O', to: 'P', role: 'conclusion', arrow: true },
      { from: 'O', to: 'B', role: 'given', arrow: true },
    ],
  },

  'WhatIfTest.DKLMBridge::OrderedRays.trichotomy_of_sameSide': {
    caption: 'SameSide P Q OA ⊢ SameRayFrom O P Q ∨ [A, P, Q, A′] ∨ [A, Q, P, A′].',
    points: {
      O: { x: 0, y: 0, labelOffset: [0, 16], role: 'given' },
      A: polarPt(0, 1.9, 'A', 'given'),
      P: polarPt(50, 1.7, 'P', 'conclusion'),
      Q: polarPt(122, 1.7, 'Q', 'conclusion'),
      Am: polarPt(180, 1.9, 'mirror A', 'aux'),
    },
    halfPlanes: [{ p1: 'Am', p2: 'A', side: 'left', role: 'given' }],
    lines: [{ p1: 'Am', p2: 'A', role: 'given' }],
    segments: [
      { from: 'O', to: 'P', role: 'conclusion', arrow: true },
      { from: 'O', to: 'Q', role: 'conclusion', arrow: true },
    ],
    labels: [{ x: 0, y: 1.55, text: 'same ray ∨ P<Q ∨ Q<P', role: 'conclusion' }],
  },

  // === 32–35. ORIENTATION DAG INSERTION / MERGE ===
  'WhatIfTest.DKLMBridge::OrderedRaysCCW.insert_between': {
    caption: 'CCW DAG merge: insert ray chain ms between consecutive rays A, B.',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 13], role: 'given' },
      A: polarPt(15, 1.7, 'A', 'given'),
      m1: polarPt(55, 1.65, 'm₁', 'conclusion'),
      m2: polarPt(95, 1.65, 'm₂', 'conclusion'),
      B: polarPt(140, 1.7, 'B', 'given'),
      Y: polarPt(255, 1.65, 'y', 'given'),
    },
    segments: [
      { from: 'O', to: 'A', role: 'given', arrow: true },
      { from: 'O', to: 'm1', role: 'conclusion', arrow: true },
      { from: 'O', to: 'm2', role: 'conclusion', arrow: true },
      { from: 'O', to: 'B', role: 'given', arrow: true },
      { from: 'O', to: 'Y', role: 'given', arrow: true },
    ],
  },

  'WhatIfTest.DKLMBridge::OrderedRays.insert_between': {
    caption: 'Unoriented DAG merge: shared anchor [A, B, C] aligns orientation to insert ms between A and B.',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 13], role: 'given' },
      A: polarPt(10, 1.7, 'A', 'given'),
      m1: polarPt(52, 1.65, 'm₁', 'conclusion'),
      m2: polarPt(92, 1.65, 'm₂', 'conclusion'),
      B: polarPt(138, 1.7, 'B', 'given'),
      C: polarPt(255, 1.7, 'C', 'given'),
    },
    segments: [
      { from: 'O', to: 'A', role: 'given', arrow: true },
      { from: 'O', to: 'm1', role: 'conclusion', arrow: true },
      { from: 'O', to: 'm2', role: 'conclusion', arrow: true },
      { from: 'O', to: 'B', role: 'given', arrow: true },
      { from: 'O', to: 'C', role: 'given', arrow: true },
    ],
  },

  'WhatIfTest.DKLMBridge::OrderedRays.insert_between_head': {
    caption: 'Insert ms right after head A (between A and B) using shared anchor [A, B, C].',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 13], role: 'given' },
      A: polarPt(15, 1.75, 'A (head)', 'given'),
      m1: polarPt(62, 1.65, 'ms', 'conclusion'),
      B: polarPt(128, 1.7, 'B', 'given'),
      C: polarPt(250, 1.7, 'C', 'given'),
    },
    segments: [
      { from: 'O', to: 'A', role: 'given', arrow: true },
      { from: 'O', to: 'm1', role: 'conclusion', arrow: true },
      { from: 'O', to: 'B', role: 'given', arrow: true },
      { from: 'O', to: 'C', role: 'given', arrow: true },
    ],
  },

  'WhatIfTest.DKLMBridge::OrderedRays.insert_one': {
    caption: 'Insert single ray X between consecutive A, B using shared anchor [A, B, C].',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 13], role: 'given' },
      A: polarPt(15, 1.7, 'A', 'given'),
      X: polarPt(74, 1.75, 'X', 'conclusion'),
      B: polarPt(135, 1.7, 'B', 'given'),
      C: polarPt(255, 1.7, 'C', 'given'),
    },
    segments: [
      { from: 'O', to: 'A', role: 'given', arrow: true },
      { from: 'O', to: 'X', role: 'conclusion', arrow: true },
      { from: 'O', to: 'B', role: 'given', arrow: true },
      { from: 'O', to: 'C', role: 'given', arrow: true },
    ],
  },
};

// =========================================================================
// 2. DKLMTactic diagrams (30 public declarations)
// =========================================================================
const dklmTacticDiagrams = {
  // === 1–4. SIDE TRANSITIVITY & SBTW->DIFFSIDE ===
  'WhatIfTest.DKLMTactic::dklm_same_trans': {
    caption: 'SameSide P Q AB & SameSide Q R AB ⊢ SameSide P R AB.',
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

  'WhatIfTest.DKLMTactic::dklm_same_of_diff_diff': {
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

  'WhatIfTest.DKLMTactic::dklm_diff_of_diff_same': {
    caption: 'DiffSide P Q AB & SameSide Q R AB ⊢ DiffSide P R AB.',
    points: {
      A: { x: 0.2, y: 1.1, labelOffset: [-10, -12] },
      B: { x: 4.2, y: 1.1, labelOffset: [10, -12] },
      P: { x: 1.2, y: 2.15, labelOffset: [-12, -8], role: 'conclusion' },
      Q: { x: 1.4, y: 0.05, labelOffset: [-12, 10], role: 'given' },
      R: { x: 3.2, y: 0.05, labelOffset: [12, 10], role: 'conclusion' },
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

  'WhatIfTest.DKLMTactic::dklm_diff_of_sbtw': {
    caption: 'Sbtw A O F & NonCollinear O B A ⊢ DiffSide A F O B.',
    points: {
      O: { x: 2.1, y: 1.1, labelOffset: [13, -10], role: 'given' },
      B: { x: 3.8, y: 1.1, labelOffset: [10, -12], role: 'given' },
      A: { x: 1.3, y: 2.3, labelOffset: [-12, -8], role: 'conclusion' },
      F: { x: 2.9, y: -0.1, labelOffset: [12, 10], role: 'conclusion' },
    },
    halfPlanes: [
      { p1: 'O', p2: 'B', side: 'left', role: 'given' },
      { p1: 'O', p2: 'B', side: 'right', role: 'conclusion' },
    ],
    lines: [{ p1: 'O', p2: 'B', role: 'given' }],
    segments: [{ from: 'A', to: 'F', role: 'conclusion', dashed: true }],
  },

  // === 5–9. HALF-ORDER RULES ===
  'WhatIfTest.DKLMTactic::dklm_halfOrder_symm': {
    caption: 'OrderedRays O [A, P, B, mirror A] ⊢ OrderedRays O [B, P, A, mirror B].',
    points: {
      O: { x: 0, y: 0, labelOffset: [0, 16], role: 'given' },
      A: polarPt(0, 1.85, 'A', 'given'),
      P: polarPt(54, 1.7, 'P', 'given'),
      B: polarPt(118, 1.85, 'B', 'conclusion'),
      Am: polarPt(180, 1.85, 'mirror A', 'aux'),
      Bm: polarPt(298, 1.85, 'mirror B', 'conclusion'),
    },
    segments: [
      { from: 'O', to: 'A', role: 'given', arrow: true },
      { from: 'O', to: 'P', role: 'given', arrow: true },
      { from: 'O', to: 'B', role: 'conclusion', arrow: true },
      { from: 'O', to: 'Am', role: 'aux', dashed: true },
      { from: 'O', to: 'Bm', role: 'conclusion', arrow: true, dashed: true },
    ],
  },

  'WhatIfTest.DKLMTactic::dklm_halfOrder_ss1': {
    caption: 'OrderedRays O [A, P, B, mirror A] ⊢ SameSide P B O A.',
    points: {
      O: { x: 0, y: 0, labelOffset: [0, 16], role: 'given' },
      A: polarPt(0, 1.9, 'A', 'given'),
      P: polarPt(52, 1.65, 'P', 'conclusion'),
      B: polarPt(122, 1.65, 'B', 'conclusion'),
      Am: polarPt(180, 1.9, 'mirror A', 'aux'),
    },
    halfPlanes: [{ p1: 'Am', p2: 'A', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'Am', p2: 'A', role: 'given' }],
    segments: [
      { from: 'O', to: 'P', role: 'conclusion', arrow: true },
      { from: 'O', to: 'B', role: 'conclusion', arrow: true },
    ],
  },

  'WhatIfTest.DKLMTactic::dklm_halfOrder_ss2': {
    caption: 'OrderedRays O [A, P, B, mirror A] ⊢ SameSide P A O B.',
    points: {
      O: { x: 0, y: 0, labelOffset: [-13, 12], role: 'given' },
      A: polarPt(0, 1.8, 'A', 'conclusion'),
      P: polarPt(52, 1.65, 'P', 'conclusion'),
      B: polarPt(118, 1.85, 'B', 'given'),
    },
    halfPlanes: [{ p1: 'O', p2: 'B', side: 'right', role: 'conclusion' }],
    lines: [{ p1: 'O', p2: 'B', role: 'given' }],
    segments: [
      { from: 'O', to: 'A', role: 'conclusion', arrow: true },
      { from: 'O', to: 'P', role: 'conclusion', arrow: true },
    ],
  },

  'WhatIfTest.DKLMTactic::dklm_halfOrder_diff': {
    caption: 'OrderedRays O [A, P, B, mirror A] ⊢ DiffSide A B O P (ray OP separates A and B).',
    points: {
      O: { x: 0, y: 0, labelOffset: [-13, 12], role: 'given' },
      A: polarPt(0, 1.8, 'A', 'conclusion'),
      P: polarPt(56, 1.85, 'P', 'given'),
      B: polarPt(122, 1.8, 'B', 'conclusion'),
    },
    halfPlanes: [
      { p1: 'O', p2: 'P', side: 'left', role: 'given' },
      { p1: 'O', p2: 'P', side: 'right', role: 'conclusion' },
    ],
    lines: [{ p1: 'O', p2: 'P', role: 'given' }],
    segments: [
      { from: 'O', to: 'A', role: 'conclusion', arrow: true },
      { from: 'O', to: 'B', role: 'conclusion', arrow: true },
    ],
  },

  'WhatIfTest.DKLMTactic::dklm_halfOrder_stepSbtw': {
    caption: 'OrderedRays O [A, P, B, mirror A] & Sbtw A O E ⊢ OrderedRays O [P, B, E, mirror P].',
    points: {
      O: { x: 0, y: 0, labelOffset: [0, 15], role: 'given' },
      A: polarPt(0, 1.85, 'A', 'given'),
      P: polarPt(50, 1.75, 'P', 'conclusion'),
      B: polarPt(120, 1.75, 'B', 'conclusion'),
      E: polarPt(180, 1.85, 'E', 'conclusion'),
      Pm: polarPt(230, 1.75, 'mirror P', 'conclusion'),
    },
    lines: [{ p1: 'A', p2: 'E', role: 'given', dashed: true }],
    segments: [
      { from: 'O', to: 'P', role: 'conclusion', arrow: true },
      { from: 'O', to: 'B', role: 'conclusion', arrow: true },
      { from: 'O', to: 'E', role: 'conclusion', arrow: true },
      { from: 'O', to: 'Pm', role: 'conclusion', arrow: true, dashed: true },
    ],
  },

  // === 10–11. SAMESIDE -> NONCOLLINEAR ===
  'WhatIfTest.DKLMTactic::dklm_nonCollinear_of_sameSide_1': {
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

  'WhatIfTest.DKLMTactic::dklm_nonCollinear_of_sameSide_2': {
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

  // === 12–20. SUBSEGMENT SAMESIDE / DIFFSIDE / NONCOLLINEAR TRANSFERS ===
  'WhatIfTest.DKLMTactic::dklm_same_sbtw_uv_vw': makeSubsegSide(
    'SameSide P Q U V & Sbtw U V W ⊢ SameSide P Q V W.',
    'same',
    ['U', 'V'],
    ['V', 'W']
  ),
  'WhatIfTest.DKLMTactic::dklm_same_sbtw_uv_uw': makeSubsegSide(
    'SameSide P Q U V & Sbtw U V W ⊢ SameSide P Q U W.',
    'same',
    ['U', 'V'],
    ['U', 'W']
  ),
  'WhatIfTest.DKLMTactic::dklm_same_sbtw_uw_uv': makeSubsegSide(
    'SameSide P Q U W & Sbtw U V W ⊢ SameSide P Q U V.',
    'same',
    ['U', 'W'],
    ['U', 'V']
  ),
  'WhatIfTest.DKLMTactic::dklm_diff_sbtw_uv_vw': makeSubsegSide(
    'DiffSide P Q U V & Sbtw U V W ⊢ DiffSide P Q V W.',
    'diff',
    ['U', 'V'],
    ['V', 'W']
  ),
  'WhatIfTest.DKLMTactic::dklm_diff_sbtw_uv_uw': makeSubsegSide(
    'DiffSide P Q U V & Sbtw U V W ⊢ DiffSide P Q U W.',
    'diff',
    ['U', 'V'],
    ['U', 'W']
  ),
  'WhatIfTest.DKLMTactic::dklm_diff_sbtw_uw_uv': makeSubsegSide(
    'DiffSide P Q U W & Sbtw U V W ⊢ DiffSide P Q U V.',
    'diff',
    ['U', 'W'],
    ['U', 'V']
  ),
  'WhatIfTest.DKLMTactic::dklm_nc_sbtw_uv_uw': makeNcSbtw(
    'NonCollinear P U V & Sbtw U V W ⊢ NonCollinear P U W.',
    ['P', 'U', 'W']
  ),
  'WhatIfTest.DKLMTactic::dklm_nc_sbtw_uv_vw': makeNcSbtw(
    'NonCollinear P U V & Sbtw U V W ⊢ NonCollinear P V W.',
    ['P', 'V', 'W']
  ),
  'WhatIfTest.DKLMTactic::dklm_nc_sbtw_uw_uv': makeNcSbtw(
    'NonCollinear P U W & Sbtw U V W ⊢ NonCollinear P U V.',
    ['P', 'U', 'V']
  ),

  // === 21–23. PASCH P4 & DIFFDIFF CROSS-DIAGONAL CONVEX QUAD ===
  'WhatIfTest.DKLMTactic::dklm_sbtw_of_diff_collinear': {
    caption: 'Pasch P4: DiffSide B X A Y & Collinear {B, X, Y} ⊢ Sbtw B Y X.',
    points: {
      A: { x: 0.4, y: 1.1, labelOffset: [-10, -12], role: 'given' },
      Y: { x: 2.1, y: 1.1, labelOffset: [14, -10], role: 'conclusion' },
      B: { x: 1.3, y: 2.3, labelOffset: [-12, -8], role: 'given' },
      X: { x: 2.9, y: -0.1, labelOffset: [12, 10], role: 'given' },
    },
    halfPlanes: [
      { p1: 'A', p2: 'Y', side: 'left', role: 'given' },
      { p1: 'A', p2: 'Y', side: 'right', role: 'aux' },
    ],
    lines: [
      { p1: 'A', p2: 'Y', role: 'given' },
      { p1: 'B', p2: 'X', role: 'conclusion' },
    ],
  },

  'WhatIfTest.DKLMTactic::dklm_ss_of_cross_diff': {
    caption: 'Cross-diagonal lemma: DiffSide A B CD & DiffSide C D AB ⊢ SameSide A C B D.',
    points: {
      A: { x: 0.2, y: 1.1, labelOffset: [-14, 0], role: 'conclusion' },
      C: { x: 1.8, y: 0.0, labelOffset: [0, 15], role: 'conclusion' },
      B: { x: 3.8, y: 1.2, labelOffset: [14, 0], role: 'given' },
      D: { x: 2.0, y: 2.3, labelOffset: [0, -14], role: 'given' },
    },
    halfPlanes: [{ p1: 'B', p2: 'D', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'B', p2: 'D', role: 'conclusion' }],
    segments: [
      { from: 'A', to: 'B', role: 'given', dashed: true },
      { from: 'C', to: 'D', role: 'given', dashed: true },
      { from: 'A', to: 'C', role: 'base' },
      { from: 'C', to: 'B', role: 'base' },
      { from: 'D', to: 'A', role: 'base' },
    ],
  },

  'WhatIfTest.DKLMTactic::diffdiff': {
    caption: 'diffdiff: Mutually separating diagonals AB & CD ⊢ A, C, B, D form a convex quadrilateral.',
    points: {
      A: { x: 0.2, y: 1.1, labelOffset: [-14, 0], role: 'conclusion' },
      C: { x: 1.8, y: 0.0, labelOffset: [0, 15], role: 'conclusion' },
      B: { x: 3.8, y: 1.2, labelOffset: [14, 0], role: 'conclusion' },
      D: { x: 2.0, y: 2.3, labelOffset: [0, -14], role: 'conclusion' },
    },
    polygons: [{ vertices: ['A', 'C', 'B', 'D'], role: 'conclusion', opacity: 0.85 }],
    segments: [
      { from: 'A', to: 'C', role: 'conclusion' },
      { from: 'C', to: 'B', role: 'conclusion' },
      { from: 'B', to: 'D', role: 'conclusion' },
      { from: 'D', to: 'A', role: 'conclusion' },
      { from: 'A', to: 'B', role: 'given', dashed: true },
      { from: 'C', to: 'D', role: 'given', dashed: true },
    ],
  },

  // === 24–30. COLLINEAR & 3-ELEMENT SET PERMUTATIONS ===
  'WhatIfTest.DKLMTactic::dklm_collinear_perm': {
    caption: 'Collinear {p₁, p₂, p₃} & {p₁, p₂, p₃} = {q₁, q₂, q₃} ⊢ Collinear {q₁, q₂, q₃}.',
    points: {
      'p₁': { x: 0.3, y: 0.3, labelOffset: [0, 15], role: 'conclusion' },
      'p₂': { x: 2.1, y: 1.0, labelOffset: [0, 15], role: 'conclusion' },
      'p₃': { x: 3.9, y: 1.7, labelOffset: [0, 15], role: 'conclusion' },
    },
    lines: [{ p1: 'p₁', p2: 'p₃', role: 'conclusion' }],
    labels: [{ x: 1.4, y: 1.6, text: '{p₁, p₂, p₃} = {q₁, q₂, q₃}', role: 'conclusion' }],
  },

  'WhatIfTest.DKLMTactic::set3_perm_123': makeSet3Perm('Identity permutation: {a, b, c} = {a, b, c}.', '{a, b, c}'),
  'WhatIfTest.DKLMTactic::set3_perm_213': makeSet3Perm('Swap 1↔2: {a, b, c} = {b, a, c}.', '{b, a, c}'),
  'WhatIfTest.DKLMTactic::set3_perm_132': makeSet3Perm('Swap 2↔3: {a, b, c} = {a, c, b}.', '{a, c, b}'),
  'WhatIfTest.DKLMTactic::set3_perm_231': makeSet3Perm('Cyclic shift: {a, b, c} = {b, c, a}.', '{b, c, a}'),
  'WhatIfTest.DKLMTactic::set3_perm_312': makeSet3Perm('Cyclic shift: {a, b, c} = {c, a, b}.', '{c, a, b}'),
  'WhatIfTest.DKLMTactic::set3_perm_321': makeSet3Perm('Reverse: {a, b, c} = {c, b, a}.', '{c, b, a}'),
};

const indexPath = path.join(root, 'src', 'data', 'theorems.json');
const indexData = JSON.parse(fs.readFileSync(indexPath, 'utf8'));

function verifyAndWrite(fileId, map, outFile) {
  const publicIds = indexData.theorems
    .filter((t) => t.fileId === fileId && !t.isPrivate)
    .map((t) => t.id);

  const missing = publicIds.filter((id) => !map[id]);
  const extra = Object.keys(map).filter((id) => !publicIds.includes(id));

  if (missing.length > 0 || extra.length > 0) {
    console.error(`${fileId} coverage mismatch!`, { missing, extra });
    process.exit(1);
  }

  const outPath = path.join(root, 'src', 'data', 'diagrams', outFile);
  fs.writeFileSync(outPath, JSON.stringify(map, null, 2) + '\n', 'utf8');
  console.log(
    `Wrote ${Object.keys(map).length} SVG specs (100% of ${publicIds.length} public declarations) -> src/data/diagrams/${outFile}`
  );
}

verifyAndWrite('WhatIfTest.DKLMBridge', dklmBridgeDiagrams, 'dklmBridge.json');
verifyAndWrite('WhatIfTest.DKLMTactic', dklmTacticDiagrams, 'dklmTactic.json');
