import { describe, expect, it } from 'vitest';
import { searchTheorems } from '../src/lib/search';
import type { TheoremEntry } from '../src/types/theorem';

const SAMPLE_ENTRIES: TheoremEntry[] = [
  {
    id: 'BasicTheorems::adj_angs_on_st_line',
    fileId: 'BasicTheorems',
    relPath: 'GeometryTest/BasicTheorems.lean',
    absPath: 'C:/repo/GeometryTest/BasicTheorems.lean',
    line: 9,
    kind: 'theorem',
    isPrivate: false,
    namespace: '',
    name: 'adj_angs_on_st_line',
    fullName: 'adj_angs_on_st_line',
    section: null,
    description: 'R01. Adjacent angles on a straight line add up to 180°.',
    statement: 'theorem adj_angs_on_st_line {A B C D : Point} (h : Sbtw ℝ A B C) : ∠ A B D + ∠ C B D = deg 180',
    params: ['{A B C D : Point}'],
    premises: ['Sbtw ℝ A B C'],
    conclusion: '∠ A B D + ∠ C B D = deg 180',
    isIff: false,
    predicates: ['Sbtw', '∠'],
    signatureHash: 'abc1',
  },
  {
    id: 'BasicTheorems::IsCyclicQuad.of_ext_ang',
    fileId: 'BasicTheorems',
    relPath: 'GeometryTest/BasicTheorems.lean',
    absPath: 'C:/repo/GeometryTest/BasicTheorems.lean',
    line: 1177,
    kind: 'theorem',
    isPrivate: false,
    namespace: '',
    name: 'IsCyclicQuad.of_ext_ang',
    fullName: 'IsCyclicQuad.of_ext_ang',
    section: null,
    description: 'ext. ∠ = int. opp. ∠ (converse)',
    statement: 'theorem IsCyclicQuad.of_ext_ang (hconv : IsConvexQuad A B C D) (hABE : Sbtw ℝ A B E) (hext : ∠ C B E = ∠ C D A) : IsCyclicQuad A B C D',
    params: ['{A B C D E : Point}'],
    premises: ['IsConvexQuad A B C D', 'Sbtw ℝ A B E', '∠ C B E = ∠ C D A'],
    conclusion: 'IsCyclicQuad A B C D',
    isIff: false,
    predicates: ['IsConvexQuad', 'Sbtw', '∠', 'IsCyclicQuad'],
    signatureHash: 'abc2',
  },
  {
    id: 'Construct::Construct.mem_line_iff_onLine',
    fileId: 'Construct',
    relPath: 'GeometryTest/Construct.lean',
    absPath: 'C:/repo/GeometryTest/Construct.lean',
    line: 88,
    kind: 'lemma',
    isPrivate: false,
    namespace: 'Construct',
    name: 'mem_line_iff_onLine',
    fullName: 'Construct.mem_line_iff_onLine',
    section: null,
    description: null,
    statement: 'lemma mem_line_iff_onLine {P A B : Point} (h : A ≠ B) : P ∈ line A B ↔ OnLine P A B',
    params: ['{P A B : Point}'],
    premises: ['A ≠ B'],
    conclusion: 'P ∈ line A B ↔ OnLine P A B',
    isIff: true,
    iffSides: ['P ∈ line A B', 'OnLine P A B'],
    predicates: ['Line', 'OnLine'],
    signatureHash: 'abc3',
  },
];

describe('searchTheorems', () => {
  it('searches by name and description', () => {
    const res = searchTheorems(SAMPLE_ENTRIES, {
      mode: 'name',
      text: 'R01',
      premiseText: '',
      conclusionText: '',
    });
    expect(res.map((r) => r.entry.id)).toEqual(['BasicTheorems::adj_angs_on_st_line']);
  });

  it('supports multi-premise AND queries with ASCII aliases (angle -> ∠)', () => {
    const res = searchTheorems(SAMPLE_ENTRIES, {
      mode: 'premises',
      text: 'IsConvexQuad, angle',
      premiseText: '',
      conclusionText: '',
    });
    expect(res.map((r) => r.entry.id)).toEqual(['BasicTheorems::IsCyclicQuad.of_ext_ang']);
  });

  it('matches conclusion only in conclusion mode', () => {
    const res = searchTheorems(SAMPLE_ENTRIES, {
      mode: 'conclusion',
      text: 'IsCyclicQuad',
      premiseText: '',
      conclusionText: '',
    });
    expect(res.map((r) => r.entry.id)).toEqual(['BasicTheorems::IsCyclicQuad.of_ext_ang']);
  });

  it('supports split Premise ⊢ Conclusion mode and inline arrow syntax', () => {
    const splitRes = searchTheorems(SAMPLE_ENTRIES, {
      mode: 'split',
      text: '',
      premiseText: 'between',
      conclusionText: '180',
    });
    expect(splitRes.map((r) => r.entry.id)).toEqual(['BasicTheorems::adj_angs_on_st_line']);

    const inlineRes = searchTheorems(SAMPLE_ENTRIES, {
      mode: 'all',
      text: 'IsConvexQuad -> IsCyclicQuad',
      premiseText: '',
      conclusionText: '',
    });
    expect(inlineRes.map((r) => r.entry.id)).toEqual(['BasicTheorems::IsCyclicQuad.of_ext_ang']);
  });

  it('matches ↔ biconditionals in both premises and conclusion modes', () => {
    const asPremise = searchTheorems(SAMPLE_ENTRIES, {
      mode: 'premises',
      text: 'OnLine',
      premiseText: '',
      conclusionText: '',
    });
    expect(asPremise.map((r) => r.entry.id)).toEqual(['Construct::Construct.mem_line_iff_onLine']);

    const asConclusion = searchTheorems(SAMPLE_ENTRIES, {
      mode: 'conclusion',
      text: 'OnLine',
      premiseText: '',
      conclusionText: '',
    });
    expect(asConclusion.map((r) => r.entry.id)).toEqual(['Construct::Construct.mem_line_iff_onLine']);
  });
});
