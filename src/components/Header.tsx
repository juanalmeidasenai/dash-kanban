import { Search, Plus, Users, SlidersHorizontal, X } from 'lucide-react';
import { FilterState, Priority, PRIORITY_CONFIG, TEAM_MEMBERS } from '../types';

interface HeaderProps {
  filters: FilterState;
  onFiltersChange: (f: FilterState) => void;
  onAddTask: () => void;
  onDailyStandup: () => void;
  allLabels: string[];
}

export function Header({ filters, onFiltersChange, onAddTask, onDailyStandup, allLabels }: HeaderProps) {
  const hasActiveFilters =
    filters.search || filters.priority || filters.assignee || filters.label;

  const clearFilters = () =>
    onFiltersChange({ search: '', priority: '', assignee: '', label: '' });

  return (
    <header className="bg-white border-b border-notion-border sticky top-0 z-30">
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-3 gap-4">
        {/* Logo + title */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 bg-notion-blue rounded-lg flex items-center justify-center shadow-sm">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="5" height="18" rx="1.5" fill="white" />
              <rect x="10" y="3" width="5" height="13" rx="1.5" fill="white" opacity="0.8" />
              <rect x="17" y="3" width="5" height="9" rx="1.5" fill="white" opacity="0.6" />
            </svg>
          </div>
          <span className="font-semibold text-notion-text text-lg tracking-tight">
            Kanban Suporte
          </span>
        </div>

        {/* Search */}
        <div className="flex-1 max-w-sm">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-notion-text-secondary w-4 h-4" />
            <input
              type="text"
              placeholder="Buscar tarefas ou responsáveis..."
              value={filters.search}
              onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
              className="w-full pl-9 pr-4 py-2 text-sm bg-notion-bg border border-notion-border rounded-lg
                focus:outline-none focus:ring-2 focus:ring-notion-blue/30 focus:border-notion-blue
                placeholder:text-notion-text-secondary text-notion-text transition-all"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onDailyStandup}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-notion-text
              bg-notion-bg border border-notion-border rounded-lg hover:bg-gray-100
              transition-colors"
          >
            <Users className="w-4 h-4 text-notion-blue" />
            Daily Standup
          </button>

          <button
            onClick={onAddTask}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-white
              bg-notion-blue rounded-lg hover:bg-blue-600 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Nova Tarefa
          </button>
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-3 px-6 pb-3">
        <SlidersHorizontal className="w-4 h-4 text-notion-text-secondary shrink-0" />

        {/* Priority filter */}
        <select
          value={filters.priority}
          onChange={(e) =>
            onFiltersChange({ ...filters, priority: e.target.value as Priority | '' })
          }
          className="text-sm border border-notion-border rounded-md px-2 py-1.5
            bg-white text-notion-text focus:outline-none focus:ring-2 focus:ring-notion-blue/30
            focus:border-notion-blue cursor-pointer"
        >
          <option value="">Prioridade</option>
          {(Object.keys(PRIORITY_CONFIG) as Priority[]).map((p) => (
            <option key={p} value={p}>
              {PRIORITY_CONFIG[p].label}
            </option>
          ))}
        </select>

        {/* Assignee filter */}
        <select
          value={filters.assignee}
          onChange={(e) => onFiltersChange({ ...filters, assignee: e.target.value })}
          className="text-sm border border-notion-border rounded-md px-2 py-1.5
            bg-white text-notion-text focus:outline-none focus:ring-2 focus:ring-notion-blue/30
            focus:border-notion-blue cursor-pointer"
        >
          <option value="">Responsável</option>
          {TEAM_MEMBERS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        {/* Label filter */}
        {allLabels.length > 0 && (
          <select
            value={filters.label}
            onChange={(e) => onFiltersChange({ ...filters, label: e.target.value })}
            className="text-sm border border-notion-border rounded-md px-2 py-1.5
              bg-white text-notion-text focus:outline-none focus:ring-2 focus:ring-notion-blue/30
              focus:border-notion-blue cursor-pointer"
          >
            <option value="">Etiqueta</option>
            {allLabels.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        )}

        {/* Clear filters */}
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1 text-sm text-red-500 hover:text-red-700
              border border-red-200 rounded-md px-2 py-1.5 bg-red-50 hover:bg-red-100
              transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            Limpar filtros
          </button>
        )}
      </div>
    </header>
  );
}
