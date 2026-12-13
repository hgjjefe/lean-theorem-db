import React, { useEffect, useMemo, useRef, useState } from 'react';
import theoremIndexRaw from './data/theorems.json';
import { DIAGRAMS, getDiagramForTheorem } from './data/diagrams';
import { searchTheorems } from './lib/search';
import {
  isDefinitionKind,
  type ActiveTab,
  type SearchQuery,
  type TheoremEntry,
  type TheoremIndex,
} from './types/theorem';
import type { DiagramSpec } from './types/diagram';
import { FileTabs } from './components/FileTabs';
import { SearchBar } from './components/SearchBar';
import { TheoremCard } from './components/TheoremCard';
import { DiagramModal } from './components/DiagramModal';
import { Pagination } from './components/Pagination';

const theoremIndex = theoremIndexRaw as TheoremIndex;
type ThemeMode = 'light' | 'dark';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem('lean-theorem-db-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'light';
}

export const App: React.FC = () => {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [activeTab, setActiveTab] = useState<ActiveTab>('All');
  const [query, setQuery] = useState<SearchQuery>({
    mode: 'all',
    text: '',
    premiseText: '',
    conclusionText: '',
  });
  const [showNameHeader, setShowNameHeader] = useState(false);
  const [showPremiseConclusion, setShowPremiseConclusion] = useState(false);
  const [showFileLine, setShowFileLine] = useState(false);
  const [showPrivate, setShowPrivate] = useState(false);
  const [diagramRulesOnly, setDiagramRulesOnly] = useState(false);
  const [hasDiagramOnly, setHasDiagramOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [modalTarget, setModalTarget] = useState<{
    entry: TheoremEntry;
    diagram: DiagramSpec;
  } | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const listTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem('lean-theorem-db-theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  // Press `/` anywhere outside inputs to jump straight into the search bar
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      e.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Step 1: Apply visibility toggles across the entire indexed corpus
  const basePool = useMemo(() => {
    return theoremIndex.theorems.filter((entry) => {
      if (!showPrivate && entry.isPrivate) return false;
      if (diagramRulesOnly && !entry.diagramRule) return false;
      if (hasDiagramOnly && !DIAGRAMS[entry.id]) return false;
      return true;
    });
  }, [showPrivate, diagramRulesOnly, hasDiagramOnly]);

  // Step 2: Run search across basePool so tab badge counts reflect live search hits
  const searchedPool = useMemo(() => {
    return searchTheorems(basePool, query);
  }, [basePool, query]);

  // Step 3: Compute live count badges for All, Definitions, and each file tab
  const tabCounts = useMemo(() => {
    const counts: Record<string, number> = {
      All: searchedPool.length,
      Definitions: 0,
    };
    for (const f of theoremIndex.files) {
      counts[f.id] = 0;
    }
    for (const match of searchedPool) {
      const e = match.entry;
      if (isDefinitionKind(e.kind)) {
        counts.Definitions += 1;
      }
      counts[e.fileId] = (counts[e.fileId] ?? 0) + 1;
    }
    return counts;
  }, [searchedPool]);

  // Step 4: Filter by the selected tab
  const visibleMatches = useMemo(() => {
    if (activeTab === 'All') return searchedPool;
    if (activeTab === 'Definitions') {
      return searchedPool.filter((m) => isDefinitionKind(m.entry.kind));
    }
    return searchedPool.filter((m) => m.entry.fileId === activeTab);
  }, [searchedPool, activeTab]);

  // Reset to page 1 when filters/search/tab/pageSize change
  useEffect(() => {
    setPage(1);
  }, [activeTab, query, showPrivate, diagramRulesOnly, hasDiagramOnly, pageSize]);

  const totalPages = pageSize === 0 ? 1 : Math.max(1, Math.ceil(visibleMatches.length / pageSize));
  const currentPage = Math.min(page, totalPages);

  const pagedMatches = useMemo(() => {
    if (pageSize === 0) return visibleMatches;
    const start = (currentPage - 1) * pageSize;
    return visibleMatches.slice(start, start + pageSize);
  }, [visibleMatches, currentPage, pageSize]);

  const handlePageChange = (nextPage: number, scrollToTop = false) => {
    setPage(nextPage);
    if (scrollToTop && listTopRef.current) {
      listTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const totalDiagrams = Object.keys(DIAGRAMS).length;
  const totalPublic = useMemo(
    () => theoremIndex.theorems.filter((t) => !t.isPrivate).length,
    []
  );
  const totalPrivate = theoremIndex.theorems.length - totalPublic;

  const hasActiveFilters =
    showPrivate ||
    diagramRulesOnly ||
    hasDiagramOnly ||
    Boolean(query.text.trim() || query.premiseText.trim() || query.conclusionText.trim());

  const resetAll = () => {
    setQuery({ mode: 'all', text: '', premiseText: '', conclusionText: '' });
    setShowPrivate(false);
    setDiagramRulesOnly(false);
    setHasDiagramOnly(false);
    setActiveTab('All');
  };

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="header-inner">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              △
            </span>
            <div>
              <h1 className="brand-title">Lean Geometry Theorem Database</h1>
              <p className="brand-subtitle">
                Indexed from <code>my_project/GeometryTest</code> · {totalPublic} public
                declarations · {totalDiagrams} SVG diagrams
              </p>
            </div>
          </div>

          <div className="header-right">
            <div className="header-legend" aria-label="Diagram color legend">
              <span className="legend-item">
                <span className="legend-dot legend-given" /> Given
              </span>
              <span className="legend-item">
                <span className="legend-dot legend-conclusion" /> Deduced
              </span>
            </div>

            <div className="theme-switch" role="group" aria-label="Color theme">
              <button
                type="button"
                className={`theme-btn ${theme === 'light' ? 'theme-btn-active' : ''}`}
                onClick={() => setTheme('light')}
                aria-pressed={theme === 'light'}
                title="Switch to Light Mode"
              >
                <span aria-hidden="true">☀</span> Light
              </button>
              <button
                type="button"
                className={`theme-btn ${theme === 'dark' ? 'theme-btn-active' : ''}`}
                onClick={() => setTheme('dark')}
                aria-pressed={theme === 'dark'}
                title="Switch to Dark Mode"
              >
                <span aria-hidden="true">☾</span> Dark
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="main-content">
        <FileTabs
          files={theoremIndex.files}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          counts={tabCounts}
        />

        <SearchBar query={query} onChange={setQuery} inputRef={searchInputRef} />

        <div className="filter-toolbar" ref={listTopRef}>
          <div className="toggle-group">
            <label className="toggle-pill">
              <input
                type="checkbox"
                checked={showNameHeader}
                onChange={(e) => setShowNameHeader(e.target.checked)}
              />
              <span>Show theorem name</span>
            </label>

            <label className="toggle-pill">
              <input
                type="checkbox"
                checked={showPremiseConclusion}
                onChange={(e) => setShowPremiseConclusion(e.target.checked)}
              />
              <span>Show premises &amp; conclusion</span>
            </label>

            <label className="toggle-pill">
              <input
                type="checkbox"
                checked={showFileLine}
                onChange={(e) => setShowFileLine(e.target.checked)}
              />
              <span>Show file &amp; line</span>
            </label>

            <label className="toggle-pill">
              <input
                type="checkbox"
                checked={showPrivate}
                onChange={(e) => setShowPrivate(e.target.checked)}
              />
              <span>Show private ({totalPrivate})</span>
            </label>

            <label className="toggle-pill">
              <input
                type="checkbox"
                checked={diagramRulesOnly}
                onChange={(e) => setDiagramRulesOnly(e.target.checked)}
              />
              <span>[Diagram] tactic rules</span>
            </label>

            <label className="toggle-pill">
              <input
                type="checkbox"
                checked={hasDiagramOnly}
                onChange={(e) => setHasDiagramOnly(e.target.checked)}
              />
              <span>With SVG diagram ({totalDiagrams})</span>
            </label>
          </div>

          <div className="result-meta">
            <span>
              Showing <strong>{visibleMatches.length}</strong>{' '}
              {visibleMatches.length === 1 ? 'item' : 'items'}
              {activeTab !== 'All' ? ` in ${activeTab}` : ''}
            </span>
            {hasActiveFilters && (
              <button type="button" className="reset-link" onClick={resetAll}>
                Reset filters
              </button>
            )}
          </div>
        </div>

        {visibleMatches.length === 0 ? (
          <div className="empty-state">
            <p className="empty-title">No matching declarations found</p>
            <p className="empty-hint">
              Try switching search mode (Name / Premises / Conclusion), using ASCII aliases like{' '}
              <code>angle</code> or <code>parallel</code>, or enabling <strong>Show private</strong>.
            </p>
            <button type="button" className="action-btn" onClick={resetAll}>
              Reset all filters
            </button>
          </div>
        ) : (
          <>
            <Pagination
              page={currentPage}
              totalPages={totalPages}
              totalItems={visibleMatches.length}
              pageSize={pageSize}
              onPageChange={(p) => handlePageChange(p, false)}
              onPageSizeChange={setPageSize}
              compact
            />

            <section className="theorem-list" aria-label="Theorem list">
              {pagedMatches.map(({ entry, matchedFields }, idx) => {
                const rowNumber =
                  pageSize === 0 ? idx + 1 : (currentPage - 1) * pageSize + idx + 1;
                return (
                  <TheoremCard
                    key={entry.id}
                    rowNumber={rowNumber}
                    entry={entry}
                    diagram={getDiagramForTheorem(entry.id)}
                    matchedFields={matchedFields}
                    showNameHeader={showNameHeader}
                    showPremiseConclusion={showPremiseConclusion}
                    showFileLine={showFileLine}
                    onExpandDiagram={(e, d) => setModalTarget({ entry: e, diagram: d })}
                  />
                );
              })}
            </section>

            <Pagination
              page={currentPage}
              totalPages={totalPages}
              totalItems={visibleMatches.length}
              pageSize={pageSize}
              onPageChange={(p) => handlePageChange(p, true)}
              onPageSizeChange={setPageSize}
            />
          </>
        )}
      </main>

      {modalTarget && (
        <DiagramModal
          entry={modalTarget.entry}
          diagram={modalTarget.diagram}
          onClose={() => setModalTarget(null)}
        />
      )}
    </div>
  );
};

export default App;
