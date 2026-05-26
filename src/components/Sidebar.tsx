import { LayoutGrid, Users, LogOut, X } from 'lucide-react';
import { FilterState, Priority, PRIORITY_CONFIG, TEAM_MEMBERS } from '../types';

interface SidebarProps {
  filters: FilterState;
  onFiltersChange: (f: FilterState) => void;
  allLabels: string[];
  onDailyStandup: () => void;
  userName?: string;
  onSignOut?: () => void;
}

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function Sidebar({
  filters,
  onFiltersChange,
  allLabels,
  onDailyStandup,
  userName,
  onSignOut,
}: SidebarProps) {
  const hasActiveFilters =
    filters.priority || filters.assignee || filters.label;

  const clearFilters = () =>
    onFiltersChange({ ...filters, priority: '', assignee: '', label: '' });

  return (
    <aside className="bg-gradient-to-b from-dash-sidebar-from to-dash-sidebar-to text-slate-300 flex flex-col h-screen sticky top-0 px-3.5 py-5 gap-5 w-60 shrink-0">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-2 pb-3.5 border-b border-white/10">
        <div className="w-9 h-9 rounded-[10px] bg-gradient-to-br from-indigo-500 to-violet-500 grid place-items-center shadow-lg shadow-indigo-500/35">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="3" width="5" height="18" rx="1.5" fill="white" />
            <rect x="10" y="3" width="5" height="13" rx="1.5" fill="white" opacity="0.8" />
            <rect x="17" y="3" width="5" height="9" rx="1.5" fill="white" opacity="0.6" />
          </svg>
        </div>
        <div className="leading-tight">
          <div className="text-white font-semibold text-[15px]">Kanban</div>
          <div className="text-slate-400 text-xs">Suporte</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1">
        <button
          className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm bg-indigo-500/[0.18] text-white font-medium text-left"
        >
          <LayoutGrid className="w-4 h-4" /> Board
        </button>
        <button
          onClick={onDailyStandup}
          className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors text-left"
        >
          <Users className="w-4 h-4" /> Daily Standup
        </button>
      </nav>

      {/* Filters */}
      <div className="flex flex-col gap-2.5 flex-1 overflow-y-auto">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
            Filtros
          </span>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              title="Limpar filtros"
              className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1"
            >
              <X className="w-3 h-3" /> Limpar
            </button>
          )}
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-[11px] text-slate-400 px-1">Prioridade</span>
          <select
            value={filters.priority}
            onChange={(e) =>
              onFiltersChange({ ...filters, priority: e.target.value as Priority | '' })
            }
            className="bg-white/[0.06] border border-white/10 text-slate-200 text-sm rounded-md px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400/40 focus:border-indigo-400/60 cursor-pointer"
          >
            <option value="" className="bg-slate-800">Todas</option>
            {(Object.keys(PRIORITY_CONFIG) as Priority[]).map((p) => (
              <option key={p} value={p} className="bg-slate-800">
                {PRIORITY_CONFIG[p].label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[11px] text-slate-400 px-1">Responsável</span>
          <select
            value={filters.assignee}
            onChange={(e) => onFiltersChange({ ...filters, assignee: e.target.value })}
            className="bg-white/[0.06] border border-white/10 text-slate-200 text-sm rounded-md px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400/40 focus:border-indigo-400/60 cursor-pointer"
          >
            <option value="" className="bg-slate-800">Todos</option>
            {TEAM_MEMBERS.map((m) => (
              <option key={m} value={m} className="bg-slate-800">
                {m}
              </option>
            ))}
          </select>
        </label>

        {allLabels.length > 0 && (
          <label className="flex flex-col gap-1">
            <span className="text-[11px] text-slate-400 px-1">Etiqueta</span>
            <select
              value={filters.label}
              onChange={(e) => onFiltersChange({ ...filters, label: e.target.value })}
              className="bg-white/[0.06] border border-white/10 text-slate-200 text-sm rounded-md px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400/40 focus:border-indigo-400/60 cursor-pointer"
            >
              <option value="" className="bg-slate-800">Todas</option>
              {allLabels.map((l) => (
                <option key={l} value={l} className="bg-slate-800">
                  {l}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {/* User footer */}
      {userName && (
        <div className="flex items-center gap-2.5 px-2 pt-3 border-t border-white/10">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-white text-xs font-semibold flex items-center justify-center">
            {getInitials(userName)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs text-white truncate" title={userName}>{userName}</div>
            <div className="text-[11px] text-slate-400">Online</div>
          </div>
          {onSignOut && (
            <button
              onClick={onSignOut}
              title="Sair"
              className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-white/[0.06] rounded-md transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </aside>
  );
}
