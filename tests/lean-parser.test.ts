import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseLeanFile } from '../scripts/lean-parser.mjs';

const META = {
  id: 'Test',
  relPath: 'GeometryTest/Test.lean',
  absPath: 'C:/tmp/Test.lean',
};

describe('parseLeanFile', () => {
  it('extracts binder premises, arrow premises, doc comments, and private flags', () => {
    const sample = `
/-- R01. Adjacent angles on a straight line add up to 180°. -/
theorem adj_angs_on_st_line {A B C D : Point} (h : Sbtw ℝ A B C) :
    ∠ A B D + ∠ C B D = deg 180 := by
  sorry

/- System E (B4): Transitivity of betweenness -/
theorem sbtw_of_sbtw_of_sbtw' {A B C D : Point} :
    Sbtw ℝ A B C →
    Sbtw ℝ A C D →
    Sbtw ℝ A B D ∧ Sbtw ℝ B C D := by
  sorry

private lemma helper_lem {A B : Point} (h : A ≠ B) : B ≠ A := h.symm
`;

    const entries = parseLeanFile(sample, META);
    expect(entries).toHaveLength(3);

    const [r01, b4, priv] = entries;
    expect(r01.fullName).toBe('adj_angs_on_st_line');
    expect(r01.description).toContain('R01.');
    expect(r01.premises).toEqual(['Sbtw ℝ A B C']);
    expect(r01.conclusion).toBe('∠ A B D + ∠ C B D = deg 180');
    expect(r01.isPrivate).toBe(false);

    expect(b4.premises).toEqual(['Sbtw ℝ A B C', 'Sbtw ℝ A C D']);
    expect(b4.conclusion).toBe('Sbtw ℝ A B D ∧ Sbtw ℝ B C D');
    expect(b4.description).toContain('System E (B4)');

    expect(priv.isPrivate).toBe(true);
    expect(priv.premises).toEqual(['A ≠ B']);
    expect(priv.conclusion).toBe('B ≠ A');
  });

  it('tracks namespaces, iff sides, structures, abbrevs, and Aesop [Diagram] rules', () => {
    const sample = `
namespace Construct

/-- Line membership equals OnLine -/
lemma mem_line_iff_onLine {P A B : Point} (h : A ≠ B) :
    P ∈ line A B ↔ OnLine P A B := by
  sorry

structure Line where
  toSubspace : AffineSubspace ℝ Point
  isLine : ∃ A B : Point, A ≠ B

end Construct

abbrev OnLine (P A B : Point) : Prop :=
  A ≠ B ∧ Collinear ℝ ({P, A, B} : Set Point)

attribute [aesop safe forward (rule_sets := [Diagram])]
  Construct.mem_line_iff_onLine
`;

    const entries = parseLeanFile(sample, META);
    expect(entries).toHaveLength(3);

    const [memLine, lineStruct, onLine] = entries;
    expect(memLine.fullName).toBe('Construct.mem_line_iff_onLine');
    expect(memLine.isIff).toBe(true);
    expect(memLine.iffSides).toEqual(['P ∈ line A B', 'OnLine P A B']);
    expect(memLine.diagramRule).toBe('safe forward');

    expect(lineStruct.kind).toBe('structure');
    expect(lineStruct.fullName).toBe('Construct.Line');
    expect(lineStruct.statement).toContain('toSubspace');

    expect(onLine.kind).toBe('abbrev');
    expect(onLine.fullName).toBe('OnLine');
    expect(onLine.conclusion).toContain('Collinear');
  });

  it('indexes all five configured GeometryTest files cleanly', () => {
    const cfgPath = path.resolve(process.cwd(), 'lean-db.config.json');
    const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));

    let total = 0;
    for (const f of cfg.files) {
      const absPath = path.resolve(cfg.leanProjectRoot, f.relPath).replace(/\\/g, '/');
      const src = fs.readFileSync(absPath, 'utf8');
      const parsed = parseLeanFile(src, { id: f.id, relPath: f.relPath, absPath });
      expect(parsed.length).toBeGreaterThan(10);
      total += parsed.length;
    }
    expect(total).toBeGreaterThan(300);
  });
});
