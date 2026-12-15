import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');

const existingPath = path.join(root, 'src', 'data', 'diagrams', 'basicTheorems.json');
const existing = JSON.parse(fs.readFileSync(existingPath, 'utf8'));

// Parallelogram A=(0,0), B=(3.0,0), C=(3.9,2.0), D=(0.9,2.0) — CCW!
// Center E = (1.95, 1.0)
const PGRAM_PTS = {
  A: { x: 0.0, y: 0.0, labelOffset: [-13, 10] },
  B: { x: 3.0, y: 0.0, labelOffset: [13, 10] },
  C: { x: 3.9, y: 2.0, labelOffset: [13, -10] },
  D: { x: 0.9, y: 2.0, labelOffset: [-13, -10] },
};

// Rhombus A=(0,1.2), B=(2.0,0), C=(4.0,1.2), D=(2.0,2.4), center M=(2.0,1.2)
const RHOMBUS_PTS = {
  A: { x: 0.0, y: 1.2, labelOffset: [-14, 0] },
  B: { x: 2.0, y: 0.0, labelOffset: [0, 15] },
  C: { x: 4.0, y: 1.2, labelOffset: [14, 0] },
  D: { x: 2.0, y: 2.4, labelOffset: [0, -14] },
  M: { x: 2.0, y: 1.2, hidden: true },
};

// Two similar triangles: large △ABC (left) and scaled △DEF (right)
const SIM_PTS = {
  A: { x: 0.8, y: 2.3, labelOffset: [0, -13] },
  B: { x: 0.0, y: 0.0, labelOffset: [-12, 10] },
  C: { x: 2.3, y: 0.2, labelOffset: [12, 10] },
  D: { x: 3.85, y: 1.65, labelOffset: [0, -13] },
  E: { x: 3.3, y: 0.1, labelOffset: [-12, 10] },
  F: { x: 4.85, y: 0.23, labelOffset: [12, 10] },
};

const additions = {
  'BasicTheorems::angs_at_a_pt': {
    caption: 'R02: ∠ABC + reflex∠ABC = 360° around vertex B.',
    points: {
      B: { x: 1.6, y: 1.0, labelOffset: [-14, 10], role: 'given' },
      A: { x: 3.6, y: 1.0, labelOffset: [13, 0] },
      C: { x: 2.6, y: 2.5, labelOffset: [10, -10] },
    },
    segments: [
      { from: 'B', to: 'A', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
    ],
    circles: [{ center: 'B', radius: 0.65, role: 'conclusion', dashed: true }],
    angles: [{ a: 'A', vertex: 'B', c: 'C', role: 'given', radius: 22, label: 'θ' }],
    labels: [{ x: 0.5, y: 0.3, text: '360° − θ', role: 'conclusion' }],
  },

  'BasicTheorems::Parallel.corr_angs_of_sameRay': {
    caption: 'Helper for R04: AB ∥ CD, SameRay (A−B) (D−C), Sbtw B C E ⊢ ∠ABC = ∠DCE.',
    points: {
      A: { x: 0.2, y: 2.0, labelOffset: [-12, -10] },
      B: { x: 2.4, y: 2.0, labelOffset: [12, -10] },
      D: { x: 0.6, y: 0.7, labelOffset: [-12, -10] },
      C: { x: 2.8, y: 0.7, labelOffset: [13, -8] },
      E: { x: 3.1, y: -0.275, labelOffset: [13, 6] },
    },
    lines: [{ p1: 'B', p2: 'E', role: 'base' }],
    segments: [
      { from: 'B', to: 'A', role: 'given', arrow: true, parallelMarks: 1 },
      { from: 'C', to: 'D', role: 'given', arrow: true, parallelMarks: 1 },
    ],
    angles: [
      { a: 'A', vertex: 'B', c: 'C', role: 'conclusion', arcs: 1, radius: 20 },
      { a: 'D', vertex: 'C', c: 'E', role: 'conclusion', arcs: 1, radius: 20 },
    ],
  },

  'BasicTheorems::side_opp_equal_angs': {
    caption: 'R14: ∠ABC = ∠ACB (≠ 0) (blue) ⊢ dist A B = dist A C (emerald).',
    points: {
      A: { x: 1.8, y: 2.6, labelOffset: [0, -14] },
      B: { x: 0.3, y: 0.0, labelOffset: [-13, 10] },
      C: { x: 3.3, y: 0.0, labelOffset: [13, 10] },
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'base' }],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', ticks: 2 },
      { from: 'A', to: 'C', role: 'conclusion', ticks: 2 },
      { from: 'B', to: 'C', role: 'base' },
    ],
    angles: [
      { a: 'A', vertex: 'B', c: 'C', role: 'given', arcs: 1, radius: 22 },
      { a: 'A', vertex: 'C', c: 'B', role: 'given', arcs: 1, radius: 22 },
    ],
  },

  'BasicTheorems::prop_of_equil_tri': {
    caption: 'R15a: Equilateral △ABC (blue ticks) ⊢ all three interior angles equal 60° (emerald).',
    points: {
      A: { x: 1.8, y: 2.598, labelOffset: [0, -14] },
      B: { x: 0.3, y: 0.0, labelOffset: [-13, 10] },
      C: { x: 3.3, y: 0.0, labelOffset: [13, 10] },
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'base' }],
    segments: [
      { from: 'A', to: 'B', role: 'given', ticks: 1 },
      { from: 'B', to: 'C', role: 'given', ticks: 1 },
      { from: 'C', to: 'A', role: 'given', ticks: 1 },
    ],
    angles: [
      { a: 'B', vertex: 'A', c: 'C', role: 'conclusion', radius: 20, label: '60°' },
      { a: 'A', vertex: 'B', c: 'C', role: 'conclusion', radius: 20, label: '60°' },
      { a: 'B', vertex: 'C', c: 'A', role: 'conclusion', radius: 20, label: '60°' },
    ],
  },

  'BasicTheorems::cond_of_equil_tri': {
    caption: 'R15b: ∠ABC = 60° & ∠BCA = 60° (blue) ⊢ IsEquilateral A B C (emerald).',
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
    angles: [
      { a: 'A', vertex: 'B', c: 'C', role: 'given', radius: 20, label: '60°' },
      { a: 'B', vertex: 'C', c: 'A', role: 'given', radius: 20, label: '60°' },
    ],
  },

  'BasicTheorems::law_of_sines': {
    caption: 'Law of Sines: AB · sin(∠ABC) = CA · sin(∠BCA).',
    points: {
      A: { x: 1.5, y: 2.4, labelOffset: [0, -14] },
      B: { x: 0.0, y: 0.0, labelOffset: [-13, 10] },
      C: { x: 3.8, y: 0.0, labelOffset: [13, 10] },
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'base' }],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', label: 'c' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'conclusion', label: 'b' },
    ],
    angles: [
      { a: 'A', vertex: 'B', c: 'C', role: 'given', radius: 22, label: 'B' },
      { a: 'B', vertex: 'C', c: 'A', role: 'given', radius: 22, label: 'C' },
    ],
    labels: [{ x: 1.9, y: -0.55, text: 'c·sin B = b·sin C', role: 'conclusion' }],
  },

  'BasicTheorems::cong_ASA': {
    caption: 'R21 (ASA): ∠ABC = ∠DEF, ∠BCA = ∠EFD, BC = EF ⊢ △ABC ≅ △DEF.',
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
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'given', ticks: 1 },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'D', to: 'E', role: 'base' },
      { from: 'E', to: 'F', role: 'given', ticks: 1 },
      { from: 'F', to: 'D', role: 'base' },
    ],
    angles: [
      { a: 'A', vertex: 'B', c: 'C', role: 'given', arcs: 1, radius: 18 },
      { a: 'B', vertex: 'C', c: 'A', role: 'given', arcs: 2, radius: 16 },
      { a: 'D', vertex: 'E', c: 'F', role: 'given', arcs: 1, radius: 18 },
      { a: 'E', vertex: 'F', c: 'D', role: 'given', arcs: 2, radius: 16 },
    ],
  },

  'BasicTheorems::sim_AA': {
    caption: 'R26 (AA Similarity): ∠ABC = ∠DEF & ∠BCA = ∠EFD ⊢ △ABC ~ △DEF.',
    points: SIM_PTS,
    polygons: [
      { vertices: ['A', 'B', 'C'], role: 'conclusion' },
      { vertices: ['D', 'E', 'F'], role: 'conclusion' },
    ],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'D', to: 'E', role: 'base' },
      { from: 'E', to: 'F', role: 'base' },
      { from: 'F', to: 'D', role: 'base' },
    ],
    angles: [
      { a: 'A', vertex: 'B', c: 'C', role: 'given', arcs: 1, radius: 18 },
      { a: 'B', vertex: 'C', c: 'A', role: 'given', arcs: 2, radius: 16 },
      { a: 'D', vertex: 'E', c: 'F', role: 'given', arcs: 1, radius: 16 },
      { a: 'E', vertex: 'F', c: 'D', role: 'given', arcs: 2, radius: 14 },
    ],
  },

  'BasicTheorems::sim_three_sides_prop': {
    caption: 'R27 (3 sides prop.): AB = k·DE, BC = k·EF, CA = k·FD ⊢ △ABC ~ △DEF.',
    points: SIM_PTS,
    polygons: [
      { vertices: ['A', 'B', 'C'], role: 'conclusion' },
      { vertices: ['D', 'E', 'F'], role: 'conclusion' },
    ],
    segments: [
      { from: 'A', to: 'B', role: 'given', label: 'ka' },
      { from: 'B', to: 'C', role: 'given', label: 'kb' },
      { from: 'C', to: 'A', role: 'given', label: 'kc' },
      { from: 'D', to: 'E', role: 'given', label: 'a' },
      { from: 'E', to: 'F', role: 'given', label: 'b' },
      { from: 'F', to: 'D', role: 'given', label: 'c' },
    ],
  },

  'BasicTheorems::sim_ratio_of_2_sides_inc_ang': {
    caption: 'R28 (SAS Similarity): AB = k·DE, BC = k·EF, ∠ABC = ∠DEF ⊢ △ABC ~ △DEF.',
    points: SIM_PTS,
    polygons: [
      { vertices: ['A', 'B', 'C'], role: 'conclusion' },
      { vertices: ['D', 'E', 'F'], role: 'conclusion' },
    ],
    segments: [
      { from: 'A', to: 'B', role: 'given', label: 'ka' },
      { from: 'B', to: 'C', role: 'given', label: 'kb' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'D', to: 'E', role: 'given', label: 'a' },
      { from: 'E', to: 'F', role: 'given', label: 'b' },
      { from: 'F', to: 'D', role: 'base' },
    ],
    angles: [
      { a: 'A', vertex: 'B', c: 'C', role: 'given', arcs: 1, radius: 18 },
      { a: 'D', vertex: 'E', c: 'F', role: 'given', arcs: 1, radius: 16 },
    ],
  },

  "BasicTheorems::sim_ratio_of_2_sides_inc_ang'": {
    caption: "R28' (Cross-product SAS Similarity): AB·EF = BC·DE & ∠ABC = ∠DEF ⊢ △ABC ~ △DEF.",
    points: SIM_PTS,
    polygons: [
      { vertices: ['A', 'B', 'C'], role: 'conclusion' },
      { vertices: ['D', 'E', 'F'], role: 'conclusion' },
    ],
    segments: [
      { from: 'A', to: 'B', role: 'given', label: 'AB' },
      { from: 'B', to: 'C', role: 'given', label: 'BC' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'D', to: 'E', role: 'given', label: 'DE' },
      { from: 'E', to: 'F', role: 'given', label: 'EF' },
      { from: 'F', to: 'D', role: 'base' },
    ],
    angles: [
      { a: 'A', vertex: 'B', c: 'C', role: 'given', arcs: 1, radius: 18 },
      { a: 'D', vertex: 'E', c: 'F', role: 'given', arcs: 1, radius: 16 },
    ],
  },

  'BasicTheorems::IsParallelogram.opp_sides': {
    caption: 'Parallelogram ABCD (blue parallel pairs) ⊢ AB = CD ∧ BC = DA (emerald ticks).',
    points: PGRAM_PTS,
    polygons: [{ vertices: ['A', 'B', 'C', 'D'], role: 'base' }],
    segments: [
      { from: 'A', to: 'B', role: 'conclusion', parallelMarks: 1, ticks: 1 },
      { from: 'D', to: 'C', role: 'conclusion', parallelMarks: 1, ticks: 1 },
      { from: 'A', to: 'D', role: 'conclusion', parallelMarks: 2, ticks: 2 },
      { from: 'B', to: 'C', role: 'conclusion', parallelMarks: 2, ticks: 2 },
    ],
  },

  'BasicTheorems::IsParallelogram.opp_angs': {
    caption: 'Parallelogram ABCD ⊢ opposite angles are equal (∠ABC = ∠CDA ∧ ∠BCD = ∠DAB).',
    points: PGRAM_PTS,
    polygons: [{ vertices: ['A', 'B', 'C', 'D'], role: 'base' }],
    segments: [
      { from: 'A', to: 'B', role: 'given', parallelMarks: 1 },
      { from: 'D', to: 'C', role: 'given', parallelMarks: 1 },
      { from: 'A', to: 'D', role: 'given', parallelMarks: 2 },
      { from: 'B', to: 'C', role: 'given', parallelMarks: 2 },
    ],
    angles: [
      { a: 'A', vertex: 'B', c: 'C', role: 'conclusion', arcs: 1, radius: 19 },
      { a: 'C', vertex: 'D', c: 'A', role: 'conclusion', arcs: 1, radius: 19 },
      { a: 'B', vertex: 'C', c: 'D', role: 'conclusion', arcs: 2, radius: 16 },
      { a: 'D', vertex: 'A', c: 'B', role: 'conclusion', arcs: 2, radius: 16 },
    ],
  },

  'BasicTheorems::IsParallelogram.diags': {
    caption: 'Parallelogram ABCD with diagonal intersection E ⊢ AE = EC ∧ BE = ED.',
    points: {
      ...PGRAM_PTS,
      E: { x: 1.95, y: 1.0, labelOffset: [0, -15], role: 'given' },
    },
    polygons: [{ vertices: ['A', 'B', 'C', 'D'], role: 'base' }],
    segments: [
      { from: 'A', to: 'B', role: 'given', parallelMarks: 1 },
      { from: 'D', to: 'C', role: 'given', parallelMarks: 1 },
      { from: 'A', to: 'D', role: 'given' },
      { from: 'B', to: 'C', role: 'given' },
      { from: 'A', to: 'E', role: 'conclusion', ticks: 1 },
      { from: 'E', to: 'C', role: 'conclusion', ticks: 1 },
      { from: 'B', to: 'E', role: 'conclusion', ticks: 2 },
      { from: 'E', to: 'D', role: 'conclusion', ticks: 2 },
    ],
  },

  'BasicTheorems::IsRhombus.diags': {
    caption: 'Rhombus ABCD ⊢ diagonals AC and BD perpendicularly bisect each other.',
    points: RHOMBUS_PTS,
    polygons: [{ vertices: ['A', 'B', 'C', 'D'], role: 'base' }],
    segments: [
      { from: 'A', to: 'B', role: 'given', ticks: 1 },
      { from: 'B', to: 'C', role: 'given', ticks: 1 },
      { from: 'C', to: 'D', role: 'given', ticks: 1 },
      { from: 'D', to: 'A', role: 'given', ticks: 1 },
      { from: 'A', to: 'M', role: 'conclusion', ticks: 2 },
      { from: 'M', to: 'C', role: 'conclusion', ticks: 2 },
      { from: 'B', to: 'M', role: 'conclusion', ticks: 3 },
      { from: 'M', to: 'D', role: 'conclusion', ticks: 3 },
    ],
    angles: [{ a: 'A', vertex: 'M', c: 'D', role: 'conclusion', rightAngle: true, radius: 11 }],
  },

  'BasicTheorems::IsCyclicQuad.of_opp_angs_supp': {
    caption: 'Converse: Convex quad ABCD with ∠ABC + ∠CDA = 180° (blue) ⊢ IsCyclicQuad ABCD (emerald circle).',
    points: {
      O: { x: 0, y: 0, hidden: true },
      A: { x: -1.35, y: 0.95, labelOffset: [-12, -10] },
      B: { x: 1.1, y: 1.24, labelOffset: [12, -10] },
      C: { x: 1.5, y: -0.7, labelOffset: [14, 6] },
      D: { x: -0.95, y: -1.35, labelOffset: [-12, 12] },
    },
    circles: [{ center: 'O', through: 'A', role: 'conclusion', dashed: true }],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'D', role: 'base' },
      { from: 'D', to: 'A', role: 'base' },
    ],
    angles: [
      { a: 'A', vertex: 'B', c: 'C', role: 'given', arcs: 1, radius: 19, label: 'α' },
      { a: 'C', vertex: 'D', c: 'A', role: 'given', arcs: 2, radius: 19, label: '180°−α' },
    ],
  },

  'BasicTheorems::IsCyclicQuad.of_ext_ang': {
    caption: 'Converse: Convex quad ABCD, Sbtw A B E, ∠CBE = ∠CDA (blue) ⊢ IsCyclicQuad ABCD (emerald).',
    points: {
      O: { x: 0, y: 0, hidden: true },
      A: { x: -1.25, y: -1.08, labelOffset: [-12, 11] },
      B: { x: 1.15, y: -1.19, labelOffset: [0, 16] },
      E: { x: 2.45, y: -1.25, labelOffset: [12, 10] },
      C: { x: 1.35, y: 0.95, labelOffset: [12, -10] },
      D: { x: -0.9, y: 1.38, labelOffset: [-12, -10] },
    },
    circles: [{ center: 'O', through: 'A', role: 'conclusion', dashed: true }],
    segments: [
      { from: 'A', to: 'E', role: 'given' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'D', role: 'base' },
      { from: 'D', to: 'A', role: 'base' },
    ],
    angles: [
      { a: 'C', vertex: 'B', c: 'E', role: 'given', arcs: 1, radius: 20 },
      { a: 'C', vertex: 'D', c: 'A', role: 'given', arcs: 1, radius: 20 },
    ],
  },

  'BasicTheorems::IsCyclicQuad.of_angs_in_same_segment': {
    caption: 'Converse: Convex quad ABCD with ∠ACB = ∠ADB (blue) ⊢ IsCyclicQuad ABCD (emerald circle).',
    points: {
      O: { x: 0, y: 0, hidden: true },
      A: { x: -1.45, y: -0.8, labelOffset: [-13, 10] },
      B: { x: 1.45, y: -0.8, labelOffset: [13, 10] },
      C: { x: 1.1, y: 1.24, labelOffset: [12, -10] },
      D: { x: -0.75, y: 1.47, labelOffset: [-12, -11] },
    },
    circles: [{ center: 'O', through: 'A', role: 'conclusion', dashed: true }],
    segments: [
      { from: 'A', to: 'B', role: 'given' },
      { from: 'A', to: 'C', role: 'base' },
      { from: 'C', to: 'B', role: 'base' },
      { from: 'A', to: 'D', role: 'base' },
      { from: 'D', to: 'B', role: 'base' },
    ],
    angles: [
      { a: 'A', vertex: 'C', c: 'B', role: 'given', arcs: 1, radius: 20 },
      { a: 'A', vertex: 'D', c: 'B', role: 'given', arcs: 1, radius: 20 },
    ],
  },
};

const merged = { ...existing, ...additions };

const indexPath = path.join(root, 'src', 'data', 'theorems.json');
const indexData = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
const publicIds = indexData.theorems
  .filter((t) => t.fileId === 'BasicTheorems' && !t.isPrivate)
  .map((t) => t.id);

const missing = publicIds.filter((id) => !merged[id]);
const extra = Object.keys(merged).filter((id) => !publicIds.includes(id));

if (missing.length > 0 || extra.length > 0) {
  console.error('BasicTheorems coverage mismatch!', { missing, extra });
  process.exit(1);
}

fs.writeFileSync(existingPath, JSON.stringify(merged, null, 2) + '\n', 'utf8');
console.log(
  `Wrote ${Object.keys(merged).length} BasicTheorems SVG specs (100% of ${publicIds.length} public declarations) -> src/data/diagrams/basicTheorems.json`
);
