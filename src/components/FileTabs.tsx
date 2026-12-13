import React from 'react';
import type { ActiveTab, FileSummary } from '../types/theorem';

export interface FileTabsProps {
  files: FileSummary[];
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  counts: Record<string, number>;
}

export const FileTabs: React.FC<FileTabsProps> = ({
  files,
  activeTab,
  onSelectTab,
  counts,
}) => {
  const tabs: Array<{ id: ActiveTab; label: string; special?: 'all' | 'defs' }> = [
    { id: 'All', label: 'All', special: 'all' },
    { id: 'Definitions', label: 'Definitions', special: 'defs' },
    ...files.map((f) => ({ id: f.id, label: f.label })),
  ];

  return (
    <nav className="file-tabs" aria-label="Theorem files and categories">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const count = counts[tab.id] ?? 0;
        return (
          <button
            key={tab.id}
            type="button"
            className={`file-tab ${isActive ? 'file-tab-active' : ''} ${
              tab.special === 'defs' ? 'file-tab-defs' : ''
            }`}
            onClick={() => onSelectTab(tab.id)}
            aria-pressed={isActive}
          >
            <span className="file-tab-label">{tab.label}</span>
            <span className="file-tab-count">{count}</span>
          </button>
        );
      })}
    </nav>
  );
};
