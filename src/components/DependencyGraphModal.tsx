import React, { useEffect, useRef } from 'react';

export interface DependencyGraphModalProps {
  theme: 'light' | 'dark';
  onClose: () => void;
  onSelectFileTab?: (fileId: string) => void;
}

export const DependencyGraphModal: React.FC<DependencyGraphModalProps> = ({
  theme,
  onClose,
  onSelectFileTab,
}) => {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const initialThemeRef = useRef(theme);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onMessage = (e: MessageEvent) => {
      if (!e.data || typeof e.data !== 'object') return;
      if (e.data.type === 'close-dependency-modal') {
        onClose();
      } else if (e.data.type === 'select-file-tab' && typeof e.data.fileId === 'string') {
        onSelectFileTab?.(e.data.fileId);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('message', onMessage);
    };
  }, [onClose, onSelectFileTab]);

  useEffect(() => {
    iframeRef.current?.contentWindow?.postMessage({ type: 'set-theme', theme }, '*');
  }, [theme]);

  const iframeSrc = `./dependencies.html?embed=1&theme=${initialThemeRef.current}`;

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="File Dependency Graph"
    >
      <div
        className="modal-content dep-graph-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-header dep-graph-modal-header">
          <div>
            <h2 className="modal-title">GeometryTest File Dependency Graph</h2>
            <p className="modal-desc">
              Click any node to trace upstream imports &amp; downstream dependents, or jump directly to its tab.
            </p>
          </div>
          <div className="dep-graph-modal-actions">
            <a
              className="action-btn"
              href={`./dependencies.html?theme=${theme}`}
              target="_blank"
              rel="noreferrer"
              title="Open dependency graph in a full browser tab"
            >
              Open full tab ↗
            </a>
            <button
              type="button"
              className="action-btn"
              onClick={onClose}
              aria-label="Close dependency graph modal"
            >
              ✕ Close
            </button>
          </div>
        </header>

        <div className="dep-graph-frame-wrap">
          <iframe
            ref={iframeRef}
            className="dep-graph-frame"
            src={iframeSrc}
            title="GeometryTest File Dependency Graph"
          />
        </div>
      </div>
    </div>
  );
};
