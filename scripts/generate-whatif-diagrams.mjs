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

// =========================================================================
// 1. RayTest diagrams (19 public declarations)
// =========================================================================
const rayTestDiagrams = {
  'WhatIfTest.RayTest::rayPoint': {
    caption: 'rayPoint O θ r = O + r · (cos θ, sin θ).',
    points: {
      O: { x: 0, y: 0, labelOffset: [-14, 12], role: 'given' },
      X: { x: 2.2, y: 0, hidden: true },
      P: { ...polarPt(38, 2.0, 'rayPoint(θ, r)', 'conclusion'), labelOffset: [16, -12] },
    },
    rays: [{ from: 'O', through: 'X', role: 'aux', dashed: true }],
    segments: [{ from: 'O', to: 'P', role: 'conclusion', arrow: true, label: 'r' }],
    angles: [{ a: 'X', vertex: 'O', c: 'P', role: 'given', radius: 26, label: 'θ' }],
  },

  'WhatIfTest.RayTest::mirror': {
    caption: 'mirror O X = 2·O − X (180° reflection of X across O).',
    points: {
      O: { x: 0, y: 0, labelOffset: [0, 16], role: 'given' },
      X: { ...polarPt(28, 1.8, 'X', 'given') },
      MX: { ...polarPt(208, 1.8, 'mirror O X', 'conclusion'), labelOffset: [-14, 14] },
    },
    lines: [{ p1: 'MX', p2: 'X', role: 'aux', dashed: true }],
    segments: [
      { from: 'O', to: 'X', role: 'given', ticks: 1 },
      { from: 'O', to: 'MX', role: 'conclusion', ticks: 1 },
    ],
  },

  'WhatIfTest.RayTest::OrderedRaysCCW': {
    caption: 'OrderedRaysCCW O [P₁, P₂, P₃, P₄]: rays in strictly increasing CCW angle order (< 2π).',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 14], role: 'given' },
      'P₁': polarPt(15, 1.7, 'P₁', 'conclusion'),
      'P₂': polarPt(78, 1.7, 'P₂', 'conclusion'),
      'P₃': polarPt(155, 1.7, 'P₃', 'conclusion'),
      'P₄': polarPt(255, 1.7, 'P₄', 'conclusion'),
    },
    segments: [
      { from: 'O', to: 'P₁', role: 'conclusion', arrow: true },
      { from: 'O', to: 'P₂', role: 'conclusion', arrow: true },
      { from: 'O', to: 'P₃', role: 'conclusion', arrow: true },
      { from: 'O', to: 'P₄', role: 'conclusion', arrow: true },
    ],
    angles: [
      { a: 'P₁', vertex: 'O', c: 'P₂', role: 'given', radius: 20 },
      { a: 'P₂', vertex: 'O', c: 'P₃', role: 'given', radius: 24 },
      { a: 'P₃', vertex: 'O', c: 'P₄', role: 'given', radius: 28 },
    ],
    labels: [{ x: 1.35, y: -1.25, text: 'CCW ↺', role: 'conclusion' }],
  },

  'WhatIfTest.RayTest::OrderedRays': {
    caption: 'OrderedRays O ps: cyclic ray order around O (either CCW or CW).',
    points: {
      O: { x: 0, y: 0, labelOffset: [0, 14], role: 'given' },
      'P₁': polarPt(20, 1.65, 'P₁', 'given'),
      'P₂': polarPt(105, 1.65, 'P₂', 'given'),
      'P₃': polarPt(200, 1.65, 'P₃', 'given'),
      'P₄': polarPt(305, 1.65, 'P₄', 'given'),
    },
    segments: [
      { from: 'O', to: 'P₁', role: 'given', arrow: true },
      { from: 'O', to: 'P₂', role: 'given', arrow: true },
      { from: 'O', to: 'P₃', role: 'given', arrow: true },
      { from: 'O', to: 'P₄', role: 'given', arrow: true },
    ],
    circles: [{ center: 'O', radius: 0.9, role: 'conclusion', dashed: true }],
    labels: [{ x: 0, y: -1.45, text: 'CCW ↺  ∨  CW ↻', role: 'conclusion' }],
  },

  'WhatIfTest.RayTest::OrderedRays.reverse': {
    caption: 'OrderedRays O ps ⊢ OrderedRays O ps.reverse (flips CCW ↔ CW).',
    points: {
      O: { x: 0, y: 0, labelOffset: [0, 14], role: 'given' },
      'P₁': polarPt(15, 1.65, 'P₁', 'conclusion'),
      'P₂': polarPt(100, 1.65, 'P₂', 'conclusion'),
      'P₃': polarPt(205, 1.65, 'P₃', 'conclusion'),
      'P₄': polarPt(300, 1.65, 'P₄', 'conclusion'),
    },
    segments: [
      { from: 'O', to: 'P₁', role: 'given', arrow: true },
      { from: 'O', to: 'P₂', role: 'given', arrow: true },
      { from: 'O', to: 'P₃', role: 'given', arrow: true },
      { from: 'O', to: 'P₄', role: 'given', arrow: true },
    ],
    circles: [{ center: 'O', radius: 0.85, role: 'conclusion', dashed: true }],
    labels: [{ x: 0, y: -1.45, text: 'reverse: ↺ ↔ ↻', role: 'conclusion' }],
  },

  'WhatIfTest.RayTest::OrderedRaysCCW.sublist': {
    caption: 'OrderedRaysCCW O ps & qs.Sublist ps ⊢ OrderedRaysCCW O qs (highlighted rays).',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 13], role: 'given' },
      'P₁': polarPt(15, 1.65, 'P₁', 'conclusion'),
      'P₂': polarPt(70, 1.5, 'P₂', 'aux'),
      'P₃': polarPt(140, 1.65, 'P₃', 'conclusion'),
      'P₄': polarPt(215, 1.5, 'P₄', 'aux'),
      'P₅': polarPt(295, 1.65, 'P₅', 'conclusion'),
    },
    segments: [
      { from: 'O', to: 'P₁', role: 'conclusion', arrow: true },
      { from: 'O', to: 'P₂', role: 'aux', dashed: true },
      { from: 'O', to: 'P₃', role: 'conclusion', arrow: true },
      { from: 'O', to: 'P₄', role: 'aux', dashed: true },
      { from: 'O', to: 'P₅', role: 'conclusion', arrow: true },
    ],
  },

  'WhatIfTest.RayTest::OrderedRays.sublist': {
    caption: 'OrderedRays O ps & qs.Sublist ps ⊢ OrderedRays O qs.',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 13], role: 'given' },
      'P₁': polarPt(25, 1.65, 'P₁', 'conclusion'),
      'P₂': polarPt(95, 1.5, 'P₂', 'aux'),
      'P₃': polarPt(170, 1.65, 'P₃', 'conclusion'),
      'P₄': polarPt(275, 1.65, 'P₄', 'conclusion'),
    },
    segments: [
      { from: 'O', to: 'P₁', role: 'conclusion', arrow: true },
      { from: 'O', to: 'P₂', role: 'aux', dashed: true },
      { from: 'O', to: 'P₃', role: 'conclusion', arrow: true },
      { from: 'O', to: 'P₄', role: 'conclusion', arrow: true },
    ],
  },

  'WhatIfTest.RayTest::OrderedRaysCCW.rotate': {
    caption: 'CCW left rotation: [P, Q, R, S] ↦ [Q, R, S, P] (head ray P wraps by +2π).',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 13], role: 'given' },
      P: polarPt(20, 1.7, 'P (+2π)', 'conclusion'),
      Q: polarPt(105, 1.65, 'Q', 'given'),
      R: polarPt(195, 1.65, 'R', 'given'),
      S: polarPt(285, 1.65, 'S', 'given'),
    },
    segments: [
      { from: 'O', to: 'P', role: 'conclusion', arrow: true },
      { from: 'O', to: 'Q', role: 'given', arrow: true },
      { from: 'O', to: 'R', role: 'given', arrow: true },
      { from: 'O', to: 'S', role: 'given', arrow: true },
    ],
    circles: [{ center: 'O', radius: 0.8, role: 'conclusion', dashed: true }],
  },

  'WhatIfTest.RayTest::OrderedRaysCCW.rotate_right': {
    caption: 'CCW right rotation: [Q, R, S, P] ↦ [P, Q, R, S] (tail ray P wraps by −2π).',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 13], role: 'given' },
      Q: polarPt(30, 1.65, 'Q', 'given'),
      R: polarPt(120, 1.65, 'R', 'given'),
      S: polarPt(210, 1.65, 'S', 'given'),
      P: polarPt(305, 1.7, 'P (−2π)', 'conclusion'),
    },
    segments: [
      { from: 'O', to: 'Q', role: 'given', arrow: true },
      { from: 'O', to: 'R', role: 'given', arrow: true },
      { from: 'O', to: 'S', role: 'given', arrow: true },
      { from: 'O', to: 'P', role: 'conclusion', arrow: true },
    ],
    circles: [{ center: 'O', radius: 0.8, role: 'conclusion', dashed: true }],
  },

  'WhatIfTest.RayTest::OrderedRays.rotate': {
    caption: 'Unoriented cyclic left rotation: OrderedRays O (P :: ps) ⊢ OrderedRays O (ps ++ [P]).',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 13], role: 'given' },
      P: polarPt(25, 1.7, 'P', 'conclusion'),
      Q: polarPt(115, 1.65, 'Q', 'given'),
      R: polarPt(210, 1.65, 'R', 'given'),
      S: polarPt(300, 1.65, 'S', 'given'),
    },
    segments: [
      { from: 'O', to: 'P', role: 'conclusion', arrow: true },
      { from: 'O', to: 'Q', role: 'given', arrow: true },
      { from: 'O', to: 'R', role: 'given', arrow: true },
      { from: 'O', to: 'S', role: 'given', arrow: true },
    ],
    circles: [{ center: 'O', radius: 0.8, role: 'conclusion', dashed: true }],
  },

  'WhatIfTest.RayTest::OrderedRays.rotate_right': {
    caption: 'Unoriented cyclic right rotation: OrderedRays O (ps ++ [P]) ⊢ OrderedRays O (P :: ps).',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 13], role: 'given' },
      Q: polarPt(30, 1.65, 'Q', 'given'),
      R: polarPt(120, 1.65, 'R', 'given'),
      S: polarPt(215, 1.65, 'S', 'given'),
      P: polarPt(310, 1.7, 'P', 'conclusion'),
    },
    segments: [
      { from: 'O', to: 'Q', role: 'given', arrow: true },
      { from: 'O', to: 'R', role: 'given', arrow: true },
      { from: 'O', to: 'S', role: 'given', arrow: true },
      { from: 'O', to: 'P', role: 'conclusion', arrow: true },
    ],
    circles: [{ center: 'O', radius: 0.8, role: 'conclusion', dashed: true }],
  },

  'WhatIfTest.RayTest::OrderedRaysCCW.mirror_extend': {
    caption: 'CCW Mirror Rule: upper half [P, p₁, p₂, P′] (blue) reflects +180° to emerald [p₁′, p₂′] completing 360°.',
    points: {
      O: { x: 0, y: 0, labelOffset: [0, 15], role: 'given' },
      P: polarPt(0, 1.8, 'P', 'given'),
      p1: polarPt(52, 1.65, 'p₁', 'given'),
      p2: polarPt(122, 1.65, 'p₂', 'given'),
      Pm: polarPt(180, 1.8, 'mirror P', 'given'),
      p1m: polarPt(232, 1.65, 'mirror p₁', 'conclusion'),
      p2m: polarPt(302, 1.65, 'mirror p₂', 'conclusion'),
    },
    segments: [
      { from: 'O', to: 'P', role: 'given', arrow: true },
      { from: 'O', to: 'p1', role: 'given', arrow: true },
      { from: 'O', to: 'p2', role: 'given', arrow: true },
      { from: 'O', to: 'Pm', role: 'given', arrow: true },
      { from: 'O', to: 'p1m', role: 'conclusion', arrow: true, dashed: true },
      { from: 'O', to: 'p2m', role: 'conclusion', arrow: true, dashed: true },
    ],
    circles: [{ center: 'O', radius: 0.75, role: 'conclusion', dashed: true }],
  },

  'WhatIfTest.RayTest::OrderedRays.mirror_extend': {
    caption: 'DKLM Mirror Rule (CW or CCW): [P, ps, mirror P] extends to full 360° cycle [P, ps, mirror P, ps′].',
    points: {
      O: { x: 0, y: 0, labelOffset: [0, 15], role: 'given' },
      P: polarPt(0, 1.8, 'P', 'given'),
      p1: polarPt(48, 1.65, 'p₁', 'given'),
      p2: polarPt(125, 1.65, 'p₂', 'given'),
      Pm: polarPt(180, 1.8, 'P′', 'given'),
      p1m: polarPt(228, 1.65, 'p₁′', 'conclusion'),
      p2m: polarPt(305, 1.65, 'p₂′', 'conclusion'),
    },
    segments: [
      { from: 'O', to: 'P', role: 'given', arrow: true },
      { from: 'O', to: 'p1', role: 'given', arrow: true },
      { from: 'O', to: 'p2', role: 'given', arrow: true },
      { from: 'O', to: 'Pm', role: 'given', arrow: true },
      { from: 'O', to: 'p1m', role: 'conclusion', arrow: true, dashed: true },
      { from: 'O', to: 'p2m', role: 'conclusion', arrow: true, dashed: true },
    ],
    circles: [{ center: 'O', radius: 0.75, role: 'conclusion', dashed: true }],
  },

  'WhatIfTest.RayTest::OrderedRays.sameSide_of_sublist': {
    caption: 'Sublist [A, P, Q, A′] with Sbtw A O A′ ⊢ P and Q lie on the same side of line OA.',
    points: {
      O: { x: 0, y: 0, labelOffset: [0, 16], role: 'given' },
      A: polarPt(0, 1.9, 'A', 'given'),
      P: polarPt(52, 1.65, 'P', 'conclusion'),
      Q: polarPt(126, 1.65, 'Q', 'conclusion'),
      Ap: polarPt(180, 1.9, 'A′', 'given'),
    },
    halfPlanes: [{ p1: 'Ap', p2: 'A', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'Ap', p2: 'A', role: 'given' }],
    segments: [
      { from: 'O', to: 'P', role: 'conclusion', arrow: true },
      { from: 'O', to: 'Q', role: 'conclusion', arrow: true },
    ],
  },

  'WhatIfTest.RayTest::OrderedRays.diffSide_of_sublist': {
    caption: 'Sublist [A, P, A′, Q] with Sbtw A O A′ ⊢ P and Q lie on opposite sides of line OA.',
    points: {
      O: { x: 0, y: 0, labelOffset: [12, 14], role: 'given' },
      A: polarPt(0, 1.9, 'A', 'given'),
      P: polarPt(62, 1.65, 'P', 'conclusion'),
      Ap: polarPt(180, 1.9, 'A′', 'given'),
      Q: polarPt(250, 1.65, 'Q', 'conclusion'),
    },
    halfPlanes: [
      { p1: 'Ap', p2: 'A', side: 'left', role: 'given' },
      { p1: 'Ap', p2: 'A', side: 'right', role: 'conclusion' },
    ],
    lines: [{ p1: 'Ap', p2: 'A', role: 'given' }],
    segments: [
      { from: 'O', to: 'P', role: 'conclusion', arrow: true },
      { from: 'O', to: 'Q', role: 'conclusion', arrow: true },
    ],
  },

  'WhatIfTest.RayTest::OrderedRays.ang_add_of_sublist': {
    caption: 'Sublist [A, B, C, A′] with Sbtw A O A′ ⊢ ∠AOB + ∠BOC = ∠AOC.',
    points: {
      O: { x: 0, y: 0, labelOffset: [0, 16], role: 'given' },
      A: polarPt(0, 1.9, 'A', 'given'),
      B: polarPt(54, 1.75, 'B', 'given'),
      C: polarPt(122, 1.75, 'C', 'given'),
      Ap: polarPt(180, 1.9, 'A′', 'aux'),
    },
    lines: [{ p1: 'Ap', p2: 'A', role: 'aux', dashed: true }],
    segments: [
      { from: 'O', to: 'A', role: 'given', arrow: true },
      { from: 'O', to: 'B', role: 'given', arrow: true },
      { from: 'O', to: 'C', role: 'given', arrow: true },
    ],
    angles: [
      { a: 'A', vertex: 'O', c: 'B', role: 'given', radius: 22, label: 'α' },
      { a: 'B', vertex: 'O', c: 'C', role: 'given', radius: 22, label: 'β' },
      { a: 'A', vertex: 'O', c: 'C', role: 'conclusion', radius: 33, label: 'α+β' },
    ],
  },

  'WhatIfTest.RayTest::chainAngleSum': {
    caption: 'chainAngleSum O [P₁, P₂, P₃, P₄] = ∠P₁OP₂ + ∠P₂OP₃ + ∠P₃OP₄.',
    points: {
      O: { x: 0, y: -0.2, labelOffset: [0, 16], role: 'given' },
      'P₁': polarPt(10, 1.75, 'P₁', 'given'),
      'P₂': polarPt(62, 1.75, 'P₂', 'given'),
      'P₃': polarPt(118, 1.75, 'P₃', 'given'),
      'P₄': polarPt(165, 1.75, 'P₄', 'given'),
    },
    segments: [
      { from: 'O', to: 'P₁', role: 'base', arrow: true },
      { from: 'O', to: 'P₂', role: 'base', arrow: true },
      { from: 'O', to: 'P₃', role: 'base', arrow: true },
      { from: 'O', to: 'P₄', role: 'base', arrow: true },
    ],
    angles: [
      { a: 'P₁', vertex: 'O', c: 'P₂', role: 'conclusion', radius: 22, label: 'α₁' },
      { a: 'P₂', vertex: 'O', c: 'P₃', role: 'conclusion', radius: 26, label: 'α₂' },
      { a: 'P₃', vertex: 'O', c: 'P₄', role: 'conclusion', radius: 22, label: 'α₃' },
    ],
  },

  'WhatIfTest.RayTest::cyclicAngleSum': {
    caption: 'cyclicAngleSum O [P₁, …, P₄] = ∠P₁OP₂ + ∠P₂OP₃ + ∠P₃OP₄ + ∠P₄OP₁.',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 13], role: 'given' },
      'P₁': polarPt(10, 1.7, 'P₁', 'given'),
      'P₂': polarPt(100, 1.7, 'P₂', 'given'),
      'P₃': polarPt(195, 1.7, 'P₃', 'given'),
      'P₄': polarPt(285, 1.7, 'P₄', 'given'),
    },
    segments: [
      { from: 'O', to: 'P₁', role: 'base', arrow: true },
      { from: 'O', to: 'P₂', role: 'base', arrow: true },
      { from: 'O', to: 'P₃', role: 'base', arrow: true },
      { from: 'O', to: 'P₄', role: 'base', arrow: true },
    ],
    angles: [
      { a: 'P₁', vertex: 'O', c: 'P₂', role: 'conclusion', radius: 20, label: 'α₁' },
      { a: 'P₂', vertex: 'O', c: 'P₃', role: 'conclusion', radius: 22, label: 'α₂' },
      { a: 'P₃', vertex: 'O', c: 'P₄', role: 'conclusion', radius: 20, label: 'α₃' },
      { a: 'P₄', vertex: 'O', c: 'P₁', role: 'conclusion', radius: 22, label: 'α₄' },
    ],
  },

  'WhatIfTest.RayTest::cyclicAngleSum_eq_360_of_ccw': {
    caption: 'General n-ray angles-at-a-point: CCW cycle with consecutive gaps ≤ π sums to 360°.',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 13], role: 'given' },
      'P₁': polarPt(0, 1.7, 'P₁', 'given'),
      'P₂': polarPt(70, 1.7, 'P₂', 'given'),
      'P₃': polarPt(150, 1.7, 'P₃', 'given'),
      'P₄': polarPt(230, 1.7, 'P₄', 'given'),
      'P₅': polarPt(300, 1.7, 'P₅', 'given'),
    },
    segments: [
      { from: 'O', to: 'P₁', role: 'given', arrow: true },
      { from: 'O', to: 'P₂', role: 'given', arrow: true },
      { from: 'O', to: 'P₃', role: 'given', arrow: true },
      { from: 'O', to: 'P₄', role: 'given', arrow: true },
      { from: 'O', to: 'P₅', role: 'given', arrow: true },
    ],
    angles: [
      { a: 'P₁', vertex: 'O', c: 'P₂', role: 'conclusion', radius: 19 },
      { a: 'P₂', vertex: 'O', c: 'P₃', role: 'conclusion', radius: 21 },
      { a: 'P₃', vertex: 'O', c: 'P₄', role: 'conclusion', radius: 19 },
      { a: 'P₄', vertex: 'O', c: 'P₅', role: 'conclusion', radius: 21 },
      { a: 'P₅', vertex: 'O', c: 'P₁', role: 'conclusion', radius: 19 },
    ],
    labels: [{ x: 1.45, y: -1.35, text: 'Σ = 360°', role: 'conclusion' }],
  },
};

// =========================================================================
// 2. SbtwTest diagrams (13 public declarations)
// =========================================================================
const sbtwTestDiagrams = {
  'WhatIfTest.SbtwTest::OrderedOnLine': {
    caption: 'OrderedOnLine [P₁, P₂, P₃, P₄]: strictly increasing positions t₁ < t₂ < t₃ < t₄ along a line.',
    points: {
      'P₁': { x: 0.0, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      'P₂': { x: 1.5, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      'P₃': { x: 3.0, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      'P₄': { x: 4.5, y: 0, labelOffset: [0, 16], role: 'conclusion' },
    },
    lines: [{ p1: 'P₁', p2: 'P₄', role: 'base' }],
    segments: [
      { from: 'P₁', to: 'P₂', role: 'conclusion', arrow: true },
      { from: 'P₂', to: 'P₃', role: 'conclusion', arrow: true },
      { from: 'P₃', to: 'P₄', role: 'conclusion', arrow: true },
    ],
    labels: [{ x: 2.25, y: 0.65, text: 't₁ < t₂ < t₃ < t₄', role: 'conclusion' }],
  },

  'WhatIfTest.SbtwTest::OrderedOnLine.of_sbtw': {
    caption: 'Sbtw A B C (blue) ⊢ OrderedOnLine [A, B, C] (emerald chain).',
    points: {
      A: { x: 0.0, y: 0, labelOffset: [0, 16], role: 'given' },
      B: { x: 2.0, y: 0, labelOffset: [0, 16], role: 'given' },
      C: { x: 4.0, y: 0, labelOffset: [0, 16], role: 'given' },
    },
    lines: [{ p1: 'A', p2: 'C', role: 'base' }],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', arrow: true },
      { from: 'B', to: 'C', role: 'conclusion', arrow: true },
    ],
    betweenBrackets: [{ from: 'A', mid: 'B', to: 'C', role: 'given', offset: -26, label: 'Sbtw A B C' }],
  },

  'WhatIfTest.SbtwTest::OrderedOnLine.to_sbtw': {
    caption: 'OrderedOnLine [X, Y, Z] (blue) ⊢ Sbtw X Y Z (emerald).',
    points: {
      X: { x: 0.0, y: 0, labelOffset: [0, 16], role: 'given' },
      Y: { x: 2.0, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      Z: { x: 4.0, y: 0, labelOffset: [0, 16], role: 'given' },
    },
    lines: [{ p1: 'X', p2: 'Z', role: 'base' }],
    segments: [
      { from: 'X', to: 'Y', role: 'given', arrow: true },
      { from: 'Y', to: 'Z', role: 'given', arrow: true },
    ],
    betweenBrackets: [{ from: 'X', mid: 'Y', to: 'Z', role: 'conclusion', offset: -26, label: 'Sbtw X Y Z' }],
  },

  'WhatIfTest.SbtwTest::orderedOnLine_triple_iff': {
    caption: 'Exact equivalence for 3 points: OrderedOnLine [A, B, C] ↔ Sbtw A B C.',
    points: {
      A: { x: 0.0, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      B: { x: 2.0, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      C: { x: 4.0, y: 0, labelOffset: [0, 16], role: 'conclusion' },
    },
    lines: [{ p1: 'A', p2: 'C', role: 'base' }],
    betweenBrackets: [{ from: 'A', mid: 'B', to: 'C', role: 'conclusion', offset: -26, label: '[A, B, C] ↔ A–B–C' }],
  },

  'WhatIfTest.SbtwTest::OrderedOnLine.reverse': {
    caption: 'OrderedOnLine [P₁, P₂, P₃, P₄] ⊢ OrderedOnLine [P₄, P₃, P₂, P₁].',
    points: {
      'P₁': { x: 0.0, y: 0, labelOffset: [0, 16], role: 'given' },
      'P₂': { x: 1.5, y: 0, labelOffset: [0, 16], role: 'given' },
      'P₃': { x: 3.0, y: 0, labelOffset: [0, 16], role: 'given' },
      'P₄': { x: 4.5, y: 0, labelOffset: [0, 16], role: 'given' },
    },
    lines: [{ p1: 'P₁', p2: 'P₄', role: 'base' }],
    segments: [
      { from: 'P₄', to: 'P₃', role: 'conclusion', arrow: true },
      { from: 'P₃', to: 'P₂', role: 'conclusion', arrow: true },
      { from: 'P₂', to: 'P₁', role: 'conclusion', arrow: true },
    ],
    labels: [{ x: 2.25, y: 0.65, text: '← reversed order', role: 'conclusion' }],
  },

  'WhatIfTest.SbtwTest::OrderedOnLine.sublist': {
    caption: 'OrderedOnLine ps & qs.Sublist ps ⊢ OrderedOnLine qs (highlighted subset).',
    points: {
      'P₁': { x: 0.0, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      'P₂': { x: 1.1, y: 0, labelOffset: [0, 16], role: 'aux' },
      'P₃': { x: 2.2, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      'P₄': { x: 3.3, y: 0, labelOffset: [0, 16], role: 'aux' },
      'P₅': { x: 4.4, y: 0, labelOffset: [0, 16], role: 'conclusion' },
    },
    lines: [{ p1: 'P₁', p2: 'P₅', role: 'base' }],
    betweenBrackets: [{ from: 'P₁', mid: 'P₃', to: 'P₅', role: 'conclusion', offset: -26, label: 'qs ⊆ ps' }],
  },

  'WhatIfTest.SbtwTest::OrderedOnLine.sbtw_of_sublist': {
    caption: 'OrderedOnLine ps & [X, Y, Z].Sublist ps ⊢ Sbtw X Y Z (forward extraction).',
    points: {
      P0: { x: 0.0, y: 0, label: '·', labelOffset: [0, 14], role: 'aux' },
      X: { x: 1.0, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      Y: { x: 2.4, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      Z: { x: 3.7, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      P4: { x: 4.6, y: 0, label: '·', labelOffset: [0, 14], role: 'aux' },
    },
    lines: [{ p1: 'P0', p2: 'P4', role: 'given' }],
    betweenBrackets: [{ from: 'X', mid: 'Y', to: 'Z', role: 'conclusion', offset: -28, label: 'Sbtw X Y Z' }],
  },

  'WhatIfTest.SbtwTest::OrderedOnLine.sbtw_of_sublist_rev': {
    caption: 'OrderedOnLine ps & [Z, Y, X].Sublist ps ⊢ Sbtw X Y Z (reverse extraction).',
    points: {
      P0: { x: 0.0, y: 0, label: '·', labelOffset: [0, 14], role: 'aux' },
      Z: { x: 1.0, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      Y: { x: 2.4, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      X: { x: 3.7, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      P4: { x: 4.6, y: 0, label: '·', labelOffset: [0, 14], role: 'aux' },
    },
    lines: [{ p1: 'P0', p2: 'P4', role: 'given' }],
    betweenBrackets: [{ from: 'Z', mid: 'Y', to: 'X', role: 'conclusion', offset: -28, label: 'Sbtw X Y Z (rev)' }],
  },

  'WhatIfTest.SbtwTest::OrderedOnLine.ne_of_sublist': {
    caption: 'OrderedOnLine ps & [X, Y].Sublist ps ⊢ X ≠ Y.',
    points: {
      P0: { x: 0.0, y: 0, label: '·', labelOffset: [0, 14], role: 'aux' },
      X: { x: 1.3, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      Y: { x: 3.4, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      P3: { x: 4.5, y: 0, label: '·', labelOffset: [0, 14], role: 'aux' },
    },
    lines: [{ p1: 'P0', p2: 'P3', role: 'given' }],
    segments: [{ from: 'X', to: 'Y', role: 'conclusion', label: 'X ≠ Y' }],
  },

  'WhatIfTest.SbtwTest::OrderedOnLine.tail': {
    caption: 'OrderedOnLine (P :: ps) ⊢ OrderedOnLine ps (dropping head P).',
    points: {
      P: { x: 0.0, y: 0, labelOffset: [0, 16], role: 'aux' },
      Q: { x: 1.5, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      R: { x: 3.0, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      S: { x: 4.5, y: 0, labelOffset: [0, 16], role: 'conclusion' },
    },
    lines: [{ p1: 'P', p2: 'S', role: 'base' }],
    segments: [
      { from: 'Q', to: 'R', role: 'conclusion', arrow: true },
      { from: 'R', to: 'S', role: 'conclusion', arrow: true },
    ],
    labels: [{ x: 3.0, y: 0.65, text: 'tail ps', role: 'conclusion' }],
  },

  'WhatIfTest.SbtwTest::OrderedOnLine.extend_right': {
    caption: 'OrderedOnLine (ps ++ [X, Y]) & Sbtw X Y Z (blue) ⊢ OrderedOnLine (ps ++ [X, Y, Z]) (emerald).',
    points: {
      P: { x: 0.0, y: 0, label: 'p', labelOffset: [0, 16], role: 'given' },
      X: { x: 1.5, y: 0, labelOffset: [0, 16], role: 'given' },
      Y: { x: 3.0, y: 0, labelOffset: [0, 16], role: 'given' },
      Z: { x: 4.5, y: 0, labelOffset: [0, 16], role: 'conclusion' },
    },
    lines: [{ p1: 'P', p2: 'Z', role: 'base' }],
    segments: [
      { from: 'P', to: 'X', role: 'given', arrow: true },
      { from: 'X', to: 'Y', role: 'given', arrow: true },
      { from: 'Y', to: 'Z', role: 'conclusion', arrow: true },
    ],
    betweenBrackets: [{ from: 'X', mid: 'Y', to: 'Z', role: 'given', offset: -26, label: 'Sbtw X Y Z' }],
  },

  'WhatIfTest.SbtwTest::OrderedOnLine.extend_left': {
    caption: 'Sbtw X Y Z & OrderedOnLine (Y :: Z :: qs) (blue) ⊢ OrderedOnLine (X :: Y :: Z :: qs) (emerald).',
    points: {
      X: { x: 0.0, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      Y: { x: 1.5, y: 0, labelOffset: [0, 16], role: 'given' },
      Z: { x: 3.0, y: 0, labelOffset: [0, 16], role: 'given' },
      Q: { x: 4.5, y: 0, label: 'q', labelOffset: [0, 16], role: 'given' },
    },
    lines: [{ p1: 'X', p2: 'Q', role: 'base' }],
    segments: [
      { from: 'X', to: 'Y', role: 'conclusion', arrow: true },
      { from: 'Y', to: 'Z', role: 'given', arrow: true },
      { from: 'Z', to: 'Q', role: 'given', arrow: true },
    ],
    betweenBrackets: [{ from: 'X', mid: 'Y', to: 'Z', role: 'given', offset: -26, label: 'Sbtw X Y Z' }],
  },

  'WhatIfTest.SbtwTest::OrderedOnLine.merge_two': {
    caption: 'Merge overlapping chains: (ps ++ [X, Y]) & (X :: Y :: qs) ⊢ (ps ++ X :: Y :: qs).',
    points: {
      P: { x: 0.0, y: 0, label: 'p', labelOffset: [0, 16], role: 'given' },
      X: { x: 1.5, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      Y: { x: 3.0, y: 0, labelOffset: [0, 16], role: 'conclusion' },
      Q: { x: 4.5, y: 0, label: 'q', labelOffset: [0, 16], role: 'given' },
    },
    lines: [{ p1: 'P', p2: 'Q', role: 'base' }],
    segments: [
      { from: 'P', to: 'X', role: 'given', arrow: true },
      { from: 'X', to: 'Y', role: 'conclusion', arrow: true, label: 'overlap' },
      { from: 'Y', to: 'Q', role: 'given', arrow: true },
    ],
    betweenBrackets: [
      { from: 'P', mid: 'X', to: 'Y', role: 'given', offset: -26, label: 'ps ++ [X, Y]' },
      { from: 'X', mid: 'Y', to: 'Q', role: 'given', offset: 30, label: 'X :: Y :: qs' },
    ],
  },
};

// Verify 100% 1-to-1 coverage of RayTest (19) and SbtwTest (13)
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

verifyAndWrite('WhatIfTest.RayTest', rayTestDiagrams, 'rayTest.json');
verifyAndWrite('WhatIfTest.SbtwTest', sbtwTestDiagrams, 'sbtwTest.json');
