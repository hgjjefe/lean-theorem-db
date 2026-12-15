import React from 'react';

export interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  scopeLabel?: string;
  showAllDiagrams?: boolean;
  onToggleShowAllDiagrams?: () => void;
  diagramSize?: number;
  onDiagramSizeChange?: (size: number) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  compact?: boolean;
}

const PAGE_SIZE_OPTIONS = [25, 50, 100, 0] as const; // 0 = All

function buildPageNumbers(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push('ellipsis');
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < total - 1) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

export const Pagination: React.FC<PaginationProps> = ({
  page,
  totalPages,
  totalItems,
  pageSize,
  scopeLabel,
  showAllDiagrams,
  onToggleShowAllDiagrams,
  diagramSize,
  onDiagramSizeChange,
  onPageChange,
  onPageSizeChange,
  compact = false,
}) => {
  if (totalItems === 0) return null;

  const startIdx = pageSize === 0 ? 1 : (page - 1) * pageSize + 1;
  const endIdx = pageSize === 0 ? totalItems : Math.min(page * pageSize, totalItems);
  const pageNumbers = buildPageNumbers(page, totalPages);

  return (
    <nav
      className={`pagination-bar ${compact ? 'pagination-compact' : ''}`}
      aria-label="Pagination"
    >
      <div className="pagination-info">
        <span>
          Showing <strong>{startIdx}–{endIdx}</strong> of <strong>{totalItems}</strong>{' '}
          {totalItems === 1 ? 'item' : 'items'}
          {scopeLabel ? (
            <>
              {' '}
              of <strong>{scopeLabel}</strong>
            </>
          ) : null}
        </span>

        {onPageSizeChange && (
          <label className="page-size-select">
            <span>Per page:</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              aria-label="Items per page"
            >
              {PAGE_SIZE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 0 ? 'All' : opt}
                </option>
              ))}
            </select>
          </label>
        )}

        {onToggleShowAllDiagrams && (
          <button
            type="button"
            className={`show-diagrams-btn ${showAllDiagrams ? 'show-diagrams-btn-active' : ''}`}
            onClick={onToggleShowAllDiagrams}
            aria-pressed={Boolean(showAllDiagrams)}
            title="Show or hide SVG diagrams inline on all rows"
          >
            {showAllDiagrams ? 'Hide all diagrams' : 'Show all diagrams'}
          </button>
        )}

        {onDiagramSizeChange && diagramSize !== undefined && (
          <label className="diagram-size-control" title="Adjust SVG diagram display width">
            <span>Size:</span>
            <input
              type="range"
              min={160}
              max={520}
              step={10}
              value={diagramSize}
              onChange={(e) => onDiagramSizeChange(Number(e.target.value))}
              aria-label="Diagram display size"
            />
            <span className="diagram-size-val">{diagramSize}px</span>
          </label>
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination-controls">
          <button
            type="button"
            className="page-btn"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Previous page"
          >
            ← Prev
          </button>

          {pageNumbers.map((item, idx) =>
            item === 'ellipsis' ? (
              <span key={`e-${idx}`} className="page-ellipsis" aria-hidden="true">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                className={`page-btn page-num ${item === page ? 'page-btn-active' : ''}`}
                aria-current={item === page ? 'page' : undefined}
                onClick={() => onPageChange(item)}
              >
                {item}
              </button>
            )
          )}

          <button
            type="button"
            className="page-btn"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="Next page"
          >
            Next →
          </button>
        </div>
      )}
    </nav>
  );
};
