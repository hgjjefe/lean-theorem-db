import React, { useEffect, useState } from 'react';
import type { ActiveTab, FileSummary } from '../types/theorem';

export interface FileTabsProps {
  files: FileSummary[];
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  counts: Record<string, number>;
  onOpenDependencyGraph?: () => void;
}

export const FileTabs: React.FC<FileTabsProps> = ({
  files,
  activeTab,
  onSelectTab,
  counts,
  onOpenDependencyGraph,
}) => {
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(() => new Set());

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

  // Auto-expand a folder block if navigation activates a file inside it
  useEffect(() => {
    const activeFile = files.find((f) => f.id === activeTab);
    if (activeFile?.group) {
      setCollapsedGroups((prev) => {
        if (!prev.has(activeFile.group!)) return prev;
        const next = new Set(prev);
        next.delete(activeFile.group!);
        return next;
      });
    }
  }, [activeTab, files]);

  const toggleGroup = (groupName: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupName)) next.delete(groupName);
      else next.add(groupName);
      return next;
    });
  };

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
              } ${tab.id === 'Problems.IMO' ? 'file-tab-imo' : ''}`}
              onClick={() => onSelectTab(tab.id)}
              aria-pressed={isActive}
            >
              <span className="file-tab-label">{tab.label}</span>
              <span className="file-tab-count">{count}</span>
            </button>
          );
        })}

        {onOpenDependencyGraph && (
          <button
            type="button"
            className="file-tab dep-graph-btn"
            onClick={onOpenDependencyGraph}
            title="Open interactive file dependency graph popup"
          >
            <span aria-hidden="true">☍</span>
            <span className="file-tab-label">Dependency Graph</span>
          </button>
        )}
      </div>

      {groupOrder.length > 0 && (
        <div className="file-tabs-groups">
          {groupOrder.map((groupName) => {
            const members = groupMembers.get(groupName) ?? [];
            const isCollapsed = collapsedGroups.has(groupName);
            const groupCount = counts[`group:${groupName}`] ?? 0;
            const activeMember = members.find((sf) => sf.id === activeTab);

            return (
              <div
                key={groupName}
                className={`file-tabs-group-block ${
                  isCollapsed ? 'file-tabs-group-collapsed' : 'file-tabs-group-expanded'
                }`}
              >
                <button
                  type="button"
                  className={`tab-group-toggle ${
                    isCollapsed && activeMember ? 'tab-group-toggle-has-active' : ''
                  }`}
                  onClick={() => toggleGroup(groupName)}
                  aria-expanded={!isCollapsed}
                  title={
                    isCollapsed
                      ? `Expand ${groupName} folder (${members.length} files)`
                      : `Collapse ${groupName} folder`
                  }
                >
                  <span className="tab-group-caret" aria-hidden="true">
                    {isCollapsed ? '▸' : '▾'}
                  </span>
                  <span className="tab-group-name">{groupName}</span>
                  {isCollapsed && (
                    <span className="tab-group-count">{groupCount}</span>
                  )}
                  {isCollapsed && activeMember && (
                    <span className="tab-group-active-badge">{activeMember.label}</span>
                  )}
                </button>

                {!isCollapsed && (
                  <div className="file-tabs-group-items">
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
                )}
              </div>
            );
          })}
        </div>
      )}
    </nav>
  );
};
