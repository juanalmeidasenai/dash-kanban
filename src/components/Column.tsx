import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { ChevronDown, ChevronRight, Plus, MoreHorizontal, Trash2, Edit2 } from 'lucide-react';
import { Column as ColumnType, Task } from '../types';
import { TaskCard } from './TaskCard';

interface ColumnProps {
  column: ColumnType;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onAddTask: (columnId: string) => void;
  onToggleCollapse: (columnId: string) => void;
  onDeleteColumn: (columnId: string) => void;
  onRenameColumn: (columnId: string, title: string) => void;
}

export function Column({
  column,
  tasks,
  onTaskClick,
  onAddTask,
  onToggleCollapse,
  onDeleteColumn,
  onRenameColumn,
}: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  const [showMenu, setShowMenu] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(column.title);

  const handleRename = () => {
    if (editTitle.trim() && editTitle.trim() !== column.title) {
      onRenameColumn(column.id, editTitle.trim());
    }
    setEditing(false);
  };

  const sortedTasks = [...tasks].sort((a, b) => a.order - b.order);

  return (
    <div className="flex flex-col w-72 shrink-0 h-full min-h-0">
      {/* Column header */}
      <div
        className={`flex items-center gap-2 p-3 rounded-t-lg mb-1
          ${isOver ? 'bg-notion-blue-light' : 'bg-notion-bg'}`}
      >
        {/* Color dot + collapse toggle */}
        <button
          onClick={() => onToggleCollapse(column.id)}
          className="flex items-center gap-1.5 flex-1 min-w-0 hover:opacity-70 transition-opacity"
        >
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: column.color }}
          />
          {column.collapsed ? (
            <ChevronRight className="w-3.5 h-3.5 text-notion-text-secondary" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-notion-text-secondary" />
          )}

          {editing ? (
            <input
              autoFocus
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onBlur={handleRename}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleRename();
                if (e.key === 'Escape') { setEditTitle(column.title); setEditing(false); }
              }}
              onClick={(e) => e.stopPropagation()}
              className="flex-1 text-sm font-semibold bg-white border border-notion-blue rounded px-1 focus:outline-none"
            />
          ) : (
            <span className="text-sm font-semibold text-notion-text truncate">
              {column.title}
            </span>
          )}
        </button>

        {/* Count badge */}
        <span className="text-xs font-medium text-notion-text-secondary bg-white border border-notion-border
          rounded-full px-2 py-0.5 shrink-0">
          {tasks.length}
        </span>

        {/* Menu */}
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1 rounded hover:bg-gray-200 text-notion-text-secondary transition-colors"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {showMenu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
              <div className="absolute right-0 top-7 bg-white border border-notion-border rounded-lg
                shadow-modal z-20 w-44 py-1 animate-fade-in">
                <button
                  onClick={() => { setEditing(true); setShowMenu(false); }}
                  className="flex items-center gap-2 w-full px-3 py-2 text-sm text-notion-text
                    hover:bg-notion-bg transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  Renomear
                </button>
                <button
                  onClick={() => { onAddTask(column.id); setShowMenu(false); }}
                  className="flex items-center gap-2 w-full px-3 py-2 text-sm text-notion-text
                    hover:bg-notion-bg transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Adicionar tarefa
                </button>
                <div className="border-t border-notion-border my-1" />
                <button
                  onClick={() => { onDeleteColumn(column.id); setShowMenu(false); }}
                  className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-500
                    hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Excluir coluna
                </button>
              </div>
            </>
          )}
        </div>

        {/* Add task button */}
        <button
          onClick={() => onAddTask(column.id)}
          className="p-1 rounded hover:bg-gray-200 text-notion-text-secondary transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Column body */}
      {!column.collapsed && (
        <div
          ref={setNodeRef}
          className={`flex-1 flex flex-col gap-2 p-2 rounded-b-lg min-h-[120px] overflow-y-auto transition-colors
            ${isOver ? 'bg-notion-blue-light/60 ring-2 ring-notion-blue/30 ring-inset' : 'bg-notion-bg/60'}`}
        >
          <SortableContext items={sortedTasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
            {sortedTasks.map((task) => (
              <TaskCard key={task.id} task={task} onClick={onTaskClick} />
            ))}
          </SortableContext>

          {/* Drop zone hint */}
          {tasks.length === 0 && (
            <div className="flex-1 flex items-center justify-center border-2 border-dashed
              border-gray-200 rounded-lg min-h-[80px] text-xs text-notion-text-secondary">
              Arraste tarefas aqui
            </div>
          )}

          {/* Add task at bottom */}
          <button
            onClick={() => onAddTask(column.id)}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm text-notion-text-secondary
              hover:text-notion-text hover:bg-white rounded-lg border border-dashed border-gray-200
              hover:border-gray-300 transition-all mt-1"
          >
            <Plus className="w-4 h-4" />
            Adicionar tarefa
          </button>
        </div>
      )}

      {/* Collapsed state */}
      {column.collapsed && (
        <div
          className="flex items-center justify-center py-3 bg-notion-bg/60 rounded-b-lg
            text-xs text-notion-text-secondary"
        >
          {tasks.length} {tasks.length === 1 ? 'tarefa' : 'tarefas'}
        </div>
      )}
    </div>
  );
}
