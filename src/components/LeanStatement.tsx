import React from 'react';

const TOKEN_RE =
  /(\b(?:private|protected|noncomputable|theorem|lemma|def|abbrev|structure|where|by|fun|let|in|if|then|else|forall|exists)\b|\b(?:Point|Line|Circle|Prop|Set|List|Fin|ℝ|ℕ|ℤ)\b|[∀∃→↔∧∨¬≠≤≥∈∉∥∠△°—]|:=)/g;

const KEYWORDS = new Set([
  'private',
  'protected',
  'noncomputable',
  'theorem',
  'lemma',
  'def',
  'abbrev',
  'structure',
  'where',
  'by',
  'fun',
  'let',
  'in',
  'if',
  'then',
  'else',
  'forall',
  'exists',
]);

const TYPES = new Set(['Point', 'Line', 'Circle', 'Prop', 'Set', 'List', 'Fin', 'ℝ', 'ℕ', 'ℤ']);

export interface LeanStatementProps {
  code: string;
}

export const LeanStatement: React.FC<LeanStatementProps> = ({ code }) => {
  const parts = code.split(TOKEN_RE);

  return (
    <pre className="lean-code">
      <code>
        {parts.map((part, idx) => {
          if (!part) return null;
          if (KEYWORDS.has(part)) {
            return (
              <span key={idx} className="tok-kw">
                {part}
              </span>
            );
          }
          if (TYPES.has(part)) {
            return (
              <span key={idx} className="tok-type">
                {part}
              </span>
            );
          }
          if (part === ':=' || /^[∀∃→↔∧∨¬≠≤≥∈∉∥∠△°—]$/.test(part)) {
            return (
              <span key={idx} className="tok-op">
                {part}
              </span>
            );
          }
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        })}
      </code>
    </pre>
  );
};
