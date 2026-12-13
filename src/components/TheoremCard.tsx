import React, { useState } from 'react';
import type { DiagramSpec } from '../types/diagram';
import { isDefinitionKind, type TheoremEntry } from '../types/theorem';
import { GeometryDiagram } from './GeometryDiagram';
import { LeanStatement } from './LeanStatement';

export interface TheoremCardProps {
  entry: TheoremEntry;
  diagram?: DiagramSpec;
  matchedFields?: Array<'name' | 'description' | 'premises' | 'conclusion'>;
  onExpandDiagram?: (entry: TheoremEntry, diagram: DiagramSpec) => void;
}

export const TheoremCard: React.FC<TheoremCardProps> = ({
  entry,
  diagram,
  matchedFields = [],
  onExpandDiagram,
}) => {
  const [copiedKey, setCopiedKey] = useState<'name' | 'stmt' | null>(null);

  const handleCopy = async (text: string, key: 'name' | 'stmt') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1400);
    } catch {
      // Clipboard API may be unavailable in non-HTTPS or headless environments
    }
  };

  const vscodeHref = `vscode://file/${entry.absPath}:${entry.line}`;
  const isDef = isDefinitionKind(entry.kind);

  return (
    <article className={`theorem-card ${diagram ? 'theorem-card-has-diagram' : ''}`}>
      <header className="card-header">
        <div className="card-title-group">
          <span className={`kind-badge kind-${entry.kind}`}>{entry.kind}</span>
          {entry.isPrivate && <span className="private-badge">private</span>}
          <h3 className="theorem-name">{entry.fullName}</h3>
          {entry.diagramRule && (
            <span
              className="diagram-rule-badge"
              title={`Active in Aesop [Diagram] tactic rule set: ${entry.diagramRule}`}
            >
              [Diagram: {entry.diagramRule}]
            </span>
          )}
        </div>

        <div className="card-actions">
          <span className="file-line-pill" title={entry.relPath}>
            {entry.fileId}.lean:{entry.line}
          </span>
          <button
            type="button"
            className="action-btn"
            onClick={() => handleCopy(entry.fullName, 'name')}
            title="Copy theorem name"
          >
            {copiedKey === 'name' ? 'Copied!' : 'Copy name'}
          </button>
          <a
            className="action-btn action-link"
            href={vscodeHref}
            title={`Open ${entry.relPath} at line ${entry.line} in VS Code`}
          >
            VS Code ↗
          </a>
        </div>
      </header>

      {entry.description && <p className="theorem-description">{entry.description}</p>}

      <div className={`card-body ${diagram ? 'card-body-split' : ''}`}>
        <div className="card-code-col">
          <div className="statement-box">
            <LeanStatement code={entry.statement} />
            <button
              type="button"
              className="copy-stmt-btn"
              onClick={() => handleCopy(entry.statement, 'stmt')}
              title="Copy full Lean statement"
            >
              {copiedKey === 'stmt' ? 'Copied' : 'Copy'}
            </button>
          </div>

          {!isDef && (
            <div className="pc-breakdown">
              <div
                className={`pc-row ${
                  matchedFields.includes('premises') ? 'pc-row-highlighted' : ''
                }`}
              >
                <span className="pc-label pc-label-premise">Premises</span>
                <div className="pc-chips">
                  {entry.premises.length > 0 ? (
                    entry.premises.map((p, idx) => (
                      <code key={idx} className="pc-chip pc-chip-premise">
                        {p}
                      </code>
                    ))
                  ) : (
                    <span className="pc-none">None (unconditional)</span>
                  )}
                </div>
              </div>

              <div
                className={`pc-row ${
                  matchedFields.includes('conclusion') ? 'pc-row-highlighted' : ''
                }`}
              >
                <span className="pc-label pc-label-conclusion">
                  {entry.isIff ? 'Iff (↔)' : 'Conclusion'}
                </span>
                <div className="pc-chips">
                  <code className="pc-chip pc-chip-conclusion">{entry.conclusion}</code>
                </div>
              </div>
            </div>
          )}
        </div>

        {diagram && (
          <div className="card-diagram-col">
            <GeometryDiagram
              spec={diagram}
              width={320}
              height={200}
              interactive
              onClick={() => onExpandDiagram?.(entry, diagram)}
            />
          </div>
        )}
      </div>
    </article>
  );
};
