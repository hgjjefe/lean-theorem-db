import React, { useRef } from 'react';
import { QUICK_PREDICATES } from '../lib/search';
import type { SearchMode, SearchQuery } from '../types/theorem';

export interface SearchBarProps {
  query: SearchQuery;
  onChange: (next: SearchQuery) => void;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

const MODES: Array<{ id: SearchMode; label: string; hint: string }> = [
  { id: 'all', label: 'All', hint: 'Search name, description, premises, or conclusion (or "Sbtw -> SameSide")' },
  { id: 'name', label: 'Name', hint: 'Search theorem name or description (e.g. "adj_angs", "R04", "cyclic")' },
  { id: 'premises', label: 'Premises', hint: 'Match hypotheses — use commas for AND (e.g. "Sbtw, SameSide", "angle")' },
  { id: 'conclusion', label: 'Conclusion', hint: 'Match conclusion (e.g. "IsCyclicQuad", "180", "NonCollinear")' },
  { id: 'split', label: 'Premise ⊢ Conclusion', hint: 'Filter by both premises and conclusion simultaneously' },
];

export const SearchBar: React.FC<SearchBarProps> = ({ query, onChange, inputRef }) => {
  const activeSplitBox = useRef<'premise' | 'conclusion'>('premise');

  const currentModeInfo = MODES.find((m) => m.id === query.mode) ?? MODES[0];

  const handleModeChange = (mode: SearchMode) => {
    onChange({ ...query, mode });
  };

  const handleClear = () => {
    onChange({
      ...query,
      text: '',
      premiseText: '',
      conclusionText: '',
    });
  };

  const hasQuery =
    query.mode === 'split'
      ? Boolean(query.premiseText.trim() || query.conclusionText.trim())
      : Boolean(query.text.trim());

  const handleInsertPredicate = (pred: string) => {
    const appendTerm = (existing: string, term: string) => {
      const trimmed = existing.trim();
      if (!trimmed) return term;
      if (trimmed.includes(',')) return `${trimmed}, ${term}`;
      return `${trimmed}, ${term}`;
    };

    if (query.mode === 'split') {
      if (activeSplitBox.current === 'conclusion') {
        onChange({ ...query, conclusionText: appendTerm(query.conclusionText, pred) });
      } else {
        onChange({ ...query, premiseText: appendTerm(query.premiseText, pred) });
      }
      return;
    }

    onChange({ ...query, text: appendTerm(query.text, pred) });
  };

  return (
    <section className="search-section" aria-label="Search theorems">
      <div className="search-mode-bar" role="tablist" aria-label="Search scope">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={query.mode === m.id}
            className={`mode-pill ${query.mode === m.id ? 'mode-pill-active' : ''}`}
            onClick={() => handleModeChange(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>

      {query.mode === 'split' ? (
        <div className="split-search-row">
          <div className="search-input-wrap split-box">
            <span className="split-tag split-tag-premise">Premises</span>
            <input
              ref={inputRef}
              type="text"
              className="search-input"
              value={query.premiseText}
              onFocus={() => {
                activeSplitBox.current = 'premise';
              }}
              onChange={(e) => onChange({ ...query, premiseText: e.target.value })}
              placeholder="e.g. IsConvexQuad, angle"
              aria-label="Filter by premises"
            />
          </div>
          <span className="turnstile-sep" aria-hidden="true">
            ⊢
          </span>
          <div className="search-input-wrap split-box">
            <span className="split-tag split-tag-conclusion">Conclusion</span>
            <input
              type="text"
              className="search-input"
              value={query.conclusionText}
              onFocus={() => {
                activeSplitBox.current = 'conclusion';
              }}
              onChange={(e) => onChange({ ...query, conclusionText: e.target.value })}
              placeholder="e.g. IsCyclicQuad"
              aria-label="Filter by conclusion"
            />
          </div>
          {hasQuery && (
            <button
              type="button"
              className="clear-btn"
              onClick={handleClear}
              aria-label="Clear search"
            >
              Clear
            </button>
          )}
        </div>
      ) : (
        <div className="search-input-wrap">
          <span className="search-icon" aria-hidden="true">
            ⌕
          </span>
          <input
            ref={inputRef}
            type="text"
            className="search-input"
            value={query.text}
            onChange={(e) => onChange({ ...query, text: e.target.value })}
            placeholder={currentModeInfo.hint}
            aria-label={`Search theorems by ${currentModeInfo.label}`}
          />
          {hasQuery && (
            <button
              type="button"
              className="clear-btn"
              onClick={handleClear}
              aria-label="Clear search"
            >
              Clear
            </button>
          )}
        </div>
      )}

      <div className="quick-chips-row">
        <span className="quick-chips-label">Quick predicates:</span>
        <div className="quick-chips">
          {QUICK_PREDICATES.map((pred) => (
            <button
              key={pred}
              type="button"
              className="pred-chip"
              onClick={() => handleInsertPredicate(pred)}
              title={`Add "${pred}" to search`}
            >
              {pred}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
