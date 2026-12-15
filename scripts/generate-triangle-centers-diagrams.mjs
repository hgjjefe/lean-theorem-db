import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');

function makeCentroid(caption, gLabel = 'G', highlightInside = false) {
  return {
    caption,
    points: {
      A: { x: 1.5, y: 2.6, labelOffset: [0, -14] },
      B: { x: 0.0, y: 0.0, labelOffset: [-13, 10] },
      C: { x: 3.8, y: 0.2, labelOffset: [13, 10] },
      G: { x: 1.766, y: 0.933, label: gLabel, labelOffset: [14, -10], role: 'conclusion' },
      Ma: { x: 1.9, y: 0.1, hidden: true },
      Mb: { x: 2.65, y: 1.4, hidden: true },
      Mc: { x: 0.75, y: 1.3, hidden: true },
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: highlightInside ? 'conclusion' : 'base', opacity: highlightInside ? 0.75 : 1 }],
    segments: [
      { from: 'A', to: 'B', role: 'given' },
      { from: 'B', to: 'C', role: 'given' },
      { from: 'C', to: 'A', role: 'given' },
      { from: 'A', to: 'Ma', role: 'conclusion', dashed: true },
      { from: 'B', to: 'Mb', role: 'conclusion', dashed: true },
      { from: 'C', to: 'Mc', role: 'conclusion', dashed: true },
    ],
  };
}

function makeCircumcenter(caption, oLabel = 'O') {
  return {
    caption,
    points: {
      O: { x: 0.0, y: 0.0, label: oLabel, labelOffset: [14, 10], role: 'conclusion' },
      A: { x: -0.35, y: 1.56, labelOffset: [-6, -13] },
      B: { x: -1.42, y: -0.74, labelOffset: [-14, 10] },
      C: { x: 1.48, y: -0.6, labelOffset: [14, 10] },
    },
    circles: [{ center: 'O', through: 'A', role: 'conclusion', dashed: true }],
    segments: [
      { from: 'A', to: 'B', role: 'given' },
      { from: 'B', to: 'C', role: 'given' },
      { from: 'C', to: 'A', role: 'given' },
      { from: 'O', to: 'A', role: 'conclusion', ticks: 1 },
      { from: 'O', to: 'B', role: 'conclusion', ticks: 1 },
      { from: 'O', to: 'C', role: 'conclusion', ticks: 1 },
    ],
  };
}

function makeOrthocenter(caption, hLabel = 'H') {
  return {
    caption,
    points: {
      A: { x: 1.3, y: 2.6, labelOffset: [0, -14] },
      B: { x: 0.0, y: 0.0, labelOffset: [-13, 10] },
      C: { x: 3.5, y: 0.0, labelOffset: [13, 10] },
      H: { x: 1.3, y: 1.1, label: hLabel, labelOffset: [15, -6], role: 'conclusion' },
      Da: { x: 1.3, y: 0.0, hidden: true },
      Db: { x: 2.04, y: 1.726, hidden: true },
      Dc: { x: 0.7, y: 1.4, hidden: true },
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'base' }],
    segments: [
      { from: 'A', to: 'B', role: 'given' },
      { from: 'B', to: 'C', role: 'given' },
      { from: 'C', to: 'A', role: 'given' },
      { from: 'A', to: 'Da', role: 'conclusion', dashed: true },
      { from: 'B', to: 'Db', role: 'conclusion', dashed: true },
      { from: 'C', to: 'Dc', role: 'conclusion', dashed: true },
    ],
    angles: [
      { a: 'A', vertex: 'Da', c: 'C', role: 'conclusion', rightAngle: true, radius: 10 },
      { a: 'B', vertex: 'Db', c: 'A', role: 'conclusion', rightAngle: true, radius: 10 },
      { a: 'C', vertex: 'Dc', c: 'A', role: 'conclusion', rightAngle: true, radius: 10 },
    ],
  };
}

function makeIncenter(caption, iLabel = 'I') {
  return {
    caption,
    points: {
      A: { x: 1.6, y: 2.6, labelOffset: [0, -14] },
      B: { x: 0.0, y: 0.0, labelOffset: [-13, 10] },
      C: { x: 3.8, y: 0.0, labelOffset: [13, 10] },
      I: { x: 1.72, y: 0.96, label: iLabel, labelOffset: [14, -10], role: 'conclusion' },
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'base' }],
    circles: [{ center: 'I', radius: 0.96, role: 'conclusion', dashed: true }],
    segments: [
      { from: 'A', to: 'B', role: 'given' },
      { from: 'B', to: 'C', role: 'given' },
      { from: 'C', to: 'A', role: 'given' },
      { from: 'A', to: 'I', role: 'conclusion', dashed: true },
      { from: 'B', to: 'I', role: 'conclusion', dashed: true },
      { from: 'C', to: 'I', role: 'conclusion', dashed: true },
    ],
    angles: [
      { a: 'B', vertex: 'A', c: 'I', role: 'conclusion', arcs: 1, radius: 18 },
      { a: 'I', vertex: 'A', c: 'C', role: 'conclusion', arcs: 1, radius: 22 },
    ],
  };
}

const triangleCentersDiagrams = {
  // === 1–2. HELPERS ===
  'TriangleCenters::nonCollinear_iff_cross2_ne_zero': {
    caption: 'NonCollinear A B C ↔ cross2 (B − A) (C − A) ≠ 0.',
    points: {
      A: { x: 0.2, y: 0.1, labelOffset: [-13, 10] },
      B: { x: 3.8, y: 0.1, labelOffset: [13, 10] },
      C: { x: 1.6, y: 2.4, labelOffset: [0, -14] },
    },
    polygons: [{ vertices: ['A', 'B', 'C'], role: 'conclusion', opacity: 0.8 }],
    segments: [
      { from: 'A', to: 'B', role: 'given', arrow: true },
      { from: 'A', to: 'C', role: 'given', arrow: true },
      { from: 'B', to: 'C', role: 'base' },
    ],
    labels: [{ x: 1.8, y: 0.9, text: 'cross2 ≠ 0', role: 'conclusion' }],
  },

  'TriangleCenters::pos_bary_of_inside_triangle': {
    caption: 'P inside △ABC ⊢ ∃ α, β, γ > 0 with α+β+γ = 1 and P = αA + βB + γC.',
    points: {
      A: { x: 1.6, y: 2.6, labelOffset: [0, -14] },
      B: { x: 0.0, y: 0.0, labelOffset: [-13, 10] },
      C: { x: 3.8, y: 0.0, labelOffset: [13, 10] },
      P: { x: 1.85, y: 0.95, labelOffset: [12, -8], role: 'conclusion' },
    },
    polygons: [
      { vertices: ['P', 'B', 'C'], role: 'given', opacity: 0.6 },
      { vertices: ['P', 'C', 'A'], role: 'conclusion', opacity: 0.6 },
      { vertices: ['P', 'A', 'B'], role: 'aux', opacity: 0.6 },
    ],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'P', to: 'A', role: 'conclusion', dashed: true },
      { from: 'P', to: 'B', role: 'conclusion', dashed: true },
      { from: 'P', to: 'C', role: 'conclusion', dashed: true },
    ],
    labels: [
      { x: 1.85, y: 0.35, text: 'α', role: 'given' },
      { x: 2.4, y: 1.2, text: 'β', role: 'conclusion' },
      { x: 1.15, y: 1.2, text: 'γ', role: 'base' },
    ],
  },

  // === 3–8. CENTROID ===
  'TriangleCenters::centroid': makeCentroid('Direct constructor: centroid A B C = (1/3) • (A + B + C).', 'centroid'),
  'TriangleCenters::isCentroid_centroid': makeCentroid('Centroid G = (A + B + C) / 3 lies at the intersection of the three medians.'),
  'TriangleCenters::IsCentroid.eq_centroid': makeCentroid('IsCentroid G A B C ⊢ G = centroid A B C.', 'G = (A+B+C)/3'),
  'TriangleCenters::IsCentroid.unique': makeCentroid('Uniqueness of centroid: IsCentroid G₁ & IsCentroid G₂ ⊢ G₁ = G₂.', 'G₁ = G₂'),
  'TriangleCenters::exists_centroid': makeCentroid('NonCollinear A B C ⊢ ∃! G, IsCentroid G A B C.', '∃! G'),
  'TriangleCenters::IsCentroid.inside': makeCentroid('IsCentroid G A B C ⊢ InsideConvexHull G {A, B, C} (centroid lies strictly inside △ABC).', 'G', true),

  // === 9–13. CIRCUMCENTER ===
  'TriangleCenters::circumcenter': makeCircumcenter('Direct constructor for the circumcenter O of △ABC.', 'circumcenter'),
  'TriangleCenters::isCircumcenter_circumcenter': makeCircumcenter('Circumcenter O satisfies OA = OB = OC (center of circumcircle of △ABC).'),
  'TriangleCenters::IsCircumcenter.unique': makeCircumcenter('Uniqueness of circumcenter: IsCircumcenter O₁ & O₂ ⊢ O₁ = O₂.', 'O₁ = O₂'),
  'TriangleCenters::IsCircumcenter.eq_circumcenter': makeCircumcenter('IsCircumcenter O A B C ⊢ O = circumcenter A B C.', 'O'),
  'TriangleCenters::exists_circumcenter': makeCircumcenter('NonCollinear A B C ⊢ ∃! O, IsCircumcenter O A B C.', '∃! O'),

  // === 14–19. ORTHOCENTER & SYLVESTER'S THEOREM ===
  'TriangleCenters::orthocenter': makeOrthocenter('Direct constructor: orthocenter A B C = A + B + C − 2 • circumcenter A B C.', 'orthocenter'),
  'TriangleCenters::isOrthocenter_orthocenter': makeOrthocenter('Orthocenter H satisfies HA ⊥ BC, HB ⊥ CA, HC ⊥ AB.'),
  'TriangleCenters::IsOrthocenter.unique': makeOrthocenter('Uniqueness of orthocenter: IsOrthocenter H₁ & H₂ ⊢ H₁ = H₂.', 'H₁ = H₂'),
  'TriangleCenters::IsOrthocenter.eq_orthocenter': makeOrthocenter('IsOrthocenter H A B C ⊢ H = orthocenter A B C.', 'H'),
  'TriangleCenters::exists_orthocenter': makeOrthocenter('NonCollinear A B C ⊢ ∃! H, IsOrthocenter H A B C.', '∃! H'),

  'TriangleCenters::IsOrthocenter.eq_add_sub_two_smul_circumcenter': {
    caption: "Sylvester's Theorem: H = A + B + C − 2·O (linking orthocenter H and circumcenter O along the Euler line).",
    points: {
      O: { x: 0.0, y: 0.0, labelOffset: [14, 10], role: 'given' },
      H: { x: -0.29, y: 0.22, labelOffset: [-14, -10], role: 'conclusion' },
      A: { x: -0.35, y: 1.56, labelOffset: [-6, -13] },
      B: { x: -1.42, y: -0.74, labelOffset: [-14, 10] },
      C: { x: 1.48, y: -0.6, labelOffset: [14, 10] },
    },
    circles: [{ center: 'O', through: 'A', role: 'given', dashed: true }],
    segments: [
      { from: 'A', to: 'B', role: 'base' },
      { from: 'B', to: 'C', role: 'base' },
      { from: 'C', to: 'A', role: 'base' },
      { from: 'O', to: 'H', role: 'conclusion', arrow: true },
    ],
    labels: [{ x: 0.0, y: -1.25, text: 'H = A + B + C − 2O', role: 'conclusion' }],
  },

  // === 20–24. INCENTER ===
  'TriangleCenters::incenter': makeIncenter('Direct barycentric constructor: incenter = (aA + bB + cC) / (a + b + c).', 'incenter'),
  'TriangleCenters::isIncenter_incenter': makeIncenter('Incenter I lies inside △ABC on all three internal angle bisectors.'),
  'TriangleCenters::IsIncenter.eq_incenter': makeIncenter('IsIncenter I A B C ⊢ I = incenter A B C.', 'I'),
  'TriangleCenters::IsIncenter.unique': makeIncenter('Uniqueness of incenter: IsIncenter I₁ & I₂ ⊢ I₁ = I₂.', 'I₁ = I₂'),
  'TriangleCenters::exists_incenter': makeIncenter('NonCollinear A B C ⊢ ∃! I, IsIncenter I A B C.', '∃! I'),
};

const indexPath = path.join(root, 'src', 'data', 'theorems.json');
const indexData = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
const publicIds = indexData.theorems
  .filter((t) => t.fileId === 'TriangleCenters' && !t.isPrivate)
  .map((t) => t.id);

const missing = publicIds.filter((id) => !triangleCentersDiagrams[id]);
const extra = Object.keys(triangleCentersDiagrams).filter((id) => !publicIds.includes(id));

if (missing.length > 0 || extra.length > 0) {
  console.error('TriangleCenters coverage mismatch!', { missing, extra });
  process.exit(1);
}

const outPath = path.join(root, 'src', 'data', 'diagrams', 'triangleCenters.json');
fs.writeFileSync(outPath, JSON.stringify(triangleCentersDiagrams, null, 2) + '\n', 'utf8');
console.log(
  `Wrote ${Object.keys(triangleCentersDiagrams).length} TriangleCenters SVG specs (100% of ${publicIds.length} public declarations) -> src/data/diagrams/triangleCenters.json`
);
