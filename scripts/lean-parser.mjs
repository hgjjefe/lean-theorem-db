import crypto from 'node:crypto';

const DATA_TYPE_RE =
  /^(?:Point|Line|Circle|ℝ|ℕ|ℤ|ℚ|Bool|String|Prop|Type\*?|Sort\*?|Fin\s+\d+|Set\s+Point|List\s+Point|Set\s+\S+|List\s+\S+|EuclideanSpace\s+ℝ\s+\(Fin\s+2\)|AffineSubspace\s+ℝ\s+Point)$/;

const PROP_SIGNAL_RE =
  /[=≠<>≤≥∈∉¬∧∨↔→∥∠△]|(?:^|\b)(?:Sbtw|Wbtw|Between|Parallel|Collinear|NonCollinear|SameSide|DiffSide|OnLine|InsideConvexHull|InsideOnAngle|BisectsAngle|OnPerpBisector|PerpBisects|Congruent|Similar|SameRay|LinearIndependent|AffineIndependent|Is[A-Z]\w*|dist|Area|cross2|Inner\.inner|EuclideanGeometry\.angle|InnerProductGeometry\.angle)(?:\b|$)/;

export const KNOWN_PREDICATES = [
  'Sbtw',
  'SameSide',
  'DiffSide',
  'NonCollinear',
  'Collinear',
  'Parallel',
  '∠',
  'dist',
  'OnLine',
  'Line',
  'Circle',
  'IsConvexQuad',
  'IsCyclicQuad',
  'IsParallelogram',
  'IsRectangle',
  'IsRhombus',
  'IsSquareQuad',
  'IsEquilateral',
  'IsMidpoint',
  'IsLineIntersec',
  'InsideConvexHull',
  'InsideOnAngle',
  'BisectsAngle',
  'OnPerpBisector',
  'PerpBisects',
  'Congruent',
  'Similar',
  'IsCentroid',
  'IsCircumcenter',
  'IsOrthocenter',
  'IsIncenter',
  'Area',
  'SameRay',
  'LinearIndependent',
  'AffineIndependent',
];

/**
 * Strip Lean comments (`-- ...` and nested `/- ... -/`) while preserving string literals
 * and replacing comments with spaces to keep offsets intact.
 */
export function stripComments(text) {
  let out = '';
  let i = 0;
  let blockDepth = 0;
  let inString = false;

  while (i < text.length) {
    const ch = text[i];
    const next = text[i + 1];

    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++;
        out += '  ';
        i += 2;
      } else if (ch === '-' && next === '/') {
        blockDepth--;
        out += '  ';
        i += 2;
      } else {
        out += ch === '\n' ? '\n' : ' ';
        i++;
      }
      continue;
    }

    if (inString) {
      out += ch;
      if (ch === '\\' && i + 1 < text.length) {
        out += next;
        i += 2;
      } else {
        if (ch === '"') inString = false;
        i++;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
      out += ch;
      i++;
    } else if (ch === '/' && next === '-') {
      blockDepth = 1;
      out += '  ';
      i += 2;
    } else if (ch === '-' && next === '-') {
      while (i < text.length && text[i] !== '\n') {
        out += ' ';
        i++;
      }
    } else {
      out += ch;
      i++;
    }
  }
  return out;
}

/**
 * Strip double-quoted string literal contents while keeping offsets intact.
 */
export function stripStrings(text) {
  let out = '';
  let i = 0;
  let inString = false;

  while (i < text.length) {
    const ch = text[i];
    const next = text[i + 1];
    if (inString) {
      if (ch === '\\' && i + 1 < text.length) {
        out += '  ';
        i += 2;
      } else if (ch === '"') {
        inString = false;
        out += ' ';
        i++;
      } else {
        out += ch === '\n' ? '\n' : ' ';
        i++;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      out += ' ';
      i++;
    } else {
      out += ch;
      i++;
    }
  }
  return out;
}

/**
 * Extract project `import GeometryTest.*` module IDs from a Lean source file.
 */
export function parseFileImports(source) {
  const imports = [];
  const stripped = stripComments(source.replace(/\r\n/g, '\n'));
  for (const line of stripped.split('\n')) {
    const m = line.trim().match(/^import\s+GeometryTest\.([A-Za-z_][\w.]*)/);
    if (m) imports.push(m[1]);
  }
  return imports;
}

/**
 * Extract opened non-system namespaces (`open Foo Bar`) from a Lean source file.
 */
export function parseFileOpenNamespaces(source) {
  const opened = new Set();
  const IGNORED_ROOTS = new Set([
    'scoped',
    'Lean',
    'Meta',
    'Elab',
    'Tactic',
    'Command',
    'Classical',
    'Real',
    'Set',
    'List',
    'Finset',
    'Function',
    'EuclideanGeometry',
    'Affine',
  ]);
  const stripped = stripComments(source.replace(/\r\n/g, '\n'));
  for (const line of stripped.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('open ') || trimmed.startsWith('open scoped ')) continue;
    const rest = trimmed.slice(5).replace(/\b(?:in|hiding|renaming)\b.*$/, '').trim();
    for (const tok of rest.split(/\s+/)) {
      if (!tok || !/^[A-Za-z_][\w.]*$/.test(tok)) continue;
      if (IGNORED_ROOTS.has(tok.split('.')[0])) continue;
      opened.add(tok);
    }
  }
  return [...opened];
}

/**
 * Split text by a delimiter string at top-level delimiter depth (outside (), {}, [], strings).
 */
export function splitTopLevel(text, delimiter) {
  const parts = [];
  let paren = 0;
  let brace = 0;
  let bracket = 0;
  let inString = false;
  let start = 0;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (ch === '\\') {
        i++;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      continue;
    }
    if (ch === '(') paren++;
    else if (ch === ')') paren = Math.max(0, paren - 1);
    else if (ch === '{') brace++;
    else if (ch === '}') brace = Math.max(0, brace - 1);
    else if (ch === '[') bracket++;
    else if (ch === ']') bracket = Math.max(0, bracket - 1);
    else if (
      paren === 0 &&
      brace === 0 &&
      bracket === 0 &&
      text.startsWith(delimiter, i)
    ) {
      // Avoid matching `:=` when delimiter is `:`
      if (delimiter === ':' && (text[i + 1] === '=' || text[i - 1] === ':')) {
        continue;
      }
      parts.push(text.slice(start, i));
      i += delimiter.length - 1;
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts;
}

/**
 * Split a Lean return type into leading top-level implication premises and final conclusion,
 * stopping before quantifiers (`∀`, `∃`), conjunctions (`∧`), or biconditionals (`↔`) so
 * arrows inside `P ↔ ∀ x, ... → ...` or `A ∧ ∀ E, E ∈ L → ...` are never torn apart.
 */
function splitImplicationChain(text) {
  const parts = [];
  let paren = 0;
  let brace = 0;
  let bracket = 0;
  let inString = false;
  let start = 0;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (ch === '\\') i++;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') {
      inString = true;
      continue;
    }
    if (ch === '(') paren++;
    else if (ch === ')') paren = Math.max(0, paren - 1);
    else if (ch === '{') brace++;
    else if (ch === '}') brace = Math.max(0, brace - 1);
    else if (ch === '[') bracket++;
    else if (ch === ']') bracket = Math.max(0, bracket - 1);
    else if (paren === 0 && brace === 0 && bracket === 0) {
      // Once we encounter a top-level quantifier, iff, or conjunction, the remainder is the conclusion
      if (ch === '∀' || ch === '∃' || ch === '↔' || ch === '∧') {
        break;
      }
      if (ch === '→') {
        parts.push(text.slice(start, i));
        start = i + 1;
      }
    }
  }
  parts.push(text.slice(start));
  return parts;
}
function parseBindersAndReturnType(headerRest) {
  const clean = stripComments(headerRest).trim();
  const binders = [];
  let i = 0;
  let returnType = '';

  while (i < clean.length) {
    while (i < clean.length && /\s/.test(clean[i])) i++;
    if (i >= clean.length) break;

    const ch = clean[i];
    if (ch === ':' && clean[i + 1] !== '=') {
      returnType = clean.slice(i + 1).trim();
      break;
    }

    if (ch === '(' || ch === '{' || ch === '[') {
      const open = ch;
      const close = open === '(' ? ')' : open === '{' ? '}' : ']';
      let depth = 0;
      let inString = false;
      const start = i;
      while (i < clean.length) {
        const c = clean[i];
        if (inString) {
          if (c === '\\') i++;
          else if (c === '"') inString = false;
        } else {
          if (c === '"') inString = true;
          else if (c === open) depth++;
          else if (c === close) {
            depth--;
            if (depth === 0) {
              i++;
              break;
            }
          }
        }
        i++;
      }
      binders.push(clean.slice(start, i).trim());
    } else {
      // Fallback: find the next top-level `:`
      const rest = clean.slice(i);
      const colonParts = splitTopLevel(rest, ':');
      if (colonParts.length > 1) {
        returnType = colonParts.slice(1).join(':').trim();
      } else {
        returnType = rest.trim();
      }
      break;
    }
  }

  return { binders, returnType };
}

/**
 * Classify a binder like `{A B C : Point}` or `(h : Sbtw ℝ A B C)` as parameter vs premise.
 */
function classifyBinder(binder) {
  const open = binder[0];
  const inner = binder.slice(1, -1).trim();
  if (open === '[') {
    return { isPremise: false, raw: binder };
  }

  const colonParts = splitTopLevel(inner, ':');
  if (colonParts.length < 2) {
    // Untyped binder like `(A B)`
    return { isPremise: false, raw: binder };
  }

  const lhs = colonParts[0].trim();
  const rhs = colonParts.slice(1).join(':').trim().replace(/\s+/g, ' ');

  if (DATA_TYPE_RE.test(rhs)) {
    return { isPremise: false, raw: binder };
  }

  // Implicit binders `{...}` are usually parameters unless clearly a proposition
  if (open === '{' && !PROP_SIGNAL_RE.test(rhs)) {
    return { isPremise: false, raw: binder };
  }

  // Named proposition or explicit hypothesis
  const isPropLike =
    PROP_SIGNAL_RE.test(rhs) ||
    /^h[A-Za-z0-9_'₀-₉]*(\s+h[A-Za-z0-9_'₀-₉]*)*$/.test(lhs);

  if (isPropLike) {
    return { isPremise: true, expr: rhs, name: lhs, raw: binder };
  }

  return { isPremise: false, raw: binder };
}

function normalizeWhitespace(str) {
  return str
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim();
}

function compactSingleLine(str) {
  return str.replace(/\s+/g, ' ').trim();
}

/**
 * Extract geometry predicate tags present in a Lean statement.
 */
export function extractPredicates(text) {
  const found = [];
  for (const pred of KNOWN_PREDICATES) {
    if (pred === '∠') {
      if (text.includes('∠') || text.includes('EuclideanGeometry.angle') || text.includes('InnerProductGeometry.angle')) {
        found.push('∠');
      }
      continue;
    }
    if (pred === 'Parallel') {
      if (/\bParallel\b/.test(text) || text.includes('∥')) {
        found.push('Parallel');
      }
      continue;
    }
    if (pred === 'Area') {
      if (/\bArea\b/.test(text) || text.includes('△')) {
        found.push('Area');
      }
      continue;
    }
    if (pred === 'Line') {
      if (/\bLine\b/.test(text) || /\bline\b/.test(text) || text.includes('—')) {
        found.push('Line');
      }
      continue;
    }
    if (pred === 'Circle') {
      if (/\bCircle\b/.test(text) || /\bcircle\b/.test(text)) {
        found.push('Circle');
      }
      continue;
    }
    const re = new RegExp(`\\b${pred}\\b`);
    if (re.test(text)) {
      found.push(pred);
    }
  }
  return found;
}

/**
 * Parse `attribute [aesop ... (rule_sets := [Diagram])]` blocks from a Lean file
 * and return a map from declaration name -> rule strategy label.
 */
export function parseDiagramRuleAttributes(source) {
  const ruleMap = new Map();
  const normalized = source.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const m = line.match(
      /^\s*attribute\s+\[aesop\s+(.+?)\s*\(rule_sets\s*:=\s*\[[^\]]*\bDiagram\b[^\]]*\]\)\s*\]\s*(.*)$/
    );
    if (!m) continue;

    // Clean strategy label (drop `(transparency := ...)` noise)
    const strategy = m[1]
      .replace(/\(transparency\s*:=\s*[^)]+\)/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    const names = [];
    const inlineRest = m[2].trim();
    if (inlineRest) {
      names.push(...inlineRest.split(/\s+/).filter(Boolean));
    }

    let j = i + 1;
    while (j < lines.length) {
      const nextLine = lines[j];
      if (!nextLine.trim()) break;
      if (!/^\s+/.test(nextLine)) break;
      if (/^\s*--/.test(nextLine)) {
        j++;
        continue;
      }
      const cleaned = nextLine.replace(/--.*$/, '').trim();
      if (cleaned) {
        names.push(...cleaned.split(/\s+/).filter(Boolean));
      }
      j++;
    }

    for (const rawName of names) {
      ruleMap.set(rawName, strategy);
    }
    i = j - 1;
  }

  return ruleMap;
}

const TOP_LEVEL_CMD_RE =
  /^(?:@\[|(?:private|protected|noncomputable|partial|unsafe|local|scoped)\s+|(?:theorem|lemma|def|abbrev|structure|inductive|class|instance|example|alias|mutual|namespace|section|end|open|export|variable|universe|attribute|macro|macro_rules|notation|infix|infixl|infixr|prefix|postfix|syntax|elab|set_option|import|axiom|opaque|deriving)\b|#)/;

/**
 * Parse a complete `.lean` file and extract all structured theorem/lemma/def/abbrev/structure entries.
 */
export function parseLeanFile(source, fileMeta, options = {}) {
  const normalized = source.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const stripped = stripComments(normalized);
  const strippedLines = stripped.split('\n');
  const diagramRules = parseDiagramRuleAttributes(normalized);

  // Build line start offsets for accurate line-number lookup
  const lineStarts = [0];
  for (let i = 0; i < normalized.length; i++) {
    if (normalized[i] === '\n') lineStarts.push(i + 1);
  }

  const offsetToLine = (offset) => {
    let lo = 0;
    let hi = lineStarts.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (lineStarts[mid] <= offset) lo = mid + 1;
      else hi = mid - 1;
    }
    return hi + 1; // 1-indexed
  };

  const entries = [];
  const scopeStack = []; // { kind: 'namespace' | 'section', name: string }
  let currentSection = null;

  // Pending metadata attached to the upcoming declaration
  let pendingDoc = null; // { text: string, isDocComment: boolean, endLine: number }
  let pendingAttrs = [];

  const getCurrentNamespace = () =>
    scopeStack
      .filter((s) => s.kind === 'namespace' && s.name)
      .map((s) => s.name)
      .join('.');

  let lineIdx = 0;
  while (lineIdx < lines.length) {
    const rawLine = lines[lineIdx];
    const trimmed = rawLine.trim();

    // Blank line: resets non-doc leading comment (unless separated only by attributes)
    if (!trimmed) {
      if (pendingDoc && !pendingDoc.isDocComment) {
        pendingDoc = null;
      }
      lineIdx++;
      continue;
    }

    // Indented lines are inside proofs / bodies; skip unless top-level
    if (/^\s/.test(rawLine)) {
      lineIdx++;
      continue;
    }

    // Block comment `/- ... -/` or `/-- ... -/` or `/-! ... -/`
    if (trimmed.startsWith('/-')) {
      const isModuleDoc = trimmed.startsWith('/-!');
      const isDocComment = trimmed.startsWith('/--');
      const startLineIdx = lineIdx;
      let depth = 0;
      let buf = [];
      let curLine = lineIdx;

      while (curLine < lines.length) {
        const l = lines[curLine];
        buf.push(l);
        for (let k = 0; k < l.length - 1; k++) {
          if (l[k] === '/' && l[k + 1] === '-') {
            depth++;
            k++;
          } else if (l[k] === '-' && l[k + 1] === '/') {
            depth--;
            k++;
          }
        }
        if (depth <= 0) break;
        curLine++;
      }

      const fullComment = buf.join('\n').trim();
      const innerText = fullComment
        .replace(/^\/--?!?/, '')
        .replace(/-\/$/, '')
        .split('\n')
        .map((l) => l.trim())
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (isModuleDoc) {
        pendingDoc = null;
      } else if (/={3,}/.test(innerText)) {
        // Section banner like `/- ========== 1. CENTROID ========= -/`
        currentSection = innerText.replace(/=+/g, '').trim() || currentSection;
        pendingDoc = null;
      } else if (innerText) {
        pendingDoc = {
          text: innerText,
          isDocComment,
          endLine: curLine,
          startLine: startLineIdx,
        };
      }
      lineIdx = curLine + 1;
      continue;
    }

    // Single-line `--` comment
    if (trimmed.startsWith('--')) {
      lineIdx++;
      continue;
    }

    // Namespace / section tracking
    const nsMatch = trimmed.match(/^(namespace|section)\s+([A-Za-z_][\w'.]*)/);
    if (nsMatch) {
      scopeStack.push({ kind: nsMatch[1], name: nsMatch[2] });
      pendingDoc = null;
      pendingAttrs = [];
      lineIdx++;
      continue;
    }

    const endMatch = trimmed.match(/^end(?:\s+([A-Za-z_][\w'.]*))?\s*$/);
    if (endMatch) {
      const targetName = endMatch[1];
      if (!targetName) {
        scopeStack.pop();
      } else {
        for (let s = scopeStack.length - 1; s >= 0; s--) {
          if (scopeStack[s].name === targetName) {
            scopeStack.splice(s, 1);
            break;
          }
        }
      }
      pendingDoc = null;
      pendingAttrs = [];
      lineIdx++;
      continue;
    }

    // Standalone `@[...]` attribute line before a declaration
    if (trimmed.startsWith('@[')) {
      const attrOnlyMatch = trimmed.match(/^(@\[[^\]]+\])\s*$/);
      if (attrOnlyMatch) {
        pendingAttrs.push(attrOnlyMatch[1]);
        lineIdx++;
        continue;
      }
    }

    // Declaration start
    const declMatch = trimmed.match(
      /^(?:(@\[[^\]]+\])\s+)*(?:(private|protected)\s+)?(?:(noncomputable)\s+)?(theorem|lemma|def|abbrev|structure)\s+([A-Za-z_][\w'.₀-₉]*)(.*)$/
    );

    if (!declMatch) {
      // Any other top-level command (import, open, set_option, notation, macro, attribute, example, instance)
      pendingDoc = null;
      pendingAttrs = [];
      lineIdx++;
      continue;
    }

    const inlineAttr = declMatch[1];
    const visibility = declMatch[2] || '';
    const isPrivate = visibility === 'private';
    const isNoncomputable = Boolean(declMatch[3]);
    const kind = declMatch[4];
    const rawDeclName = declMatch[5];
    const attrs = [...pendingAttrs, ...(inlineAttr ? [inlineAttr] : [])];

    // Attach pending doc comment if it's a `/--` doc or immediately precedes the declaration/attrs
    let description = null;
    if (pendingDoc) {
      if (pendingDoc.isDocComment || lineIdx - pendingDoc.endLine <= attrs.length + 1) {
        description = pendingDoc.text;
      }
    }
    pendingDoc = null;
    pendingAttrs = [];

    // Locate start offset of declaration in full source and scan until top-level `:=` or `where`
    const declStartOffset = lineStarts[lineIdx];
    const nameInLine = rawLine.indexOf(rawDeclName);
    const afterNameOffset = declStartOffset + nameInLine + rawDeclName.length;

    let pos = afterNameOffset;
    let paren = 0;
    let brace = 0;
    let bracket = 0;
    let inString = false;
    let blockCommentDepth = 0;
    let terminator = null; // ':=' | 'where'
    let termOffset = normalized.length;

    while (pos < normalized.length) {
      const ch = normalized[pos];
      const next = normalized[pos + 1];

      if (blockCommentDepth > 0) {
        if (ch === '/' && next === '-') {
          blockCommentDepth++;
          pos += 2;
        } else if (ch === '-' && next === '/') {
          blockCommentDepth--;
          pos += 2;
        } else {
          pos++;
        }
        continue;
      }

      if (inString) {
        if (ch === '\\') pos += 2;
        else {
          if (ch === '"') inString = false;
          pos++;
        }
        continue;
      }

      if (ch === '"') {
        inString = true;
        pos++;
        continue;
      }

      if (ch === '/' && next === '-') {
        blockCommentDepth = 1;
        pos += 2;
        continue;
      }

      if (ch === '-' && next === '-') {
        while (pos < normalized.length && normalized[pos] !== '\n') pos++;
        continue;
      }

      if (ch === '(') paren++;
      else if (ch === ')') paren = Math.max(0, paren - 1);
      else if (ch === '{') brace++;
      else if (ch === '}') brace = Math.max(0, brace - 1);
      else if (ch === '[') bracket++;
      else if (ch === ']') bracket = Math.max(0, bracket - 1);
      else if (paren === 0 && brace === 0 && bracket === 0) {
        if (ch === ':' && next === '=') {
          terminator = ':=';
          termOffset = pos;
          break;
        }
        if (
          (kind === 'def' || kind === 'abbrev') &&
          ch === '\n'
        ) {
          // Detect equation-compiler pattern match arms (`\n  | ...`) without `:=`
          let k = pos + 1;
          while (k < normalized.length && (normalized[k] === ' ' || normalized[k] === '\t')) k++;
          if (k > pos + 1 && normalized[k] === '|') {
            terminator = '|';
            termOffset = pos;
            break;
          }
        }
        if (
          kind === 'structure' &&
          normalized.startsWith('where', pos) &&
          (pos === 0 || /\s/.test(normalized[pos - 1])) &&
          (pos + 5 >= normalized.length || /\s/.test(normalized[pos + 5]))
        ) {
          terminator = 'where';
          termOffset = pos;
          break;
        }
      }

      pos++;
    }

    const headerRest = normalized.slice(afterNameOffset, termOffset);
    const { binders, returnType } = parseBindersAndReturnType(headerRest);

    const params = [];
    const premises = [];

    for (const b of binders) {
      const classified = classifyBinder(b);
      if (classified.isPremise) {
        premises.push(classified.expr);
      } else {
        params.push(classified.raw);
      }
    }

    let conclusion = '';
    let isIff = false;
    let iffSides;
    let defBody = null;

    if (kind === 'theorem' || kind === 'lemma') {
      const arrowParts = splitImplicationChain(returnType)
        .map(compactSingleLine)
        .filter(Boolean);
      if (arrowParts.length > 1) {
        for (let a = 0; a < arrowParts.length - 1; a++) {
          premises.push(arrowParts[a]);
        }
        conclusion = arrowParts[arrowParts.length - 1];
      } else {
        conclusion = compactSingleLine(returnType);
      }

      const iffParts = splitTopLevel(conclusion, '↔');
      if (iffParts.length === 2) {
        isIff = true;
        iffSides = [compactSingleLine(iffParts[0]), compactSingleLine(iffParts[1])];
      }
    } else if (kind === 'structure' && terminator === 'where') {
      // Collect indented structure fields
      const whereLine = offsetToLine(termOffset); // 1-indexed
      const fields = [];
      let fLine = whereLine; // 0-indexed next line
      while (fLine < lines.length) {
        const fl = lines[fLine];
        if (!fl.trim()) break;
        if (!/^\s+/.test(fl)) break;
        fields.push(fl);
        fLine++;
      }
      defBody = fields.join('\n');
      conclusion = compactSingleLine(fields.join(' ; ')) || compactSingleLine(returnType);
    } else if ((kind === 'def' || kind === 'abbrev') && terminator === '|') {
      // Collect equation-compiler pattern-matching arms (`  | ... => ...`)
      const startLine = offsetToLine(termOffset); // 1-indexed line of header end -> 0-indexed next line
      const armLines = [];
      let aLine = startLine;
      while (aLine < lines.length && armLines.length < 10) {
        const al = lines[aLine];
        if (!al.trim()) break;
        if (!/^\s+/.test(al)) break;
        armLines.push(al);
        aLine++;
      }
      defBody = armLines.join('\n');
      conclusion = compactSingleLine(armLines.join(' ')) || compactSingleLine(returnType);
    } else if ((kind === 'def' || kind === 'abbrev') && terminator === ':=') {
      // Collect short definition body (up to first blank line or next top-level line, max 10 lines)
      const afterAssign = normalized.slice(termOffset + 2);
      const afterLines = afterAssign.split('\n');
      const bodyLines = [];
      if (afterLines[0] && afterLines[0].trim()) {
        bodyLines.push(afterLines[0].trim());
      }
      for (let b = 1; b < afterLines.length && bodyLines.length < 10; b++) {
        const bl = afterLines[b];
        if (!bl.trim()) break;
        if (!/^\s+/.test(bl)) break;
        bodyLines.push(bl);
      }
      defBody = bodyLines.join('\n').trim();
      conclusion = compactSingleLine(defBody || returnType);
    } else {
      conclusion = compactSingleLine(returnType);
    }

    // Build clean display statement
    const prefixParts = [];
    if (isPrivate) prefixParts.push('private');
    if (isNoncomputable) prefixParts.push('noncomputable');
    prefixParts.push(kind);
    prefixParts.push(rawDeclName);
    let statement = `${prefixParts.join(' ')}${headerRest}`.trimEnd();
    if (kind === 'structure' && defBody) {
      statement = `${statement} where\n${defBody}`;
    } else if ((kind === 'def' || kind === 'abbrev') && terminator === '|' && defBody) {
      statement = `${statement}\n${defBody}`;
    } else if ((kind === 'def' || kind === 'abbrev') && defBody) {
      const multiline = defBody.includes('\n');
      statement = multiline ? `${statement} :=\n  ${defBody.replace(/\n/g, '\n')}` : `${statement} := ${defBody}`;
    }
    statement = normalizeWhitespace(statement);

    const ns = getCurrentNamespace();
    const fullName = ns ? `${ns}.${rawDeclName}` : rawDeclName;
    const declLine = lineIdx + 1;

    // Look up Aesop [Diagram] rule set tag
    const diagramRule =
      diagramRules.get(fullName) ||
      diagramRules.get(rawDeclName) ||
      undefined;

    const predicates = extractPredicates(
      `${premises.join(' ')} ${conclusion} ${statement}`
    );

    const signatureHash = crypto
      .createHash('sha256')
      .update(`${fullName}|${params.join(' ')}|${premises.join(' -> ')}|${conclusion}`)
      .digest('hex')
      .slice(0, 12);

    let rawBody;
    if (options.includeRawBody) {
      const termLineIdx = Math.max(lineIdx, offsetToLine(termOffset) - 1);
      let endLineIdx = strippedLines.length;
      for (let k = Math.max(lineIdx + 1, termLineIdx); k < strippedLines.length; k++) {
        if (k > lineIdx && TOP_LEVEL_CMD_RE.test(strippedLines[k])) {
          endLineIdx = k;
          break;
        }
      }
      const declEndOffset =
        endLineIdx < lineStarts.length ? lineStarts[endLineIdx] : normalized.length;
      rawBody = stripStrings(stripped.slice(afterNameOffset, declEndOffset));
    }

    entries.push({
      id: `${fileMeta.id}::${fullName}`,
      fileId: fileMeta.id,
      relPath: fileMeta.relPath,
      absPath: fileMeta.absPath,
      line: declLine,
      kind,
      isPrivate,
      namespace: ns,
      name: rawDeclName,
      fullName,
      section: currentSection,
      description,
      statement,
      params,
      premises,
      conclusion,
      isIff,
      ...(iffSides ? { iffSides } : {}),
      predicates,
      ...(diagramRule ? { diagramRule } : {}),
      ...(attrs.length > 0 ? { attributes: attrs } : {}),
      signatureHash,
      ...(options.includeRawBody ? { _rawBody: rawBody } : {}),
    });

    // Advance lineIdx past the declaration header
    lineIdx = Math.max(lineIdx + 1, offsetToLine(termOffset));
  }

  // Deduplicate IDs if a file defines the same private name twice
  const seenIds = new Map();
  for (const e of entries) {
    const count = seenIds.get(e.id) || 0;
    if (count > 0) {
      e.id = `${e.id}::L${e.line}`;
    }
    seenIds.set(e.id, count + 1);
  }

  return entries;
}

const GENERIC_DOT_METHODS = new Set([
  'symm',
  'trans',
  'refl',
  'comm',
  "comm'",
  'ext',
  'mp',
  'mpr',
  'left',
  'right',
  'ne_left',
  'ne_right',
  '1',
  '2',
  'reverse',
  'sublist',
  'length',
  'map',
  'mem',
  'ne',
  'eq',
  'lt',
  'le',
  'gt',
  'ge',
  'neg',
  'add',
  'sub',
  'mul',
  'div',
  'inv',
  'zero',
  'one',
  'top',
  'bot',
  'coe',
  'val',
  'mk',
  'rec',
  'casesOn',
  'elim',
  'intro',
  'inl',
  'inr',
  'fst',
  'snd',
  'head',
  'tail',
  'nil',
  'cons',
  'some',
  'none',
  'toList',
  'toFinset',
  'toSet',
  'of_eq',
  'of_ne',
  'not',
  'and',
  'or',
  'iff',
  'size',
  'push',
  'get',
  'set',
  'foldl',
  'foldr',
  'filter',
  'any',
  'all',
  'find',
  'contains',
  'isEmpty',
  'toString',
  'repr',
]);

const CUSTOM_NOTATION_DEPS = [
  { symbol: 'reflex∠', targetFullName: 'reflexAngle' },
  { symbol: '∥', targetFullName: 'Parallel' },
  { symbol: ') ⟂ (', targetFullName: 'Perp' },
  { symbol: '△', targetFullName: 'AreaOfTriangle' },
  { symbol: '—', targetFullName: 'Construct.line' },
  { symbol: '⊙', targetFullName: 'Construct.circle' },
  { symbol: 'geo_perp', targetFullName: 'GeoPerp.evalGeoPerp' },
];

const IDENT_PATH_RE = /[A-Za-z_][\w'₀-₉]*(?:\.[A-Za-z_][\w'₀-₉]*)*/g;
const DOT_SUFFIX_RE = /\.([A-Za-z_][\w'₀-₉]*)/g;

/**
 * Compute `dependsOn` and `usedBy` project-local dependency ID lists across all parsed entries.
 *
 * @param {Array} entries - Parsed entries with `_rawBody` attached (via `{ includeRawBody: true }`).
 * @param {Map<string, { imports: string[], openNamespaces: string[], order: number }>} fileInfoMap
 */
export function computeDependencies(entries, fileInfoMap = new Map()) {
  const byId = new Map(entries.map((e) => [e.id, e]));
  const byFullName = new Map();
  for (const e of entries) {
    if (!byFullName.has(e.fullName)) byFullName.set(e.fullName, e);
  }

  // Compute transitive imports per fileId
  const transitiveImports = new Map();
  for (const [fileId] of fileInfoMap) {
    const visited = new Set();
    const stack = [...(fileInfoMap.get(fileId)?.imports || [])];
    while (stack.length > 0) {
      const imp = stack.pop();
      if (!imp || imp === fileId || visited.has(imp)) continue;
      visited.add(imp);
      const next = fileInfoMap.get(imp)?.imports || [];
      for (const n of next) {
        if (!visited.has(n)) stack.push(n);
      }
    }
    transitiveImports.set(fileId, visited);
  }

  // Index declarations by scope prefix -> relative name -> entries[]
  // e.g. namespace "Construct.SystemE", name "foo":
  //   scope "" -> "Construct.SystemE.foo"
  //   scope "Construct" -> "SystemE.foo"
  //   scope "Construct.SystemE" -> "foo"
  const scopedIndex = new Map();
  const addScoped = (scope, relName, entry) => {
    let bucket = scopedIndex.get(scope);
    if (!bucket) {
      bucket = new Map();
      scopedIndex.set(scope, bucket);
    }
    let list = bucket.get(relName);
    if (!list) {
      list = [];
      bucket.set(relName, list);
    }
    list.push(entry);
  };

  // Index dotted methods (e.g. `IsCyclicQuad.opp_angs`) by trailing method name
  const dotMethodIndex = new Map();

  for (const e of entries) {
    addScoped('', e.fullName, e);
    if (e.namespace) {
      const parts = e.namespace.split('.');
      for (let i = 0; i < parts.length; i++) {
        const scope = parts.slice(0, i + 1).join('.');
        const remNs = parts.slice(i + 1).join('.');
        const rel = remNs ? `${remNs}.${e.name}` : e.name;
        addScoped(scope, rel, e);
      }
    }

    const lastDot = e.name.lastIndexOf('.');
    if (lastDot > 0) {
      const ownerShort = e.name.slice(0, lastDot);
      const methodName = e.name.slice(lastDot + 1);
      if (methodName && !GENERIC_DOT_METHODS.has(methodName)) {
        const ownerFull = e.namespace ? `${e.namespace}.${ownerShort}` : ownerShort;
        let list = dotMethodIndex.get(methodName);
        if (!list) {
          list = [];
          dotMethodIndex.set(methodName, list);
        }
        list.push({ entry: e, ownerFull });
      }
    }
  }

  const isVisible = (src, cand, visibleImports) => {
    if (cand.id === src.id) return false;
    const srcKey = src._importKey || src.fileId;
    const candKey = cand._importKey || cand.fileId;
    if (candKey === srcKey) {
      return cand.line < src.line;
    }
    if (cand.isPrivate) return false;
    if (visibleImports) return visibleImports.has(candKey);
    return true;
  };

  const getActiveScopes = (src) => {
    const scopes = [];
    const seen = new Set();
    const push = (s) => {
      if (!seen.has(s)) {
        seen.add(s);
        scopes.push(s);
      }
    };
    if (src.namespace) {
      const parts = src.namespace.split('.');
      for (let i = parts.length; i >= 1; i--) {
        push(parts.slice(0, i).join('.'));
      }
    }
    const openNs = fileInfoMap.get(src._importKey || src.fileId)?.openNamespaces || [];
    for (const ns of openNs) {
      push(ns);
    }
    push('');
    return scopes;
  };

  const resolveToken = (token, src, activeScopes, visibleImports) => {
    const srcKey = src._importKey || src.fileId;
    for (const scope of activeScopes) {
      const bucket = scopedIndex.get(scope);
      if (!bucket) continue;
      const cands = bucket.get(token);
      if (!cands) continue;
      const visible = cands.filter((c) => isVisible(src, c, visibleImports));
      if (visible.length === 0) continue;
      // Prefer same-file declaration (closest preceding line) over imported file
      const sameFile = visible.filter((c) => (c._importKey || c.fileId) === srcKey);
      if (sameFile.length > 0) {
        sameFile.sort((a, b) => b.line - a.line);
        return sameFile[0];
      }
      return visible[0];
    }
    return null;
  };

  const usedByMap = new Map();
  for (const e of entries) {
    usedByMap.set(e.id, new Set());
  }

  const isDefKind = (k) => k === 'def' || k === 'abbrev' || k === 'structure';
  const fileOrder = (fid) => fileInfoMap.get(fid)?.order ?? 999;

  const sortDeps = (ids) =>
    [...ids].sort((aId, bId) => {
      const a = byId.get(aId);
      const b = byId.get(bId);
      if (!a || !b) return aId.localeCompare(bId);
      const aDef = isDefKind(a.kind) ? 1 : 0;
      const bDef = isDefKind(b.kind) ? 1 : 0;
      if (aDef !== bDef) return aDef - bDef;
      // Keep ubiquitous `Point` at the very end of definitions
      const aPoint = a.fullName === 'Point' ? 1 : 0;
      const bPoint = b.fullName === 'Point' ? 1 : 0;
      if (aPoint !== bPoint) return aPoint - bPoint;
      const fo = fileOrder(a.fileId) - fileOrder(b.fileId);
      if (fo !== 0) return fo;
      return a.line - b.line;
    });

  const sortUsedBy = (srcFileId, ids) =>
    [...ids].sort((aId, bId) => {
      const a = byId.get(aId);
      const b = byId.get(bId);
      if (!a || !b) return aId.localeCompare(bId);
      const aSame = a.fileId === srcFileId ? 0 : 1;
      const bSame = b.fileId === srcFileId ? 0 : 1;
      if (aSame !== bSame) return aSame - bSame;
      const fo = fileOrder(a.fileId) - fileOrder(b.fileId);
      if (fo !== 0) return fo;
      return a.line - b.line;
    });

  for (const src of entries) {
    const rawBody = src._rawBody ?? src.statement ?? '';
    const srcKey = src._importKey || src.fileId;
    const visibleImports = fileInfoMap.has(srcKey)
      ? transitiveImports.get(srcKey)
      : null;
    const activeScopes = getActiveScopes(src);
    const depIds = new Set();

    // 1. Direct & qualified identifier paths
    const seenPaths = new Set();
    for (const match of rawBody.matchAll(IDENT_PATH_RE)) {
      const pathStr = match[0];
      if (seenPaths.has(pathStr)) continue;
      seenPaths.add(pathStr);

      const resolved = resolveToken(pathStr, src, activeScopes, visibleImports);
      if (resolved) {
        depIds.add(resolved.id);
      }

      // If dotted path (e.g. `IsCyclicQuad.opp_angs` or `Line.Perp`), also check owner prefix
      if (pathStr.includes('.')) {
        const segs = pathStr.split('.');
        for (let len = segs.length - 1; len >= 1; len--) {
          const prefix = segs.slice(0, len).join('.');
          const prefixResolved = resolveToken(prefix, src, activeScopes, visibleImports);
          if (prefixResolved) {
            depIds.add(prefixResolved.id);
            break;
          }
        }
      }
    }

    // 2. Custom project notations
    for (const { symbol, targetFullName } of CUSTOM_NOTATION_DEPS) {
      if (!rawBody.includes(symbol)) continue;
      const cand = byFullName.get(targetFullName);
      if (cand && isVisible(src, cand, visibleImports)) {
        depIds.add(cand.id);
      }
    }

    // 3. Dot-notation method calls (e.g. `h.opp_angs`, `h.isConvexQuad`, `L.Perp`)
    // Resolve iteratively (up to 2 passes for chained calls like `h.isParallelogram.opp_sides`)
    const dotMethods = new Set();
    for (const m of rawBody.matchAll(DOT_SUFFIX_RE)) {
      const method = m[1];
      if (!GENERIC_DOT_METHODS.has(method) && dotMethodIndex.has(method)) {
        dotMethods.add(method);
      }
    }

    if (dotMethods.size > 0) {
      for (let pass = 0; pass < 2; pass++) {
        const referencedOwners = new Set();
        for (const id of depIds) {
          const d = byId.get(id);
          if (d) referencedOwners.add(d.fullName);
        }
        // Also include the owner of `src` itself if `src` is a dotted method
        const srcLastDot = src.name.lastIndexOf('.');
        if (srcLastDot > 0) {
          const srcOwnerShort = src.name.slice(0, srcLastDot);
          referencedOwners.add(src.namespace ? `${src.namespace}.${srcOwnerShort}` : srcOwnerShort);
        }

        let addedAny = false;
        for (const method of dotMethods) {
          const cands = (dotMethodIndex.get(method) || []).filter(({ entry: cand }) =>
            isVisible(src, cand, visibleImports)
          );
          let matchedByOwner = false;
          for (const { entry: cand, ownerFull } of cands) {
            if (referencedOwners.has(ownerFull)) {
              matchedByOwner = true;
              if (!depIds.has(cand.id)) {
                depIds.add(cand.id);
                addedAny = true;
              }
            }
          }
          // Fallback: if a distinctive dot-method name (>= 8 chars) has a unique visible project declaration
          if (!matchedByOwner && cands.length === 1 && method.length >= 8) {
            const cand = cands[0].entry;
            if (!depIds.has(cand.id)) {
              depIds.add(cand.id);
              addedAny = true;
            }
          }
        }
        if (!addedAny) break;
      }
    }

    depIds.delete(src.id);
    src.dependsOn = sortDeps(depIds);
    for (const depId of src.dependsOn) {
      usedByMap.get(depId)?.add(src.id);
    }
  }

  for (const e of entries) {
    e.usedBy = sortUsedBy(e.fileId, usedByMap.get(e.id) || []);
  }
}
