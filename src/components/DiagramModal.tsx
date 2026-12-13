import React, { useEffect } from 'react';
import type { DiagramSpec } from '../types/diagram';
import type { TheoremEntry } from '../types/theorem';
import { GeometryDiagram } from './GeometryDiagram';
import { LeanStatement } from './LeanStatement';

export interface DiagramModalProps {
  entry: TheoremEntry;
  diagram: DiagramSpec;
  onClose: () => void;
}

export const DiagramModal: React.FC<DiagramModalProps> = ({ entry, diagram, onClose }) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <div>
            <h2 className="modal-title">{entry.fullName}</h2>
            {entry.description && <p className="modal-desc">{entry.description}</p>}
          </div>
          <button type="button" className="action-btn" onClick={onClose} aria-label="Close modal">
            ✕ Close
          </button>
        </header>

        <div className="modal-diagram-stage">
          <GeometryDiagram spec={diagram} width={600} height={360} />
          <div className="diagram-legend">
            <span className="legend-item">
              <span className="legend-dot legend-given" /> Given (Premises)
            </span>
            <span className="legend-item">
              <span className="legend-dot legend-conclusion" /> Deduced (Conclusion)
            </span>
            <span className="legend-item">
              <span className="legend-dot legend-base" /> Base geometry
            </span>
          </div>
        </div>

        <LeanStatement code={entry.statement} />
      </div>
    </div>
  );
};
