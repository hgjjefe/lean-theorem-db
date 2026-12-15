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
  const topTabs: Array<{ id: ActiveTab; label: string; kind: 'all' | 'defs' | 'file' }> = [
    { id: 'All', label: 'All', kind: 'all' },
    { id: 'Definitions', label: 'Definitions', kind: 'defs' },
  ];

  const groupOrder: string[] = [];
  const groupMembers = new Map<string, FileSummary[]>();

  for (const f of files) {
    if (f.group) {
      if (!groupMembers.has(f.group)) {
        groupOrder.push(f.group);
        groupMembers.set(f.group, []);
      }
      groupMembers.get(f.group)!.push(f);
    } else {
      topTabs.push({ id: f.id, label: f.label, kind: 'file' });
    }
  }

  return (
    <nav className="file-tabs-panel" aria-label="Theorem files and categories">
      <div className="file-tabs-row">
        {topTabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const count = counts[tab.id] ?? 0;
          return (
            <button
              key={tab.id}
              type="button"
              className={`file-tab ${isActive ? 'file-tab-active' : ''} ${
                tab.kind === 'defs' ? 'file-tab-defs' : ''
              }`}
              onClick={() => onSelectTab(tab.id)}
              aria-pressed={isActive}
            >
              <span className="file-tab-label">{tab.label}</span>
              <span className="file-tab-count">{count}</span>
            </button>
          );
        })}
      </div>

      {groupOrder.map((groupName) => {
        const members = groupMembers.get(groupName) ?? [];
        return (
          <div key={groupName} className="file-tabs-row file-tabs-group-row">
            <span className="tab-group-label" aria-hidden="true">
              {groupName}
            </span>
            {members.map((sf) => {
              const isActive = activeTab === sf.id;
              const count = counts[sf.id] ?? 0;
              return (
                <button
                  key={sf.id}
                  type="button"
                  className={`file-tab file-tab-sm ${isActive ? 'file-tab-active' : ''}`}
                  onClick={() => onSelectTab(sf.id)}
                  aria-pressed={isActive}
                >
                  <span className="file-tab-label">{sf.label}</span>
                  <span className="file-tab-count">{count}</span>
                </button>
              );
            })}
          </div>
        );
      })}
    </nav>
  );
};
