import { Search, Plus } from 'lucide-react';
import { FilterState } from '../types';

interface HeaderProps {
  filters: FilterState;
  onFiltersChange: (f: FilterState) => void;
  onAddTask: () => void;
}

export function Header({ filters, onFiltersChange, onAddTask }: HeaderProps) {
  return (
    <header className="bg-white border-b border-dash-border sticky top-0 z-30">
      <div className="flex items-center justify-between px-7 py-4 gap-4">
        {/* Title */}
        <div className="min-w-0">
          <h1 className="text-xl font-semibold text-dash-text leading-tight">Board</h1>
          <p className="text-[13px] text-dash-text-muted leading-tight mt-0.5">
            Acompanhamento das tarefas do time
          </p>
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
