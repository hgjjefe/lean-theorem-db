import type { SearchMatch, SearchQuery, TheoremEntry } from '../types/theorem';

/**
 * Bidirectional alias groups between ASCII shortcuts / English terms and Lean Unicode / Mathlib identifiers.
 * When a user searches for any term in a group, it matches targets containing any variant in that group.
 */
const ALIAS_GROUPS: string[][] = [
  ['angle', 'ang', '∠', 'euclideanGeometry.angle', 'innerProductGeometry.angle', 'reflex∠', 'reflexangle'],
  ['parallel', '//', '∥'],
  ['between', 'sbtw', 'wbtw'],
  ['!=', 'neq', '≠'],
  ['<=', 'le', '≤'],
  ['>=', 'ge', '≥'],
  ['in', 'mem', '∈'],
  ['not', '!', '¬'],
  ['and', '∧'],
  ['or', '∨'],
  ['iff', '<->', '↔'],
  ['deg', '°', 'degree', 'degrees'],
  ['area', '△'],
  ['perp', 'perpendicular', 'orthogonal', '90°', 'deg 90', 'real.pi / 2', 'inner.inner'],
  ['line', '—', 'online'],
  ['circle', 'oncircle'],
  ['midpoint', 'ismidpoint'],
  ['collinear', 'col'],
  ['noncollinear', 'noncol', 'affineindependent'],
  ['sameside', 'same_side'],
  ['diffside', 'diff_side', 'oppositeside', 'opposite_side'],
  ['convexquad', 'isconvexquad', 'convex'],
  ['cyclic', 'cyclicquad', 'iscyclicquad'],
  ['parallelogram', 'isparallelogram'],
  ['rectangle', 'isrectangle'],
  ['rhombus', 'isrhombus'],
  ['square', 'issquarequad'],
  ['equilateral', 'isequilateral'],
  ['congruent', 'cong'],
  ['similar', 'sim'],
  ['centroid', 'iscentroid'],
  ['circumcenter', 'iscircumcenter'],
  ['orthocenter', 'isorthocenter'],
  ['incenter', 'isincenter'],
  ['dist', 'distance', 'length'],
  ['inside', 'insideconvexhull', 'interior'],
  ['bisect', 'bisectsangle', 'perpbisect', 'onperpbisector', 'perpbisects'],
  ['180', 'deg 180', '180°', 'real.pi'],
  ['360', 'deg 360', '360°'],
];

const NORMALIZED_GROUPS: string[][] = ALIAS_GROUPS.map((group) =>
  group.map((item) => item.toLowerCase())
);

/**
 * Expand a single search token into itself plus any matching alias variants.
 */
export function expandTermAliases(rawTerm: string): { primary: string; aliases: string[] } {
  const lower = rawTerm.trim().toLowerCase();
  if (!lower) return { primary: '', aliases: [] };

  const aliasSet = new Set<string>();
  for (const group of NORMALIZED_GROUPS) {
    if (group.includes(lower)) {
      for (const variant of group) {
        if (variant !== lower) aliasSet.add(variant);
      }
    }
  }

  return {
    primary: lower,
    aliases: Array.from(aliasSet),
  };
}

/**
 * Split a query string into AND-combined terms.
 * Commas always split terms (allowing phrases like `deg 180, Sbtw`).
 * If there are no commas, whitespace splits terms unless quoted.
 */
export function tokenizeQuery(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  if (trimmed.includes(',')) {
    return trimmed
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
  }

  const tokens: string[] = [];
  const regex = /"([^"]+)"|(\S+)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(trimmed)) !== null) {
    const token = (match[1] ?? match[2] ?? '').trim();
    if (token) tokens.push(token);
  }
  return tokens;
}

/**
 * Check whether a text matches a term directly (tier 2) or via an alias (tier 1), else 0.
 */
function matchTextAgainstTerm(textLower: string, term: string): 0 | 1 | 2 {
  const { primary, aliases } = expandTermAliases(term);
  if (!primary) return 0;

  if (textLower.includes(primary)) {
    return 2;
  }
  for (const alias of aliases) {
    if (textLower.includes(alias)) {
      return 1;
    }
  }
  return 0;
}

/**
 * Check if ALL terms match within a set of candidate strings (each term may match any candidate string).
 * Returns total score > 0 if all terms match, else 0.
 */
function matchAllTerms(candidates: string[], terms: string[], baseWeight: number): number {
  if (terms.length === 0) return baseWeight;
  if (candidates.length === 0) return 0;

  const lowerCandidates = candidates.map((c) => c.toLowerCase());
  let total = 0;

  for (const term of terms) {
    let bestTier: 0 | 1 | 2 = 0;
    for (const c of lowerCandidates) {
      const tier = matchTextAgainstTerm(c, term);
      if (tier > bestTier) bestTier = tier;
      if (bestTier === 2) break;
    }
    if (bestTier === 0) return 0;
    total += bestTier === 2 ? baseWeight : Math.round(baseWeight * 0.7);
  }

  return total;
}

/**
 * Parse inline `premises -> conclusion` or `p:... c:...` shorthand when using the single search box.
 */
function parseInlineQuery(text: string): {
  isInlineSplit: boolean;
  premiseTerms: string[];
  conclusionTerms: string[];
} {
  // Check for `->`, `=>`, or `⊢` separator
  const arrowMatch = text.match(/^(.*?)\s*(?:->|=>|→|⊢)\s*(.*)$/);
  if (arrowMatch) {
    return {
      isInlineSplit: true,
      premiseTerms: tokenizeQuery(arrowMatch[1]),
      conclusionTerms: tokenizeQuery(arrowMatch[2]),
    };
  }

  // Check for explicit `p:...` and/or `c:...` tags
  if (/\b[pc]:/i.test(text)) {
    const premiseParts: string[] = [];
    const conclusionParts: string[] = [];
    const parts = text.trim().split(/\s+/);
    let current: 'p' | 'c' | null = null;

    for (const part of parts) {
      if (/^p:/i.test(part)) {
        current = 'p';
        const val = part.slice(2).trim();
        if (val) premiseParts.push(val);
      } else if (/^c:/i.test(part)) {
        current = 'c';
        const val = part.slice(2).trim();
        if (val) conclusionParts.push(val);
      } else if (current === 'p') {
        premiseParts.push(part);
      } else if (current === 'c') {
        conclusionParts.push(part);
      }
    }

    return {
      isInlineSplit: true,
      premiseTerms: tokenizeQuery(premiseParts.join(' ')),
      conclusionTerms: tokenizeQuery(conclusionParts.join(' ')),
    };
  }

  return { isInlineSplit: false, premiseTerms: [], conclusionTerms: [] };
}

function getPremiseCandidates(entry: TheoremEntry): string[] {
  const candidates = [...entry.premises];
  // For biconditionals (`A ↔ B`), either side can serve as a premise (via `.mp` or `.mpr`)
  if (entry.isIff && entry.iffSides) {
    candidates.push(entry.iffSides[0], entry.iffSides[1]);
  }
  return candidates;
}

function getConclusionCandidates(entry: TheoremEntry): string[] {
  const candidates = [entry.conclusion];
  if (entry.isIff && entry.iffSides) {
    candidates.push(entry.iffSides[0], entry.iffSides[1]);
  }
  return candidates;
}

function scoreNameMatch(entry: TheoremEntry, terms: string[]): { score: number; matchedDesc: boolean } {
  const fullLower = entry.fullName.toLowerCase();
  const shortLower = entry.name.toLowerCase();
  const descLower = (entry.description ?? '').toLowerCase();

  let score = 0;
  let matchedDesc = false;

  for (const term of terms) {
    const { primary, aliases } = expandTermAliases(term);
    if (!primary) continue;

    if (shortLower === primary || fullLower === primary) {
      score += 120;
    } else if (shortLower.startsWith(primary) || fullLower.startsWith(primary)) {
      score += 95;
    } else if (fullLower.includes(primary)) {
      score += 75;
    } else if (descLower.includes(primary)) {
      score += 55;
      matchedDesc = true;
    } else {
      let matchedAlias = false;
      for (const alias of aliases) {
        if (fullLower.includes(alias)) {
          score += 50;
          matchedAlias = true;
          break;
        }
        if (descLower.includes(alias)) {
          score += 35;
          matchedDesc = true;
          matchedAlias = true;
          break;
        }
      }
      if (!matchedAlias) return { score: 0, matchedDesc: false };
    }
  }

  return { score, matchedDesc };
}

/**
 * Search and rank theorem entries according to the active SearchQuery.
 * Preserves natural file/line order when the query is empty.
 */
export function searchTheorems(
  entries: TheoremEntry[],
  query: SearchQuery
): SearchMatch[] {
  const mode = query.mode;

  // Split Premise ⊢ Conclusion mode
  if (mode === 'split') {
    const pTerms = tokenizeQuery(query.premiseText);
    const cTerms = tokenizeQuery(query.conclusionText);
    if (pTerms.length === 0 && cTerms.length === 0) {
      return entries.map((entry) => ({
        entry,
        score: 0,
        matchedFields: [],
        matchedTerms: [],
      }));
    }

    const results: SearchMatch[] = [];
    for (const entry of entries) {
      const pScore = pTerms.length > 0 ? matchAllTerms(getPremiseCandidates(entry), pTerms, 60) : 0;
      if (pTerms.length > 0 && pScore === 0) continue;

      const cScore = cTerms.length > 0 ? matchAllTerms(getConclusionCandidates(entry), cTerms, 60) : 0;
      if (cTerms.length > 0 && cScore === 0) continue;

      const matchedFields: SearchMatch['matchedFields'] = [];
      if (pTerms.length > 0) matchedFields.push('premises');
      if (cTerms.length > 0) matchedFields.push('conclusion');

      results.push({
        entry,
        score: pScore + cScore,
        matchedFields,
        matchedTerms: [...pTerms, ...cTerms],
      });
    }

    return results.sort((a, b) => b.score - a.score);
  }

  const trimmed = query.text.trim();
  if (!trimmed) {
    return entries.map((entry) => ({
      entry,
      score: 0,
      matchedFields: [],
      matchedTerms: [],
    }));
  }

  // Inline `premise -> conclusion` or `p:... c:...` shorthand works in `all` mode
  if (mode === 'all') {
    const inline = parseInlineQuery(trimmed);
    if (inline.isInlineSplit && (inline.premiseTerms.length > 0 || inline.conclusionTerms.length > 0)) {
      return searchTheorems(entries, {
        mode: 'split',
        text: '',
        premiseText: inline.premiseTerms.join(', '),
        conclusionText: inline.conclusionTerms.join(', '),
      });
    }
  }

  const terms = tokenizeQuery(trimmed);
  if (terms.length === 0) {
    return entries.map((entry) => ({
      entry,
      score: 0,
      matchedFields: [],
      matchedTerms: [],
    }));
  }

  const results: SearchMatch[] = [];

  for (const entry of entries) {
    if (mode === 'name') {
      const { score, matchedDesc } = scoreNameMatch(entry, terms);
      if (score > 0) {
        results.push({
          entry,
          score,
          matchedFields: matchedDesc ? ['name', 'description'] : ['name'],
          matchedTerms: terms,
        });
      }
      continue;
    }

    if (mode === 'premises') {
      const score = matchAllTerms(getPremiseCandidates(entry), terms, 65);
      if (score > 0) {
        results.push({
          entry,
          score,
          matchedFields: ['premises'],
          matchedTerms: terms,
        });
      }
      continue;
    }

    if (mode === 'conclusion') {
      const score = matchAllTerms(getConclusionCandidates(entry), terms, 65);
      if (score > 0) {
        results.push({
          entry,
          score,
          matchedFields: ['conclusion'],
          matchedTerms: terms,
        });
      }
      continue;
    }

    // `all` mode: every term must match somewhere across name, description, premises, conclusion, or statement
    const nameRes = scoreNameMatch(entry, terms);
    const premScore = matchAllTerms(getPremiseCandidates(entry), terms, 55);
    const concScore = matchAllTerms(getConclusionCandidates(entry), terms, 55);

    const combinedCandidates = [
      entry.fullName,
      entry.description ?? '',
      ...entry.premises,
      entry.conclusion,
      entry.statement,
    ].filter(Boolean);
    const anyFieldScore = matchAllTerms(combinedCandidates, terms, 40);

    if (nameRes.score === 0 && premScore === 0 && concScore === 0 && anyFieldScore === 0) {
      continue;
    }

    const matchedFields: SearchMatch['matchedFields'] = [];
    if (nameRes.score > 0) {
      matchedFields.push('name');
      if (nameRes.matchedDesc) matchedFields.push('description');
    }
    if (premScore > 0) matchedFields.push('premises');
    if (concScore > 0) matchedFields.push('conclusion');

    const totalScore = Math.max(nameRes.score, premScore, concScore, anyFieldScore) +
      (nameRes.score > 0 ? 15 : 0) +
      (premScore > 0 ? 5 : 0) +
      (concScore > 0 ? 5 : 0);

    results.push({
      entry,
      score: totalScore,
      matchedFields,
      matchedTerms: terms,
    });
  }

  return results.sort((a, b) => b.score - a.score);
}

/**
 * Quick-insert geometry predicate chips for the search bar.
 */
export const QUICK_PREDICATES = [
  'Sbtw',
  'SameSide',
  'DiffSide',
  'NonCollinear',
  'Parallel',
  '∠',
  'dist',
  'OnLine',
  'Line',
  'Circle',
  'IsConvexQuad',
  'IsCyclicQuad',
  'Congruent',
  'Similar',
  'Area',
] as const;
