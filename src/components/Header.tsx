import { useState, useRef, useEffect } from 'react';
import { Search, Plus, ChevronDown, Check, Archive, ArchiveRestore, Pencil, PlusCircle } from 'lucide-react';
import { FilterState, Board as BoardType } from '../types';

interface HeaderProps {
  filters: FilterState;
  onFiltersChange: (f: FilterState) => void;
  onAddTask: () => void;
  activeBoard: BoardType;
  sprints: BoardType[];
  onSelectSprint: (id: string | null) => void;
  onCreateSprint: (title?: string) => Promise<void>;
  onRenameSprint: (id: string, title: string) => Promise<void>;
  onArchiveSprint: (id: string, archived: boolean) => Promise<void>;
}

export function Header({
  filters,
  onFiltersChange,
  onAddTask,
  activeBoard,
  sprints,
  onSelectSprint,
  onCreateSprint,
  onRenameSprint,
  onArchiveSprint,
}: HeaderProps) {
  const [open, setOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(activeBoard.title);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRenameValue(activeBoard.title);
  }, [activeBoard.id, activeBoard.title]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (!dropdownRef.current?.contains(e.target as Node)) {
        setOpen(false);
        setRenaming(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const orderedSprints = [...sprints].sort(
    (a, b) => (b.sprintNumber ?? 0) - (a.sprintNumber ?? 0)
  );
  const activeSprints = orderedSprints.filter((s) => !s.archived);
  const archivedSprints = orderedSprints.filter((s) => s.archived);

  const handleCreate = async () => {
    setOpen(false);
    await onCreateSprint();
  };

  const handleRename = async () => {
    const trimmed = renameValue.trim();
    if (!trimmed || trimmed === activeBoard.title) {
      setRenaming(false);
      return;
    }
    await onRenameSprint(activeBoard.id, trimmed);
    setRenaming(false);
  };

  const handleArchiveToggle = async () => {
    await onArchiveSprint(activeBoard.id, !activeBoard.archived);
    setOpen(false);
  };

  return (
    <header className="bg-white border-b border-dash-border sticky top-0 z-30">
      <div className="flex items-center justify-between px-7 py-4 gap-4">
        {/* Title + sprint dropdown */}
        <div className="min-w-0 flex items-center gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2" ref={dropdownRef}>
              {renaming ? (
                <input
                  autoFocus
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onBlur={handleRename}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleRename();
                    if (e.key === 'Escape') {
                      setRenameValue(activeBoard.title);
                      setRenaming(false);
                    }
                  }}
                  className="text-xl font-semibold text-dash-text leading-tight bg-dash-bg border border-dash-border rounded-md px-2 py-0.5 focus:outline-none focus:ring-2 focus:ring-dash-primary/30 focus:border-dash-primary"
                />
              ) : (
                <button
                  onClick={() => setOpen((v) => !v)}
                  className="flex items-center gap-1.5 group"
                >
                  <h1 className="text-xl font-semibold text-dash-text leading-tight group-hover:text-dash-primary transition-colors">
                    {activeBoard.title}
                  </h1>
                  {activeBoard.archived && (
                    <span className="text-[10px] font-semibold uppercase tracking-wide bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded">
                      Arquivada
                    </span>
                  )}
                  <ChevronDown
                    className={`w-4 h-4 text-dash-text-muted group-hover:text-dash-primary transition-transform ${
                      open ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              )}

              {open && !renaming && (
                <div className="absolute top-full left-7 mt-1 w-72 bg-white border border-dash-border rounded-xl shadow-lg z-40 overflow-hidden">
                  <div className="px-3 py-2 border-b border-dash-border bg-dash-bg">
                    <p className="text-[11px] uppercase tracking-wider text-dash-text-muted font-semibold">
                      Sprints
                    </p>
                  </div>

                  <div className="max-h-72 overflow-y-auto py-1">
                    {activeSprints.length > 0 && (
                      <>
                        <div className="px-3 pt-2 pb-1 text-[10px] uppercase tracking-wider text-dash-text-muted font-semibold">
                          Ativas
                        </div>
                        {activeSprints.map((sprint) => (
                          <button
                            key={sprint.id}
                            onClick={() => {
                              onSelectSprint(sprint.id);
                              setOpen(false);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-dash-text hover:bg-dash-bg transition-colors text-left"
                          >
                            <Check
                              className={`w-4 h-4 shrink-0 ${
                                sprint.id === activeBoard.id ? 'text-dash-primary' : 'text-transparent'
                              }`}
                            />
                            <span className="truncate flex-1">{sprint.title}</span>
                            {typeof sprint.sprintNumber === 'number' && (
                              <span className="text-[11px] text-dash-text-muted shrink-0">
                                #{sprint.sprintNumber}
                              </span>
                            )}
                          </button>
                        ))}
                      </>
                    )}

                    {archivedSprints.length > 0 && (
                      <>
                        <div className="px-3 pt-2 pb-1 text-[10px] uppercase tracking-wider text-dash-text-muted font-semibold">
                          Arquivadas
                        </div>
                        {archivedSprints.map((sprint) => (
                          <button
                            key={sprint.id}
                            onClick={() => {
                              onSelectSprint(sprint.id);
                              setOpen(false);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-dash-text-muted hover:bg-dash-bg transition-colors text-left"
                          >
                            <Check
                              className={`w-4 h-4 shrink-0 ${
                                sprint.id === activeBoard.id ? 'text-dash-primary' : 'text-transparent'
                              }`}
                            />
                            <span className="truncate flex-1">{sprint.title}</span>
                            {typeof sprint.sprintNumber === 'number' && (
                              <span className="text-[11px] shrink-0">#{sprint.sprintNumber}</span>
                            )}
                          </button>
                        ))}
                      </>
                    )}
                  </div>

                  <div className="border-t border-dash-border py-1">
                    <button
                      onClick={handleCreate}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-dash-primary hover:bg-dash-primary-soft transition-colors"
                    >
                      <PlusCircle className="w-4 h-4" />
                      Nova sprint
                    </button>
                    <button
                      onClick={() => {
                        setRenaming(true);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-dash-text hover:bg-dash-bg transition-colors"
                    >
                      <Pencil className="w-4 h-4 text-dash-text-muted" />
                      Renomear sprint atual
                    </button>
                    <button
                      onClick={handleArchiveToggle}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-dash-text hover:bg-dash-bg transition-colors"
                    >
                      {activeBoard.archived ? (
                        <>
                          <ArchiveRestore className="w-4 h-4 text-dash-text-muted" />
                          Reativar sprint
                        </>
                      ) : (
                        <>
                          <Archive className="w-4 h-4 text-dash-text-muted" />
                          Arquivar sprint
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
            <p className="text-[13px] text-dash-text-muted leading-tight mt-0.5">
              Acompanhamento das tarefas do time
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 shrink-0">
          {/* App toggle */}
          <div className="inline-flex bg-dash-bg border border-dash-border rounded-full p-0.5 gap-0.5">
            <a
              href="https://maggu-task.web.app"
              aria-current="page"
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full bg-white text-dash-primary shadow-sm"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 ring-2 ring-green-500/20" />
              Kanban
            </a>
            <a
              href="https://maggu-dashboard.web.app"
              className="flex items-center px-3.5 py-1.5 text-xs font-semibold rounded-full text-dash-text-muted hover:text-dash-text transition-colors"
            >
              Dashboard
            </a>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-dash-text-muted w-4 h-4" />
            <input
              type="text"
              placeholder="Buscar tarefas..."
              value={filters.search}
              onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
              className="w-72 pl-9 pr-3 py-2 text-sm bg-dash-bg border border-dash-border rounded-lg
                focus:outline-none focus:ring-2 focus:ring-dash-primary/30 focus:border-dash-primary focus:bg-white
                placeholder:text-dash-text-muted text-dash-text transition-all"
            />
          </div>

          {/* Add task */}
          <button
            onClick={onAddTask}
            className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-white
              bg-dash-primary rounded-lg hover:bg-dash-primary-hover transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Nova Tarefa
          </button>
        </div>
      </div>
    </header>
  );
}
