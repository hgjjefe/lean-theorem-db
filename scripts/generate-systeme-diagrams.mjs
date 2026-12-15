import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');

// Helper: two intersecting circles centered at O1=(-0.9, 0), O2=(0.9, 0), r=1.45
// Intersection y = sqrt(1.45^2 - 0.9^2) = sqrt(2.1025 - 0.81) = sqrt(1.2925) = 1.137
const TWO_CIRCLES_BASE = {
  O1: { x: -0.9, y: 0, label: 'Γ₁', labelOffset: [-26, 0], hidden: false, role: 'base' },
  O2: { x: 0.9, y: 0, label: 'Γ₂', labelOffset: [26, 0], hidden: false, role: 'base' },
};

const diagrams = {
  // === 1–7. CORE SYSTEM E DEFINITIONS ===
  'SystemE::Construct.SystemE.Inside': {
    caption: 'Definition: Inside P Γ ↔ dist Γ.center P < Γ.radius.',
    points: {
      O: { x: 0, y: 0, label: 'O', labelOffset: [-12, 10], role: 'base' },
      R: { x: 1.5, y: 0, hidden: true },
      P: { x: 0.65, y: 0.55, labelOffset: [11, -10], role: 'conclusion' },
    },
    circles: [{ center: 'O', through: 'R', role: 'given' }],
    segments: [
      { from: 'O', to: 'P', role: 'conclusion', label: '< r' },
      { from: 'O', to: 'R', role: 'aux', dashed: true, label: 'r' },
    ],
    labels: [{ x: -1.25, y: 1.25, text: 'Γ', role: 'given' }],
  },

  'SystemE::Construct.SystemE.Outside': {
    caption: 'Definition: Outside P Γ ↔ Γ.radius < dist Γ.center P.',
    points: {
      O: { x: 0, y: 0, label: 'O', labelOffset: [-12, 10], role: 'base' },
      R: { x: 1.25, y: 0, hidden: true },
      P: { x: 2.15, y: 0.8, labelOffset: [12, -8], role: 'conclusion' },
    },
    circles: [{ center: 'O', through: 'R', role: 'given' }],
    segments: [{ from: 'O', to: 'P', role: 'conclusion', dashed: true, label: '> r' }],
    labels: [{ x: -1.05, y: 1.05, text: 'Γ', role: 'given' }],
  },

  'SystemE::Construct.SystemE.SameSideL': {
    caption: 'Definition: SameSideL P Q L — P and Q lie in the same open half-plane of L.',
    points: {
      L1: { x: 0, y: 0.2, hidden: true },
      L2: { x: 4.2, y: 0.2, hidden: true },
      P: { x: 1.3, y: 1.7, labelOffset: [-12, -10], role: 'conclusion' },
      Q: { x: 3.0, y: 1.55, labelOffset: [12, -10], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'L1', p2: 'L2', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'L1', p2: 'L2', role: 'given', label: 'L' }],
  },

  'SystemE::Construct.SystemE.DiffSideL': {
    caption: 'Definition: DiffSideL P Q L — P and Q lie in opposite open half-planes of L.',
    points: {
      L1: { x: 0, y: 1.1, hidden: true },
      L2: { x: 4.2, y: 1.1, hidden: true },
      P: { x: 1.4, y: 2.2, labelOffset: [-12, -8], role: 'conclusion' },
      Q: { x: 2.9, y: 0.0, labelOffset: [12, 10], role: 'conclusion' },
    },
    halfPlanes: [
      { p1: 'L1', p2: 'L2', side: 'left', role: 'given' },
      { p1: 'L1', p2: 'L2', side: 'right', role: 'conclusion' },
    ],
    lines: [{ p1: 'L1', p2: 'L2', role: 'given', label: 'L' }],
    segments: [{ from: 'P', to: 'Q', role: 'aux', dashed: true }],
  },

  'SystemE::Construct.SystemE.InterLL': {
    caption: 'Definition: InterLL L M ↔ ∃ P, P ∈ L ∧ P ∈ M.',
    points: {
      L1: { x: 0.2, y: 0.2, hidden: true },
      L2: { x: 4.0, y: 2.2, hidden: true },
      M1: { x: 0.3, y: 2.2, hidden: true },
      M2: { x: 3.9, y: 0.2, hidden: true },
      P: { x: 2.1, y: 1.2, labelOffset: [0, -15], role: 'conclusion' },
    },
    lines: [
      { p1: 'L1', p2: 'L2', role: 'given', label: 'L' },
      { p1: 'M1', p2: 'M2', role: 'given', label: 'M' },
    ],
  },

  'SystemE::Construct.SystemE.InterLC': {
    caption: 'Definition: InterLC L Γ — line L meets circle Γ in two distinct points P ≠ Q.',
    points: {
      O: { x: 0, y: 0, hidden: true },
      R: { x: 1.5, y: 0, hidden: true },
      P: { x: -1.35, y: 0.654, labelOffset: [-12, -12], role: 'conclusion' },
      Q: { x: 1.35, y: 0.654, labelOffset: [12, -12], role: 'conclusion' },
    },
    circles: [{ center: 'O', through: 'R', role: 'given' }],
    lines: [{ p1: 'P', p2: 'Q', role: 'given', label: 'L' }],
    labels: [{ x: 0, y: -1.25, text: 'Γ', role: 'given' }],
  },

  'SystemE::Construct.SystemE.InterCC': {
    caption: 'Definition: InterCC Γ₁ Γ₂ — circles Γ₁ and Γ₂ meet in two distinct points P ≠ Q.',
    points: {
      ...TWO_CIRCLES_BASE,
      P: { x: 0, y: 1.137, labelOffset: [0, -15], role: 'conclusion' },
      Q: { x: 0, y: -1.137, labelOffset: [0, 15], role: 'conclusion' },
    },
    circles: [
      { center: 'O1', through: 'P', role: 'given' },
      { center: 'O2', through: 'P', role: 'given' },
    ],
  },

  // === 8–13. BRIDGE LEMMAS ===
  'SystemE::Construct.SystemE.sameSideL_iff_forall': {
    caption: 'SameSideL P Q L holds iff SameSide P Q A B for every distinct A, B ∈ L.',
    points: {
      A: { x: 0.7, y: 0.2, labelOffset: [0, 15], role: 'given' },
      B: { x: 3.4, y: 0.2, labelOffset: [0, 15], role: 'given' },
      P: { x: 1.3, y: 1.8, labelOffset: [-12, -10], role: 'conclusion' },
      Q: { x: 3.0, y: 1.65, labelOffset: [12, -10], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'A', p2: 'B', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'A', p2: 'B', role: 'given', label: 'L' }],
  },

  'SystemE::Construct.SystemE.diffSideL_iff_forall': {
    caption: 'DiffSideL P Q L holds iff DiffSide P Q A B for every distinct A, B ∈ L.',
    points: {
      A: { x: 0.7, y: 1.1, labelOffset: [0, -13], role: 'given' },
      B: { x: 3.4, y: 1.1, labelOffset: [0, -13], role: 'given' },
      P: { x: 1.4, y: 2.2, labelOffset: [-12, -8], role: 'conclusion' },
      Q: { x: 2.8, y: 0.0, labelOffset: [12, 10], role: 'conclusion' },
    },
    halfPlanes: [
      { p1: 'A', p2: 'B', side: 'left', role: 'given' },
      { p1: 'A', p2: 'B', side: 'right', role: 'conclusion' },
    ],
    lines: [{ p1: 'A', p2: 'B', role: 'given', label: 'L' }],
  },

  'SystemE::Construct.SystemE.sameSideL_line_iff': {
    caption: 'For A ≠ B: SameSideL P Q (A—B) ↔ SameSide P Q A B.',
    points: {
      A: { x: 0.6, y: 0.2, labelOffset: [0, 15], role: 'given' },
      B: { x: 3.6, y: 0.2, labelOffset: [0, 15], role: 'given' },
      P: { x: 1.3, y: 1.75, labelOffset: [-12, -10], role: 'conclusion' },
      Q: { x: 2.9, y: 1.75, labelOffset: [12, -10], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'A', p2: 'B', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'A', p2: 'B', role: 'given', label: 'A—B' }],
  },

  'SystemE::Construct.SystemE.diffSideL_line_iff': {
    caption: 'For A ≠ B: DiffSideL P Q (A—B) ↔ DiffSide P Q A B.',
    points: {
      A: { x: 0.6, y: 1.1, labelOffset: [0, -13], role: 'given' },
      B: { x: 3.6, y: 1.1, labelOffset: [0, -13], role: 'given' },
      P: { x: 1.4, y: 2.2, labelOffset: [-12, -8], role: 'conclusion' },
      Q: { x: 2.8, y: 0.0, labelOffset: [12, 10], role: 'conclusion' },
    },
    halfPlanes: [
      { p1: 'A', p2: 'B', side: 'left', role: 'given' },
      { p1: 'A', p2: 'B', side: 'right', role: 'conclusion' },
    ],
    lines: [{ p1: 'A', p2: 'B', role: 'given', label: 'A—B' }],
  },

  'SystemE::Construct.SystemE.outside_iff_not_inside_and_not_mem': {
    caption: 'Outside P Γ ↔ ¬ Inside P Γ ∧ P ∉ Γ (circle trichotomy).',
    points: {
      O: { x: 0, y: 0, hidden: true },
      R: { x: 1.3, y: 0, hidden: true },
      P: { x: 2.15, y: 0.75, labelOffset: [12, -8], role: 'conclusion' },
    },
    circles: [{ center: 'O', through: 'R', role: 'given' }],
    labels: [
      { x: 0, y: 0, text: 'Inside', role: 'base' },
      { x: -1.1, y: 1.1, text: 'Γ', role: 'given' },
      { x: 2.15, y: 0.2, text: 'Outside', role: 'conclusion' },
    ],
  },

  'SystemE::Construct.SystemE.diffSideL_iff': {
    caption: 'DiffSideL P Q L ↔ P ∉ L ∧ Q ∉ L ∧ ¬ SameSideL P Q L.',
    points: {
      L1: { x: 0, y: 1.1, hidden: true },
      L2: { x: 4.2, y: 1.1, hidden: true },
      P: { x: 1.4, y: 2.2, labelOffset: [-12, -8], role: 'conclusion' },
      Q: { x: 2.8, y: 0.0, labelOffset: [12, 10], role: 'conclusion' },
    },
    halfPlanes: [
      { p1: 'L1', p2: 'L2', side: 'left', role: 'given' },
      { p1: 'L1', p2: 'L2', side: 'right', role: 'conclusion' },
    ],
    lines: [{ p1: 'L1', p2: 'L2', role: 'given', label: 'L' }],
  },

  // === 14–17. GENERAL RULES (G1–G4) ===
  'SystemE::Construct.SystemE.line_eq_of_mem_two': {
    caption: 'G1: Distinct A, B lying on both L and M force L = M.',
    points: {
      A: { x: 0.7, y: 0.6, labelOffset: [-8, -14], role: 'given' },
      B: { x: 3.4, y: 1.8, labelOffset: [-8, -14], role: 'given' },
    },
    lines: [{ p1: 'A', p2: 'B', role: 'conclusion', label: 'L = M' }],
  },

  'SystemE::Construct.SystemE.center_unique': {
    caption: 'G2: If both A and B are centers of Γ, then A = B.',
    points: {
      A: { x: 0, y: 0, label: 'A = B', labelOffset: [0, 16], role: 'conclusion' },
      R: { x: 1.5, y: 0, hidden: true },
    },
    circles: [{ center: 'A', through: 'R', role: 'given' }],
    labels: [{ x: 1.25, y: 1.25, text: 'Γ', role: 'given' }],
  },

  'SystemE::Construct.SystemE.center_inside': {
    caption: 'G3: The center of any circle Γ lies strictly inside Γ.',
    points: {
      O: { x: 0, y: 0, label: 'Γ.center', labelOffset: [0, 16], role: 'conclusion' },
      R: { x: 1.5, y: 0, hidden: true },
    },
    circles: [{ center: 'O', through: 'R', role: 'given' }],
    labels: [{ x: 1.25, y: 1.25, text: 'Γ', role: 'given' }],
  },

  'SystemE::Construct.SystemE.not_mem_of_inside': {
    caption: 'G4: Inside A Γ ⊢ A ∉ Γ.',
    points: {
      O: { x: 0, y: 0, hidden: true },
      R: { x: 1.5, y: 0, hidden: true },
      A: { x: 0.55, y: 0.45, labelOffset: [12, -8], role: 'given' },
    },
    circles: [{ center: 'O', through: 'R', role: 'given' }],
    labels: [
      { x: 1.25, y: 1.25, text: 'Γ', role: 'given' },
      { x: 0, y: -0.7, text: 'A ∉ Γ', role: 'conclusion' },
    ],
  },

  // === 18–24. BETWEENNESS RULES (B1–B7) ===
  'SystemE::Construct.SystemE.sbtw_props': {
    caption: 'B1: Sbtw A B C ⊢ Sbtw C B A, distinctness, and ¬ Sbtw B A C.',
    points: {
      A: { x: 0.0, y: 0.0, labelOffset: [0, 16] },
      B: { x: 2.0, y: 0.0, labelOffset: [0, 16], role: 'given' },
      C: { x: 4.0, y: 0.0, labelOffset: [0, 16] },
    },
    lines: [{ p1: 'A', p2: 'C', role: 'base' }],
    betweenBrackets: [
      { from: 'A', mid: 'B', to: 'C', role: 'given', offset: -26, label: 'A–B–C' },
      { from: 'C', mid: 'B', to: 'A', role: 'conclusion', offset: 30, label: 'C–B–A (distinct)' },
    ],
  },

  'SystemE::Construct.SystemE.mem_line_right_of_sbtw': {
    caption: 'B2: Sbtw A B C with A, B ∈ L ⊢ C ∈ L.',
    points: {
      A: { x: 0.4, y: 0.3, labelOffset: [0, 15], role: 'given' },
      B: { x: 2.1, y: 0.9, labelOffset: [0, 15], role: 'given' },
      C: { x: 3.8, y: 1.5, labelOffset: [0, -14], role: 'conclusion' },
    },
    lines: [{ p1: 'A', p2: 'B', role: 'given', label: 'L' }],
  },

  'SystemE::Construct.SystemE.mem_line_mid_of_sbtw': {
    caption: 'B3: Sbtw A B C with A, C ∈ L ⊢ B ∈ L.',
    points: {
      A: { x: 0.4, y: 0.3, labelOffset: [0, 15], role: 'given' },
      B: { x: 2.1, y: 0.9, labelOffset: [0, -14], role: 'conclusion' },
      C: { x: 3.8, y: 1.5, labelOffset: [0, 15], role: 'given' },
    },
    lines: [{ p1: 'A', p2: 'C', role: 'given', label: 'L' }],
  },

  'SystemE::Construct.SystemE.sbtw_trans_left': {
    caption: 'B4: Sbtw A B C & Sbtw A D B (blue) ⊢ Sbtw A D C (emerald).',
    points: {
      A: { x: 0.0, y: 0.0, labelOffset: [0, 16] },
      D: { x: 1.5, y: 0.0, labelOffset: [0, 16], role: 'given' },
      B: { x: 3.0, y: 0.0, labelOffset: [0, 16], role: 'given' },
      C: { x: 4.5, y: 0.0, labelOffset: [0, 16] },
    },
    lines: [{ p1: 'A', p2: 'C', role: 'base' }],
    betweenBrackets: [
      { from: 'A', mid: 'D', to: 'B', role: 'given', offset: -24, label: 'A–D–B' },
      { from: 'A', mid: 'B', to: 'C', role: 'given', offset: -44, label: 'A–B–C' },
      { from: 'A', mid: 'D', to: 'C', role: 'conclusion', offset: 34, label: 'A–D–C' },
    ],
  },

  'SystemE::Construct.SystemE.sbtw_trans_right': {
    caption: 'B5: Sbtw A B C & Sbtw B C D (blue) ⊢ Sbtw A B D (emerald).',
    points: {
      A: { x: 0.0, y: 0.0, labelOffset: [0, 16] },
      B: { x: 1.5, y: 0.0, labelOffset: [0, 16], role: 'given' },
      C: { x: 3.0, y: 0.0, labelOffset: [0, 16], role: 'given' },
      D: { x: 4.5, y: 0.0, labelOffset: [0, 16] },
    },
    lines: [{ p1: 'A', p2: 'D', role: 'base' }],
    betweenBrackets: [
      { from: 'A', mid: 'B', to: 'C', role: 'given', offset: -24, label: 'A–B–C' },
      { from: 'B', mid: 'C', to: 'D', role: 'given', offset: -44, label: 'B–C–D' },
      { from: 'A', mid: 'B', to: 'D', role: 'conclusion', offset: 34, label: 'A–B–D' },
    ],
  },

  'SystemE::Construct.SystemE.sbtw_trichotomy_of_mem_line': {
    caption: 'B6: Three distinct points A, B, C ∈ L satisfy exactly one of A–B–C, B–A–C, or A–C–B.',
    points: {
      A: { x: 0.5, y: 0.0, labelOffset: [0, 16], role: 'given' },
      B: { x: 2.2, y: 0.0, labelOffset: [0, 16], role: 'conclusion' },
      C: { x: 3.9, y: 0.0, labelOffset: [0, 16], role: 'given' },
    },
    lines: [{ p1: 'A', p2: 'C', role: 'given', label: 'L' }],
    betweenBrackets: [{ from: 'A', mid: 'B', to: 'C', role: 'conclusion', offset: -28, label: 'A–B–C ∨ B–A–C ∨ A–C–B' }],
  },

  'SystemE::Construct.SystemE.not_sbtw_of_sbtw_same_left': {
    caption: 'B7: Sbtw A B C & Sbtw A B D (blue) ⊢ ¬ Sbtw C B D (emerald).',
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

  // === 25–29. SAMESIDE RULES (S1–S5) ===
  'SystemE::Construct.SystemE.SameSideL.refl': {
    caption: 'S1: A ∉ L ⊢ SameSideL A A L.',
    points: {
      L1: { x: 0, y: 0.2, hidden: true },
      L2: { x: 4.2, y: 0.2, hidden: true },
      A: { x: 2.1, y: 1.8, labelOffset: [0, -14], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'L1', p2: 'L2', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'L1', p2: 'L2', role: 'given', label: 'L' }],
  },

  'SystemE::Construct.SystemE.sameSideL_comm': {
    caption: 'S2: SameSideL A B L ↔ SameSideL B A L.',
    points: {
      L1: { x: 0, y: 0.2, hidden: true },
      L2: { x: 4.2, y: 0.2, hidden: true },
      A: { x: 1.3, y: 1.75, labelOffset: [-12, -10], role: 'given' },
      B: { x: 2.9, y: 1.65, labelOffset: [12, -10], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'L1', p2: 'L2', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'L1', p2: 'L2', role: 'given', label: 'L' }],
    segments: [{ from: 'A', to: 'B', role: 'conclusion', dashed: true, label: 'A ↔ B' }],
  },

  'SystemE::Construct.SystemE.SameSideL.not_mem': {
    caption: 'S3: SameSideL A B L ⊢ A ∉ L ∧ B ∉ L.',
    points: {
      L1: { x: 0, y: 0.2, hidden: true },
      L2: { x: 4.2, y: 0.2, hidden: true },
      A: { x: 1.3, y: 1.75, labelOffset: [-12, -10], role: 'conclusion' },
      B: { x: 2.9, y: 1.65, labelOffset: [12, -10], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'L1', p2: 'L2', side: 'left', role: 'given' }],
    lines: [{ p1: 'L1', p2: 'L2', role: 'given', label: 'L' }],
    labels: [{ x: 2.1, y: 1.0, text: 'A ∉ L, B ∉ L', role: 'conclusion' }],
  },

  'SystemE::Construct.SystemE.SameSideL.trans_left': {
    caption: 'S4: SameSideL A B L & SameSideL A C L ⊢ SameSideL B C L.',
    points: {
      L1: { x: 0, y: 0.2, hidden: true },
      L2: { x: 4.2, y: 0.2, hidden: true },
      A: { x: 2.1, y: 2.0, labelOffset: [0, -14], role: 'given' },
      B: { x: 0.9, y: 1.5, labelOffset: [-12, -10], role: 'conclusion' },
      C: { x: 3.4, y: 1.5, labelOffset: [12, -10], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'L1', p2: 'L2', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'L1', p2: 'L2', role: 'base', label: 'L' }],
    segments: [
      { from: 'A', to: 'B', role: 'given' },
      { from: 'A', to: 'C', role: 'given' },
      { from: 'B', to: 'C', role: 'conclusion', dashed: true },
    ],
  },

  'SystemE::Construct.SystemE.sameSideL_xor_of_not_sameSideL': {
    caption: 'S5: If A, B are on opposite sides of L and C ∉ L, then C shares a side with exactly one of A or B.',
    points: {
      L1: { x: 0, y: 1.1, hidden: true },
      L2: { x: 4.2, y: 1.1, hidden: true },
      A: { x: 1.2, y: 2.1, labelOffset: [-12, -8], role: 'given' },
      B: { x: 1.2, y: 0.1, labelOffset: [-12, 10], role: 'given' },
      C: { x: 3.1, y: 2.0, labelOffset: [12, -8], role: 'conclusion' },
      C2: { x: 3.1, y: 0.2, label: 'C?', labelOffset: [14, 10], role: 'aux' },
    },
    halfPlanes: [
      { p1: 'L1', p2: 'L2', side: 'left', role: 'conclusion' },
      { p1: 'L1', p2: 'L2', side: 'right', role: 'given' },
    ],
    lines: [{ p1: 'L1', p2: 'L2', role: 'base', label: 'L' }],
    segments: [
      { from: 'A', to: 'C', role: 'conclusion', dashed: true },
      { from: 'B', to: 'C2', role: 'aux', dashed: true },
    ],
  },

  // === 30–33. PASCH RULES (P1–P4) ===
  'SystemE::Construct.SystemE.sameSideL_left_of_sbtw': {
    caption: 'P1: Sbtw A B C & SameSideL A C L ⊢ SameSideL A B L.',
    points: {
      L1: { x: 0, y: 0.2, hidden: true },
      L2: { x: 4.2, y: 0.2, hidden: true },
      A: { x: 0.9, y: 1.4, labelOffset: [-12, -10], role: 'conclusion' },
      B: { x: 2.2, y: 1.8, labelOffset: [0, -14], role: 'conclusion' },
      C: { x: 3.5, y: 2.2, labelOffset: [12, -10], role: 'given' },
    },
    halfPlanes: [{ p1: 'L1', p2: 'L2', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'L1', p2: 'L2', role: 'base', label: 'L' }],
    segments: [
      { from: 'A', to: 'C', role: 'given' },
      { from: 'A', to: 'B', role: 'conclusion' },
    ],
  },

  'SystemE::Construct.SystemE.sameSideL_right_of_sbtw_mem': {
    caption: 'P2: Sbtw A B C with A ∈ L and B ∉ L ⊢ SameSideL B C L.',
    points: {
      L1: { x: 0, y: 0.3, hidden: true },
      L2: { x: 4.2, y: 0.3, hidden: true },
      A: { x: 1.3, y: 0.3, labelOffset: [0, 15], role: 'given' },
      B: { x: 2.35, y: 1.35, labelOffset: [-12, -10], role: 'conclusion' },
      C: { x: 3.4, y: 2.4, labelOffset: [12, -10], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'L1', p2: 'L2', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'L1', p2: 'L2', role: 'given', label: 'L' }],
    segments: [{ from: 'A', to: 'C', role: 'given' }],
  },

  'SystemE::Construct.SystemE.not_sameSideL_of_sbtw_mem': {
    caption: 'P3: Sbtw A B C with B ∈ L ⊢ ¬ SameSideL A C L.',
    points: {
      L1: { x: 0, y: 1.1, hidden: true },
      L2: { x: 4.2, y: 1.1, hidden: true },
      B: { x: 2.1, y: 1.1, labelOffset: [13, -10], role: 'given' },
      A: { x: 1.4, y: 2.3, labelOffset: [-12, -8], role: 'conclusion' },
      C: { x: 2.8, y: -0.1, labelOffset: [12, 10], role: 'conclusion' },
    },
    halfPlanes: [
      { p1: 'L1', p2: 'L2', side: 'left', role: 'given' },
      { p1: 'L1', p2: 'L2', side: 'right', role: 'conclusion' },
    ],
    lines: [{ p1: 'L1', p2: 'L2', role: 'given', label: 'L' }],
    segments: [{ from: 'A', to: 'C', role: 'conclusion', dashed: true }],
  },

  'SystemE::Construct.SystemE.sbtw_of_inter_not_sameSideL': {
    caption: 'P4: L ≠ M meet at B, A, C ∈ M on opposite sides of L ⊢ Sbtw A B C.',
    points: {
      L1: { x: 0, y: 1.1, hidden: true },
      L2: { x: 4.2, y: 1.1, hidden: true },
      B: { x: 2.1, y: 1.1, labelOffset: [14, -9], role: 'conclusion' },
      A: { x: 1.3, y: 2.3, labelOffset: [-12, -8], role: 'given' },
      C: { x: 2.9, y: -0.1, labelOffset: [12, 10], role: 'given' },
    },
    halfPlanes: [
      { p1: 'L1', p2: 'L2', side: 'left', role: 'given' },
      { p1: 'L1', p2: 'L2', side: 'right', role: 'aux' },
    ],
    lines: [
      { p1: 'L1', p2: 'L2', role: 'given', label: 'L' },
      { p1: 'A', p2: 'C', role: 'conclusion', label: 'M' },
    ],
  },

  // === 34–37. CIRCLE RULES (C1–C4) ===
  'SystemE::Construct.SystemE.inside_of_sbtw_disk': {
    caption: 'C2: Disk convexity — A, B inside or on Γ and Sbtw A C B ⊢ Inside C Γ.',
    points: {
      O: { x: 0, y: 0, hidden: true },
      R: { x: 1.5, y: 0, hidden: true },
      A: { x: -1.2, y: 0.9, labelOffset: [-12, -10], role: 'given' },
      B: { x: 1.35, y: 0.654, labelOffset: [12, -10], role: 'given' },
      C: { x: 0.1, y: 0.77, labelOffset: [0, -14], role: 'conclusion' },
    },
    circles: [{ center: 'O', through: 'R', role: 'given' }],
    segments: [{ from: 'A', to: 'B', role: 'given' }],
    labels: [{ x: 0, y: -1.2, text: 'Γ', role: 'given' }],
  },

  'SystemE::Construct.SystemE.sbtw_of_inside_mem_circle': {
    caption: 'C1: A, B, C ∈ L with Inside A Γ and distinct B, C ∈ Γ ⊢ Sbtw B A C.',
    points: {
      O: { x: 0, y: 0, hidden: true },
      R: { x: 1.5, y: 0, hidden: true },
      B: { x: -1.35, y: 0.654, labelOffset: [-12, -12], role: 'given' },
      C: { x: 1.35, y: 0.654, labelOffset: [12, -12], role: 'given' },
      A: { x: 0.15, y: 0.654, labelOffset: [0, 15], role: 'conclusion' },
    },
    circles: [{ center: 'O', through: 'R', role: 'given' }],
    lines: [{ p1: 'B', p2: 'C', role: 'given', label: 'L' }],
    betweenBrackets: [{ from: 'B', mid: 'A', to: 'C', role: 'conclusion', offset: -26, label: 'B–A–C' }],
  },

  'SystemE::Construct.SystemE.outside_of_sbtw_not_inside': {
    caption: 'C3: A inside/on Γ, C not inside Γ, and Sbtw A C B ⊢ Outside B Γ.',
    points: {
      O: { x: 0, y: 0, hidden: true },
      R: { x: 1.35, y: 0, hidden: true },
      A: { x: -0.3, y: 0.3, labelOffset: [-12, 10], role: 'given' },
      C: { x: 1.25, y: 0.51, labelOffset: [-4, -14], role: 'given' },
      B: { x: 2.45, y: 0.67, labelOffset: [12, -8], role: 'conclusion' },
    },
    circles: [{ center: 'O', through: 'R', role: 'given' }],
    segments: [{ from: 'A', to: 'B', role: 'given' }],
    labels: [{ x: -1.05, y: -1.05, text: 'Γ', role: 'given' }],
  },

  'SystemE::Construct.SystemE.diffSideL_inter_circles_centers_line': {
    caption: 'C4: Two intersection points C ≠ D of distinct circles Γ₁, Γ₂ lie on opposite sides of line of centers L.',
    points: {
      ...TWO_CIRCLES_BASE,
      C: { x: 0, y: 1.137, labelOffset: [0, -14], role: 'conclusion' },
      D: { x: 0, y: -1.137, labelOffset: [0, 15], role: 'conclusion' },
    },
    halfPlanes: [
      { p1: 'O1', p2: 'O2', side: 'left', role: 'given' },
      { p1: 'O1', p2: 'O2', side: 'right', role: 'conclusion' },
    ],
    circles: [
      { center: 'O1', through: 'C', role: 'given' },
      { center: 'O2', through: 'C', role: 'given' },
    ],
    lines: [{ p1: 'O1', p2: 'O2', role: 'given', label: 'L' }],
  },

  // === 38–42. INTERSECTION EXISTENCE (I1–I5) ===
  'SystemE::Construct.SystemE.interLL_of_diffSideL': {
    caption: 'I1: DiffSideL A B L with A, B ∈ M ⊢ InterLL L M.',
    points: {
      L1: { x: 0, y: 1.1, hidden: true },
      L2: { x: 4.2, y: 1.1, hidden: true },
      A: { x: 1.3, y: 2.3, labelOffset: [-12, -8], role: 'given' },
      B: { x: 2.9, y: -0.1, labelOffset: [12, 10], role: 'given' },
      X: { x: 2.1, y: 1.1, label: 'L∩M', labelOffset: [20, -11], role: 'conclusion' },
    },
    halfPlanes: [
      { p1: 'L1', p2: 'L2', side: 'left', role: 'given' },
      { p1: 'L1', p2: 'L2', side: 'right', role: 'aux' },
    ],
    lines: [
      { p1: 'L1', p2: 'L2', role: 'given', label: 'L' },
      { p1: 'A', p2: 'B', role: 'given', label: 'M' },
    ],
  },

  'SystemE::Construct.SystemE.interLC_of_inside': {
    caption: 'I3: Line L through an interior point A of Γ intersects Γ in two distinct points.',
    points: {
      O: { x: 0, y: 0, hidden: true },
      R: { x: 1.5, y: 0, hidden: true },
      A: { x: 0.2, y: 0.55, labelOffset: [0, 15], role: 'given' },
      P: { x: -1.395, y: 0.55, label: '', role: 'conclusion' },
      Q: { x: 1.395, y: 0.55, label: '', role: 'conclusion' },
    },
    circles: [{ center: 'O', through: 'R', role: 'given' }],
    lines: [{ p1: 'P', p2: 'Q', role: 'given', label: 'L' }],
    labels: [{ x: 0, y: -1.2, text: 'Γ', role: 'given' }],
  },

  'SystemE::Construct.SystemE.interLC_of_diffSideL_disk': {
    caption: 'I2: Line L separating two points A, B of the closed disk Γ intersects Γ.',
    points: {
      O: { x: 0, y: 0, hidden: true },
      R: { x: 1.5, y: 0, hidden: true },
      A: { x: -0.4, y: 1.0, labelOffset: [-12, -8], role: 'given' },
      B: { x: 0.4, y: -0.95, labelOffset: [12, 10], role: 'given' },
      P: { x: -1.49, y: 0.15, label: '', role: 'conclusion' },
      Q: { x: 1.49, y: 0.15, label: '', role: 'conclusion' },
    },
    halfPlanes: [
      { p1: 'P', p2: 'Q', side: 'left', role: 'given' },
      { p1: 'P', p2: 'Q', side: 'right', role: 'aux' },
    ],
    circles: [{ center: 'O', through: 'R', role: 'given' }],
    lines: [{ p1: 'P', p2: 'Q', role: 'given', label: 'L' }],
  },

  'SystemE::Construct.SystemE.interCC_of_mem_inside_outside': {
    caption: 'I4: A ∈ Γ₁ inside Γ₂ and B (in/on Γ₁) outside Γ₂ ⊢ InterCC Γ₁ Γ₂.',
    points: {
      O1: { x: -0.9, y: 0, label: 'Γ₁', labelOffset: [-26, 0], role: 'base' },
      O2: { x: 0.9, y: 0, label: 'Γ₂', labelOffset: [26, 0], role: 'base' },
      A: { x: 0.55, y: 0.0, labelOffset: [0, 15], role: 'given' },
      B: { x: -2.15, y: 0.73, labelOffset: [-12, -10], role: 'given' },
      P: { x: 0, y: 1.137, label: '', role: 'conclusion' },
      Q: { x: 0, y: -1.137, label: '', role: 'conclusion' },
    },
    circles: [
      { center: 'O1', through: 'A', role: 'given' },
      { center: 'O2', through: 'P', role: 'given' },
    ],
  },

  'SystemE::Construct.SystemE.interCC_of_mutually_inside': {
    caption: 'I5: A ∈ Γ₁ inside Γ₂ and B ∈ Γ₂ inside Γ₁ ⊢ InterCC Γ₁ Γ₂.',
    points: {
      O1: { x: -0.9, y: 0, label: 'Γ₁', labelOffset: [-26, 0], role: 'base' },
      O2: { x: 0.9, y: 0, label: 'Γ₂', labelOffset: [26, 0], role: 'base' },
      A: { x: 0.55, y: 0.0, labelOffset: [12, 12], role: 'given' },
      B: { x: -0.55, y: 0.0, labelOffset: [-12, 12], role: 'given' },
      P: { x: 0, y: 1.137, label: '', role: 'conclusion' },
      Q: { x: 0, y: -1.137, label: '', role: 'conclusion' },
    },
    circles: [
      { center: 'O1', through: 'A', role: 'given' },
      { center: 'O2', through: 'B', role: 'given' },
    ],
  },

  // === 43–46. METRIC SEGMENT & CIRCLE RULES (DS1–DS4) ===
  'SystemE::Construct.SystemE.dist_add_of_sbtw': {
    caption: 'DS1: Sbtw A B C ⊢ dist A B + dist B C = dist A C.',
    points: {
      A: { x: 0.0, y: 0.0, labelOffset: [0, 16] },
      B: { x: 1.7, y: 0.0, labelOffset: [0, 16], role: 'given' },
      C: { x: 4.2, y: 0.0, labelOffset: [0, 16] },
    },
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', label: 'AB' },
      { from: 'B', to: 'C', role: 'conclusion', label: 'BC' },
    ],
    betweenBrackets: [{ from: 'A', mid: 'B', to: 'C', role: 'conclusion', offset: -28, label: 'AB + BC = AC' }],
  },

  'SystemE::Construct.SystemE.circle_eq_of_center_dist_eq': {
    caption: 'DS2: Concentric circles Γ₁, Γ₂ centered at A with AB = AC are equal (Γ₁ = Γ₂).',
    points: {
      A: { x: 0, y: 0, labelOffset: [-12, 10], role: 'given' },
      B: { x: 1.5, y: 0, labelOffset: [13, 0], role: 'given' },
      C: { x: 0.65, y: 1.35, labelOffset: [10, -12], role: 'given' },
    },
    circles: [{ center: 'A', through: 'B', role: 'conclusion' }],
    segments: [
      { from: 'A', to: 'B', role: 'given', ticks: 1 },
      { from: 'A', to: 'C', role: 'given', ticks: 1 },
    ],
    labels: [{ x: -1.25, y: 1.25, text: 'Γ₁ = Γ₂', role: 'conclusion' }],
  },

  'SystemE::Construct.SystemE.dist_eq_iff_mem_circle': {
    caption: 'DS3: With B ∈ Γ, dist O C = dist O B ↔ C ∈ Γ.',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 10], role: 'given' },
      B: { x: 1.5, y: 0, labelOffset: [13, 0], role: 'given' },
      C: { x: 0.75, y: 1.3, labelOffset: [11, -11], role: 'conclusion' },
    },
    circles: [{ center: 'O', through: 'B', role: 'given' }],
    segments: [
      { from: 'O', to: 'B', role: 'given', ticks: 1, label: 'r' },
      { from: 'O', to: 'C', role: 'conclusion', ticks: 1, dashed: true, label: 'r' },
    ],
  },

  'SystemE::Construct.SystemE.dist_lt_iff_inside': {
    caption: 'DS4: With B ∈ Γ, dist O C < dist O B ↔ Inside C Γ.',
    points: {
      O: { x: 0, y: 0, labelOffset: [-12, 10], role: 'given' },
      B: { x: 1.5, y: 0, labelOffset: [13, 0], role: 'given' },
      C: { x: 0.65, y: 0.65, labelOffset: [11, -10], role: 'conclusion' },
    },
    circles: [{ center: 'O', through: 'B', role: 'given' }],
    segments: [
      { from: 'O', to: 'B', role: 'given', label: 'r' },
      { from: 'O', to: 'C', role: 'conclusion', dashed: true, label: '< r' },
    ],
  },

  // === 47–51. ANGLE METRIC RULES (DA1–DA5) ===
  'SystemE::Construct.SystemE.angle_eq_zero_iff_mem_not_sbtw': {
    caption: 'DA1: With A, B ∈ L, (C ∈ L ∧ ¬ Sbtw B A C) ↔ ∠BAC = 0.',
    points: {
      A: { x: 0.3, y: 0.0, labelOffset: [0, 16], role: 'given' },
      B: { x: 2.2, y: 0.0, labelOffset: [0, 16], role: 'given' },
      C: { x: 3.9, y: 0.0, labelOffset: [0, 16], role: 'conclusion' },
    },
    lines: [{ p1: 'A', p2: 'B', role: 'given', label: 'L' }],
    rays: [{ from: 'A', through: 'C', role: 'conclusion' }],
    labels: [{ x: 2.1, y: 0.7, text: '∠BAC = 0', role: 'conclusion' }],
  },

  'SystemE::Construct.SystemE.angle_add_iff_sameSideL': {
    caption: 'DA2: ∠BAC = ∠BAD + ∠DAC ↔ D lies in the interior of ∠BAC (SameSideL B D M ∧ C D L).',
    points: {
      A: { x: 0.3, y: 0.3, labelOffset: [-14, 10], role: 'given' },
      B: { x: 3.8, y: 0.3, labelOffset: [12, 10] },
      C: { x: 2.1, y: 2.6, labelOffset: [0, -14] },
      D: { x: 3.1, y: 1.75, labelOffset: [12, -8], role: 'conclusion' },
    },
    lines: [
      { p1: 'A', p2: 'B', role: 'given', label: 'L' },
      { p1: 'A', p2: 'C', role: 'given', label: 'M' },
    ],
    rays: [{ from: 'A', through: 'D', role: 'conclusion' }],
    angles: [
      { a: 'B', vertex: 'A', c: 'D', role: 'conclusion', arcs: 1, radius: 24, label: 'α' },
      { a: 'D', vertex: 'A', c: 'C', role: 'conclusion', arcs: 2, radius: 20, label: 'β' },
    ],
  },

  'SystemE::Construct.SystemE.angle_eq_supp_iff_right': {
    caption: 'DA3: With Sbtw A C B and D ∉ L, ∠ACD = ∠DCB ↔ ∠ACD = 90°.',
    points: {
      A: { x: 0.2, y: 0.2, labelOffset: [0, 15] },
      C: { x: 2.1, y: 0.2, labelOffset: [0, 16], role: 'given' },
      B: { x: 4.0, y: 0.2, labelOffset: [0, 15] },
      D: { x: 2.1, y: 2.3, labelOffset: [12, -8], role: 'given' },
    },
    lines: [{ p1: 'A', p2: 'B', role: 'given', label: 'L' }],
    segments: [{ from: 'C', to: 'D', role: 'conclusion' }],
    angles: [
      { a: 'A', vertex: 'C', c: 'D', role: 'conclusion', rightAngle: true, radius: 13 },
      { a: 'D', vertex: 'C', c: 'B', role: 'conclusion', rightAngle: true, radius: 13 },
    ],
  },

  'SystemE::Construct.SystemE.angle_eq_of_same_rays': {
    caption: 'DA4: Angles ∠BAC and ∠EAF sharing the same two rays from A are equal.',
    points: {
      A: { x: 0.2, y: 0.2, labelOffset: [-13, 11], role: 'given' },
      B: { x: 2.0, y: 0.2, labelOffset: [0, 15], role: 'given' },
      E: { x: 3.8, y: 0.2, labelOffset: [0, 15] },
      C: { x: 1.5, y: 1.4, labelOffset: [-13, -8], role: 'given' },
      F: { x: 2.8, y: 2.6, labelOffset: [12, -10] },
    },
    lines: [
      { p1: 'A', p2: 'E', role: 'given', label: 'L' },
      { p1: 'A', p2: 'F', role: 'given', label: 'M' },
    ],
    angles: [
      { a: 'B', vertex: 'A', c: 'C', role: 'given', radius: 22, label: 'θ' },
      { a: 'E', vertex: 'A', c: 'F', role: 'conclusion', radius: 33, label: 'θ' },
    ],
  },

  'SystemE::Construct.SystemE.interLL_sameSideL_of_angle_sum_lt_180': {
    caption: "DA5 (Euclid's Parallel Postulate): ∠ABC + ∠BCD < 180° on the A/D side of M ⊢ L meets N at E on that side.",
    points: {
      B: { x: 0.6, y: 2.1, labelOffset: [-12, -10], role: 'given' },
      C: { x: 0.6, y: 0.3, labelOffset: [-12, 12], role: 'given' },
      A: { x: 2.3, y: 1.75, labelOffset: [0, -14], role: 'given' },
      D: { x: 2.3, y: 0.65, labelOffset: [0, 15], role: 'given' },
      E: { x: 4.97, y: 1.2, labelOffset: [12, -10], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'C', p2: 'B', side: 'right', role: 'conclusion' }],
    lines: [
      { p1: 'B', p2: 'C', role: 'given', label: 'M' },
      { p1: 'B', p2: 'E', role: 'given', label: 'L' },
      { p1: 'C', p2: 'E', role: 'given', label: 'N' },
    ],
    angles: [
      { a: 'A', vertex: 'B', c: 'C', role: 'given', radius: 19, label: 'α' },
      { a: 'B', vertex: 'C', c: 'D', role: 'given', radius: 19, label: 'β' },
    ],
    labels: [{ x: 2.3, y: 1.2, text: 'α + β < 180°', role: 'given' }],
  },

  // === 52–53. AREA RULES (DR1–DR2) ===
  'SystemE::Construct.SystemE.areaOfTriangle_eq_zero_iff_mem_line': {
    caption: 'DR1: With distinct A, B ∈ L, AreaOfTriangle A B C = 0 ↔ C ∈ L.',
    points: {
      A: { x: 0.5, y: 0.3, labelOffset: [0, 15], role: 'given' },
      B: { x: 2.4, y: 1.0, labelOffset: [0, 15], role: 'given' },
      C: { x: 3.9, y: 1.55, labelOffset: [0, -14], role: 'conclusion' },
    },
    lines: [{ p1: 'A', p2: 'B', role: 'given', label: 'L' }],
    labels: [{ x: 1.4, y: 1.6, text: '△ABC = 0 ↔ C ∈ L', role: 'conclusion' }],
  },

  'SystemE::Construct.SystemE.sbtw_iff_areaOfTriangle_add': {
    caption: 'DR2: Distinct A, B, C ∈ L and D ∉ L: Sbtw A C B ↔ △ACD + △DCB = △ADB.',
    points: {
      A: { x: 0.0, y: 0.0, labelOffset: [-12, 11] },
      C: { x: 1.7, y: 0.0, labelOffset: [0, 15], role: 'conclusion' },
      B: { x: 4.0, y: 0.0, labelOffset: [12, 11] },
      D: { x: 2.1, y: 2.4, labelOffset: [0, -14] },
    },
    polygons: [
      { vertices: ['A', 'C', 'D'], role: 'given', opacity: 0.8 },
      { vertices: ['C', 'B', 'D'], role: 'conclusion', opacity: 0.8 },
    ],
    lines: [{ p1: 'A', p2: 'B', role: 'given', label: 'L' }],
    segments: [
      { from: 'A', to: 'D', role: 'base' },
      { from: 'B', to: 'D', role: 'base' },
      { from: 'C', to: 'D', role: 'conclusion', dashed: true },
    ],
  },

  // === 54–63. CONSTRUCTION POINTS (CP1–CP9) ===
  'SystemE::Construct.SystemE.exists_point_ne': {
    caption: 'CP1: Given point B, ∃ point A ≠ B.',
    points: {
      B: { x: 1.0, y: 0.8, labelOffset: [-12, 10], role: 'given' },
      A: { x: 3.2, y: 1.4, labelOffset: [12, -10], role: 'conclusion' },
    },
    segments: [{ from: 'B', to: 'A', role: 'conclusion', dashed: true, label: 'A ≠ B' }],
  },

  'SystemE::Construct.SystemE.exists_point_on_line': {
    caption: 'CP2: Every line L contains at least one point A ∈ L.',
    points: {
      L1: { x: 0.2, y: 0.4, hidden: true },
      L2: { x: 4.0, y: 1.6, hidden: true },
      A: { x: 2.1, y: 1.0, labelOffset: [0, -15], role: 'conclusion' },
    },
    lines: [{ p1: 'L1', p2: 'L2', role: 'given', label: 'L' }],
  },

  'SystemE::Construct.SystemE.exists_point_on_line_ne': {
    caption: 'CP2ne: Every line L contains a point A ∈ L distinct from B.',
    points: {
      L1: { x: 0.2, y: 0.4, hidden: true },
      L2: { x: 4.0, y: 1.6, hidden: true },
      B: { x: 1.3, y: 0.747, labelOffset: [0, 16], role: 'given' },
      A: { x: 2.9, y: 1.253, labelOffset: [0, -15], role: 'conclusion' },
    },
    lines: [{ p1: 'L1', p2: 'L2', role: 'given', label: 'L' }],
  },

  'SystemE::Construct.SystemE.exists_point_sbtw_on_line': {
    caption: 'CP3: Given distinct B, C ∈ L, ∃ A ∈ L with Sbtw B A C.',
    points: {
      B: { x: 0.5, y: 0.4, labelOffset: [0, 15], role: 'given' },
      A: { x: 2.1, y: 1.0, labelOffset: [0, -15], role: 'conclusion' },
      C: { x: 3.7, y: 1.6, labelOffset: [0, 15], role: 'given' },
    },
    lines: [{ p1: 'B', p2: 'C', role: 'given', label: 'L' }],
  },

  'SystemE::Construct.SystemE.exists_point_beyond_on_line': {
    caption: 'CP4: Given distinct B, C ∈ L, ∃ A ∈ L beyond C (Sbtw B C A).',
    points: {
      B: { x: 0.4, y: 0.4, labelOffset: [0, 15], role: 'given' },
      C: { x: 2.1, y: 1.0, labelOffset: [0, 15], role: 'given' },
      A: { x: 3.8, y: 1.6, labelOffset: [0, -15], role: 'conclusion' },
    },
    lines: [{ p1: 'B', p2: 'C', role: 'given', label: 'L' }],
  },

  'SystemE::Construct.SystemE.exists_point_sameSideL': {
    caption: 'CP5: Given B ∉ L, ∃ A on the same side of L as B.',
    points: {
      L1: { x: 0, y: 0.2, hidden: true },
      L2: { x: 4.2, y: 0.2, hidden: true },
      B: { x: 1.4, y: 1.7, labelOffset: [-12, -10], role: 'given' },
      A: { x: 2.9, y: 1.6, labelOffset: [12, -10], role: 'conclusion' },
    },
    halfPlanes: [{ p1: 'L1', p2: 'L2', side: 'left', role: 'conclusion' }],
    lines: [{ p1: 'L1', p2: 'L2', role: 'given', label: 'L' }],
  },

  'SystemE::Construct.SystemE.exists_point_diffSideL': {
    caption: 'CP6: Given B ∉ L, ∃ A on the opposite side of L from B.',
    points: {
      L1: { x: 0, y: 1.1, hidden: true },
      L2: { x: 4.2, y: 1.1, hidden: true },
      B: { x: 1.5, y: 2.2, labelOffset: [-12, -8], role: 'given' },
      A: { x: 2.7, y: 0.0, labelOffset: [12, 10], role: 'conclusion' },
    },
    halfPlanes: [
      { p1: 'L1', p2: 'L2', side: 'left', role: 'given' },
      { p1: 'L1', p2: 'L2', side: 'right', role: 'conclusion' },
    ],
    lines: [{ p1: 'L1', p2: 'L2', role: 'given', label: 'L' }],
  },

  'SystemE::Construct.SystemE.exists_point_on_circle': {
    caption: 'CP7: Every circle Γ contains a point A ∈ Γ.',
    points: {
      O: { x: 0, y: 0, hidden: true },
      A: { x: 1.25, y: 0.83, labelOffset: [12, -10], role: 'conclusion' },
    },
    circles: [{ center: 'O', through: 'A', role: 'given' }],
    labels: [{ x: -1.15, y: 1.15, text: 'Γ', role: 'given' }],
  },

  'SystemE::Construct.SystemE.exists_point_inside_circle': {
    caption: 'CP8: Every circle Γ contains an interior point A (Inside A Γ).',
    points: {
      O: { x: 0, y: 0, hidden: true },
      R: { x: 1.5, y: 0, hidden: true },
      A: { x: 0.45, y: 0.35, labelOffset: [11, -10], role: 'conclusion' },
    },
    circles: [{ center: 'O', through: 'R', role: 'given' }],
    labels: [{ x: -1.15, y: 1.15, text: 'Γ', role: 'given' }],
  },

  'SystemE::Construct.SystemE.exists_point_outside_circle': {
    caption: 'CP9: Every circle Γ has an exterior point A (Outside A Γ).',
    points: {
      O: { x: 0, y: 0, hidden: true },
      R: { x: 1.25, y: 0, hidden: true },
      A: { x: 2.1, y: 0.7, labelOffset: [12, -8], role: 'conclusion' },
    },
    circles: [{ center: 'O', through: 'R', role: 'given' }],
    labels: [{ x: -1.05, y: 1.05, text: 'Γ', role: 'given' }],
  },

  // === 64–65. LINE & CIRCLE CONSTRUCTIONS (LC1–LC2) ===
  'SystemE::Construct.SystemE.exists_line_through': {
    caption: 'LC1: Through any two distinct points A ≠ B, ∃ line L containing A and B.',
    points: {
      A: { x: 0.7, y: 0.5, labelOffset: [0, 15], role: 'given' },
      B: { x: 3.4, y: 1.7, labelOffset: [0, 15], role: 'given' },
    },
    lines: [{ p1: 'A', p2: 'B', role: 'conclusion', label: 'L' }],
  },

  'SystemE::Construct.SystemE.exists_circle_center_through': {
    caption: 'LC2: Given A ≠ B, ∃ circle Γ with center A passing through B.',
    points: {
      A: { x: 0, y: 0, labelOffset: [-12, 10], role: 'given' },
      B: { x: 1.4, y: 0.5, labelOffset: [13, -8], role: 'given' },
    },
    circles: [{ center: 'A', through: 'B', role: 'conclusion' }],
    segments: [{ from: 'A', to: 'B', role: 'aux', dashed: true }],
    labels: [{ x: -1.2, y: 1.2, text: 'Γ', role: 'conclusion' }],
  },

  // === 66–74. INTERSECTION CONSTRUCTIONS (CI1–CI9) ===
  'SystemE::Construct.SystemE.exists_inter_line_line': {
    caption: 'CI1: InterLL L M ⊢ ∃ A ∈ L ∩ M.',
    points: {
      L1: { x: 0.2, y: 0.2, hidden: true },
      L2: { x: 4.0, y: 2.2, hidden: true },
      M1: { x: 0.3, y: 2.2, hidden: true },
      M2: { x: 3.9, y: 0.2, hidden: true },
      A: { x: 2.1, y: 1.2, labelOffset: [0, -15], role: 'conclusion' },
    },
    lines: [
      { p1: 'L1', p2: 'L2', role: 'given', label: 'L' },
      { p1: 'M1', p2: 'M2', role: 'given', label: 'M' },
    ],
  },

  'SystemE::Construct.SystemE.exists_inter_line_circle': {
    caption: 'CI2: InterLC L Γ ⊢ ∃ A ∈ Γ ∩ L.',
    points: {
      O: { x: 0, y: 0, hidden: true },
      R: { x: 1.5, y: 0, hidden: true },
      A: { x: 1.35, y: 0.654, labelOffset: [12, -12], role: 'conclusion' },
      Q: { x: -1.35, y: 0.654, hidden: true },
    },
    circles: [{ center: 'O', through: 'R', role: 'given' }],
    lines: [{ p1: 'Q', p2: 'A', role: 'given', label: 'L' }],
  },

  'SystemE::Construct.SystemE.exists_two_inter_line_circle': {
    caption: 'CI3: InterLC L Γ ⊢ ∃ distinct A ≠ B with A, B ∈ Γ ∩ L.',
    points: {
      O: { x: 0, y: 0, hidden: true },
      R: { x: 1.5, y: 0, hidden: true },
      A: { x: -1.35, y: 0.654, labelOffset: [-12, -12], role: 'conclusion' },
      B: { x: 1.35, y: 0.654, labelOffset: [12, -12], role: 'conclusion' },
    },
    circles: [{ center: 'O', through: 'R', role: 'given' }],
    lines: [{ p1: 'A', p2: 'B', role: 'given', label: 'L' }],
  },

  'SystemE::Construct.SystemE.exists_inter_line_circle_sbtw': {
    caption: 'CI4: Line L through interior B and exterior C meets Γ at A with Sbtw B A C.',
    points: {
      O: { x: 0, y: 0, hidden: true },
      R: { x: 1.4, y: 0, hidden: true },
      B: { x: -0.25, y: 0.35, labelOffset: [-12, 12], role: 'given' },
      A: { x: 1.356, y: 0.35, labelOffset: [11, -13], role: 'conclusion' },
      C: { x: 2.55, y: 0.35, labelOffset: [12, 12], role: 'given' },
    },
    circles: [{ center: 'O', through: 'R', role: 'given' }],
    lines: [{ p1: 'B', p2: 'C', role: 'given', label: 'L' }],
    betweenBrackets: [{ from: 'B', mid: 'A', to: 'C', role: 'conclusion', offset: 28, label: 'B–A–C' }],
  },

  'SystemE::Construct.SystemE.exists_inter_line_circle_beyond': {
    caption: 'CI5: Line L through interior B and C ≠ B meets Γ at A with Sbtw A B C (extending CB past B).',
    points: {
      O: { x: 0, y: 0, hidden: true },
      R: { x: 1.4, y: 0, hidden: true },
      A: { x: -1.356, y: 0.35, labelOffset: [-12, -12], role: 'conclusion' },
      B: { x: 0.1, y: 0.35, labelOffset: [0, 15], role: 'given' },
      C: { x: 2.3, y: 0.35, labelOffset: [12, 12], role: 'given' },
    },
    circles: [{ center: 'O', through: 'R', role: 'given' }],
    lines: [{ p1: 'A', p2: 'C', role: 'given', label: 'L' }],
    betweenBrackets: [{ from: 'A', mid: 'B', to: 'C', role: 'conclusion', offset: -28, label: 'A–B–C' }],
  },

  'SystemE::Construct.SystemE.exists_point_inter_circle_circle': {
    caption: 'CI6: InterCC Γ₁ Γ₂ ⊢ ∃ A ∈ Γ₁ ∩ Γ₂.',
    points: {
      ...TWO_CIRCLES_BASE,
      A: { x: 0, y: 1.137, labelOffset: [0, -14], role: 'conclusion' },
    },
    circles: [
      { center: 'O1', through: 'A', role: 'given' },
      { center: 'O2', through: 'A', role: 'given' },
    ],
  },

  'SystemE::Construct.SystemE.exists_two_inter_circle_circle': {
    caption: 'CI7: InterCC Γ₁ Γ₂ ⊢ ∃ distinct A ≠ B ∈ Γ₁ ∩ Γ₂.',
    points: {
      ...TWO_CIRCLES_BASE,
      A: { x: 0, y: 1.137, labelOffset: [0, -14], role: 'conclusion' },
      B: { x: 0, y: -1.137, labelOffset: [0, 15], role: 'conclusion' },
    },
    circles: [
      { center: 'O1', through: 'A', role: 'given' },
      { center: 'O2', through: 'A', role: 'given' },
    ],
  },

  'SystemE::Construct.SystemE.exists_inter_circle_circle_sameSideL': {
    caption: 'CI8: Distinct intersecting circles Γ₁, Γ₂ meet at A on the SAME side of center-line L as B.',
    points: {
      ...TWO_CIRCLES_BASE,
      A: { x: 0, y: 1.137, labelOffset: [0, -14], role: 'conclusion' },
      B: { x: 1.9, y: 1.35, labelOffset: [12, -10], role: 'given' },
    },
    halfPlanes: [{ p1: 'O1', p2: 'O2', side: 'left', role: 'conclusion' }],
    circles: [
      { center: 'O1', through: 'A', role: 'given' },
      { center: 'O2', through: 'A', role: 'given' },
    ],
    lines: [{ p1: 'O1', p2: 'O2', role: 'given', label: 'L' }],
  },

  'SystemE::Construct.SystemE.exists_inter_circle_circle_diffSideL': {
    caption: 'CI9: Distinct intersecting circles Γ₁, Γ₂ meet at A on the OPPOSITE side of center-line L from B.',
    points: {
      ...TWO_CIRCLES_BASE,
      A: { x: 0, y: -1.137, labelOffset: [0, 15], role: 'conclusion' },
      B: { x: 1.9, y: 1.35, labelOffset: [12, -10], role: 'given' },
    },
    halfPlanes: [
      { p1: 'O1', p2: 'O2', side: 'left', role: 'given' },
      { p1: 'O1', p2: 'O2', side: 'right', role: 'conclusion' },
    ],
    circles: [
      { center: 'O1', through: 'A', role: 'given' },
      { center: 'O2', through: 'A', role: 'given' },
    ],
    lines: [{ p1: 'O1', p2: 'O2', role: 'given', label: 'L' }],
  },

  // === 75. SUPERPOSITION PRINCIPLE (SP) ===
  'SystemE::Construct.SystemE.exists_congruent_triangle_on_ray_sameSideL': {
    caption: 'SP: Copy △ABC onto ray D→G with Z on the H-side of D—G so △DYZ ≅ △ABC.',
    points: {
      A: { x: 0.0, y: 0.2, labelOffset: [-12, 10], role: 'given' },
      B: { x: 1.6, y: 0.2, labelOffset: [10, 12], role: 'given' },
      C: { x: 0.5, y: 1.8, labelOffset: [0, -14], role: 'given' },
      D: { x: 2.8, y: 0.2, labelOffset: [-10, 13], role: 'given' },
      Y: { x: 4.4, y: 0.2, labelOffset: [0, 15], role: 'conclusion' },
      G: { x: 5.2, y: 0.2, labelOffset: [10, 13], role: 'given' },
      Z: { x: 3.3, y: 1.8, labelOffset: [0, -14], role: 'conclusion' },
      H: { x: 4.8, y: 1.65, labelOffset: [12, -8], role: 'given' },
    },
    polygons: [
      { vertices: ['A', 'B', 'C'], role: 'given', opacity: 0.8 },
      { vertices: ['D', 'Y', 'Z'], role: 'conclusion', opacity: 0.9 },
    ],
    rays: [{ from: 'D', through: 'G', role: 'given' }],
    segments: [
      { from: 'A', to: 'B', role: 'given', ticks: 1 },
      { from: 'B', to: 'C', role: 'given', ticks: 2 },
      { from: 'C', to: 'A', role: 'given', ticks: 3 },
      { from: 'D', to: 'Y', role: 'conclusion', ticks: 1 },
      { from: 'Y', to: 'Z', role: 'conclusion', ticks: 2 },
      { from: 'Z', to: 'D', role: 'conclusion', ticks: 3 },
    ],
  },
};

// Verify 100% 1-to-1 coverage of all 75 public declarations in SystemE.lean
const indexPath = path.join(root, 'src', 'data', 'theorems.json');
const indexData = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
const publicSystemEIds = indexData.theorems
  .filter((t) => t.fileId === 'SystemE' && !t.isPrivate)
  .map((t) => t.id);

const missing = publicSystemEIds.filter((id) => !diagrams[id]);
const extra = Object.keys(diagrams).filter((id) => !publicSystemEIds.includes(id));

if (missing.length > 0 || extra.length > 0) {
  console.error('SystemE diagram coverage mismatch!', { missing, extra });
  process.exit(1);
}

const outPath = path.join(root, 'src', 'data', 'diagrams', 'systemE.json');
fs.writeFileSync(outPath, JSON.stringify(diagrams, null, 2) + '\n', 'utf8');
console.log(
  `Wrote ${Object.keys(diagrams).length} SystemE SVG specs (100% of ${publicSystemEIds.length} public declarations) -> src/data/diagrams/systemE.json`
);
