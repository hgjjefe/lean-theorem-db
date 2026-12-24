import React, { useState } from 'react';
import type { DiagramSpec } from '../types/diagram';
import { isDefinitionKind, type TheoremEntry } from '../types/theorem';
import { GeometryDiagram } from './GeometryDiagram';
import { LeanStatement } from './LeanStatement';

export interface TheoremCardProps {
  rowNumber?: number;
  entry: TheoremEntry;
  diagram?: DiagramSpec;
  entryLookup?: Map<string, TheoremEntry>;
  matchedFields?: Array<'name' | 'description' | 'premises' | 'conclusion'>;
  expanded?: boolean;
  onToggleExpand?: () => void;
  onSelectDependency?: (target: TheoremEntry) => void;
  showNameHeader?: boolean;
  showPremiseConclusion?: boolean;
  showFileLine?: boolean;
  showDiagramInline?: boolean;
  onExpandDiagram?: (entry: TheoremEntry, diagram: DiagramSpec) => void;
}

const USED_BY_PREVIEW_LIMIT = 16;

export const TheoremCard: React.FC<TheoremCardProps> = ({
  rowNumber,
  entry,
  diagram,
  entryLookup,
  matchedFields = [],
  expanded: controlledExpanded,
  onToggleExpand,
  onSelectDependency,
  showNameHeader = false,
  showPremiseConclusion = false,
  showFileLine = false,
  showDiagramInline = false,
  onExpandDiagram,
}) => {
  const [localExpanded, setLocalExpanded] = useState(false);
  const [showAllUsedBy, setShowAllUsedBy] = useState(false);
  const expanded = controlledExpanded ?? localExpanded;
  const toggleExpanded = () => {
    if (onToggleExpand) onToggleExpand();
    else setLocalExpanded((prev) => !prev);
  };
  const [copiedStmt, setCopiedStmt] = useState(false);

  const handleCopyStmt = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(entry.statement);
      setCopiedStmt(true);
      window.setTimeout(() => setCopiedStmt(false), 1400);
    } catch {
      // Clipboard API may be unavailable in non-HTTPS or headless environments
    }
  };

  const handleRowClick = (e: React.MouseEvent) => {
    // Do not toggle when clicking interactive controls or dragging to select text
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, select, .diagram-wrapper')) {
      return;
    }
    const selection = typeof window !== 'undefined' ? window.getSelection() : null;
    if (selection && selection.toString().length > 0) {
      return;
    }
    toggleExpanded();
  };

  const vscodeHref = `vscode://file/${entry.absPath}:${entry.line}`;
  const displayFile = entry.relPath.replace(/^GeometryTest\/(?:Theory\/)?/, '');
  const isDef = isDefinitionKind(entry.kind);
  const hasCompactBadges =
    !showNameHeader &&
    !expanded &&
    (showFileLine || entry.isPrivate || Boolean(entry.diagramRule));

  const dependsOnEntries: TheoremEntry[] = (entry.dependsOn ?? [])
    .map((id) => entryLookup?.get(id))
    .filter((item): item is TheoremEntry => Boolean(item));
  const usedByEntries: TheoremEntry[] = (entry.usedBy ?? [])
    .map((id) => entryLookup?.get(id))
    .filter((item): item is TheoremEntry => Boolean(item));
  const visibleUsedBy = showAllUsedBy
    ? usedByEntries
    : usedByEntries.slice(0, USED_BY_PREVIEW_LIMIT);
  const hiddenUsedByCount = usedByEntries.length - visibleUsedBy.length;

  const renderDepChip = (dep: TheoremEntry, direction: 'depends' | 'usedBy') => {
    const depIsDef = isDefinitionKind(dep.kind);
    const depFile = dep.relPath.replace(/^GeometryTest\/(?:Theory\/)?/, '');
    const idParts = dep.id.split('::');
    const chipLabel =
      idParts.length === 3 ? `${dep.fullName} (${idParts[1]})` : dep.fullName;
    const chipClass = [
      'dep-chip',
      direction === 'usedBy'
        ? depIsDef
          ? 'dep-chip-used-def'
          : 'dep-chip-used-thm'
        : depIsDef
          ? 'dep-chip-def'
          : 'dep-chip-thm',
      dep.isPrivate ? 'dep-chip-private' : '',
    ]
      .filter(Boolean)
      .join(' ');
    return (
      <button
        key={dep.id}
        type="button"
        className={chipClass}
        onClick={(e) => {
          e.stopPropagation();
          onSelectDependency?.(dep);
        }}
        title={`${dep.kind}${dep.isPrivate ? ' (private)' : ''} · ${depFile}:${dep.line} — Click to jump`}
      >
        {chipLabel}
      </button>
    );
  };

  return (
    <article
      className={`theorem-card ${diagram ? 'theorem-card-has-diagram' : ''} ${
        !showNameHeader ? 'theorem-card-compact' : ''
      } ${expanded ? 'theorem-card-expanded' : ''}`}
      onClick={handleRowClick}
    >
      {rowNumber !== undefined && (
        <button
          type="button"
          className="row-index-cell"
          onClick={(e) => {
            e.stopPropagation();
            toggleExpanded();
          }}
          aria-expanded={expanded}
          aria-label={`Row ${rowNumber}: ${expanded ? 'collapse' : 'expand'} details for ${entry.fullName}`}
          title={expanded ? 'Click to collapse details' : 'Click to expand diagram & details'}
        >
          <span className="row-chevron" aria-hidden="true">
            {expanded ? '▾' : '▸'}
          </span>
          <span className="row-num">{rowNumber}</span>
          {diagram && (
            <span className="row-diag-dot" title="Has SVG diagram" aria-hidden="true" />
          )}
        </button>
      )}

      <div className="row-content-cell">
        {showNameHeader && (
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

            {showFileLine && (
              <div className="card-actions">
                <span className="file-line-pill" title={entry.relPath}>
                  {displayFile}:{entry.line}
                </span>
              </div>
            )}
          </header>
        )}

        {entry.description && <p className="theorem-description">{entry.description}</p>}

        <div className={`card-body ${showDiagramInline && !expanded && diagram ? 'card-body-split' : ''}`}>
          <div className="card-code-col">
            <div className="statement-box">
              <LeanStatement code={entry.statement} />
              <div className="statement-actions">
                <button
                  type="button"
                  className="stmt-action-btn"
                  onClick={handleCopyStmt}
                  title="Copy full Lean statement"
                >
                  {copiedStmt ? 'Copied' : 'Copy'}
                </button>
                <a
                  className="stmt-action-btn"
                  href={vscodeHref}
                  onClick={(e) => e.stopPropagation()}
                  title={`Open ${entry.relPath} at line ${entry.line} in VS Code`}
                >
                  VS Code ↗
                </a>
              </div>
            </div>

            {!isDef && showPremiseConclusion && !expanded && (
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

            {hasCompactBadges && (
              <div className="card-compact-meta">
                {showFileLine && (
                  <span className="file-line-pill" title={entry.relPath}>
                    {displayFile}:{entry.line}
                  </span>
                )}
                {entry.isPrivate && <span className="private-badge">private</span>}
                {entry.diagramRule && (
                  <span
                    className="diagram-rule-badge"
                    title={`Active in Aesop [Diagram] tactic rule set: ${entry.diagramRule}`}
                  >
                    [Diagram: {entry.diagramRule}]
                  </span>
                )}
              </div>
            )}
          </div>

          {showDiagramInline && !expanded && diagram && (
            <div className="card-diagram-col">
              <GeometryDiagram
                spec={diagram}
                width={340}
                height={210}
                interactive
                onClick={() => onExpandDiagram?.(entry, diagram)}
              />
            </div>
          )}
        </div>

        {expanded && (
          <div className={`expanded-drawer ${diagram ? 'expanded-drawer-split' : ''}`}>
            <div className="expanded-details-col">
              <div className="expanded-meta-row">
                <span className={`kind-badge kind-${entry.kind}`}>{entry.kind}</span>
                {entry.isPrivate && <span className="private-badge">private</span>}
                <code className="expanded-fullname">{entry.fullName}</code>
                <span className="file-line-pill" title={entry.relPath}>
                  {displayFile}:{entry.line}
                </span>
                {entry.diagramRule && (
                  <span
                    className="diagram-rule-badge"
                    title={`Active in Aesop [Diagram] tactic rule set: ${entry.diagramRule}`}
                  >
                    [Diagram: {entry.diagramRule}]
                  </span>
                )}
              </div>

              {entry.section && (
                <div className="expanded-section-line">
                  <span className="expanded-meta-label">Section</span>
                  <span>{entry.section}</span>
                </div>
              )}

              {entry.params.length > 0 && (
                <div className="expanded-section-line">
                  <span className="expanded-meta-label">Params</span>
                  <code>{entry.params.join(' ')}</code>
                </div>
              )}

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

              {entryLookup && (
                <div className="dep-block">
                  <div className="dep-row">
                    <span className="expanded-meta-label dep-label dep-label-depends">
                      Depends on
                      {dependsOnEntries.length > 0 && (
                        <span className="dep-count">{dependsOnEntries.length}</span>
                      )}
                    </span>
                    <div className="dep-chips">
                      {dependsOnEntries.length > 0 ? (
                        dependsOnEntries.map((dep) => renderDepChip(dep, 'depends'))
                      ) : (
                        <span className="pc-none">None (Mathlib / root)</span>
                      )}
                    </div>
                  </div>

                  {usedByEntries.length > 0 && (
                    <div className="dep-row">
                      <span className="expanded-meta-label dep-label dep-label-usedby">
                        Used by
                        <span className="dep-count">{usedByEntries.length}</span>
                      </span>
                      <div className="dep-chips">
                        {visibleUsedBy.map((dep) => renderDepChip(dep, 'usedBy'))}
                        {hiddenUsedByCount > 0 && (
                          <button
                            type="button"
                            className="dep-more-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              setShowAllUsedBy(true);
                            }}
                          >
                            +{hiddenUsedByCount} more
                          </button>
                        )}
                        {showAllUsedBy && usedByEntries.length > USED_BY_PREVIEW_LIMIT && (
                          <button
                            type="button"
                            className="dep-more-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              setShowAllUsedBy(false);
                            }}
                          >
                            Show less
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {diagram && (
              <div className="card-diagram-col">
                <GeometryDiagram
                  spec={diagram}
                  width={340}
                  height={210}
                  interactive
                  onClick={() => onExpandDiagram?.(entry, diagram)}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
};
