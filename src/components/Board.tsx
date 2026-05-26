import { useState, useCallback } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  closestCorners,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { Plus, Loader2 } from 'lucide-react';
import { Task, FilterState } from '../types';
import { Column } from './Column';
import { TaskCard } from './TaskCard';
import { useBoard } from '../hooks/useBoard';
import { useTasks } from '../hooks/useTasks';
import { TaskModal } from './TaskModal';
import { AddTaskModal } from './AddTaskModal';
import { DailyStandup } from './DailyStandup';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Board as BoardType } from '../types';

interface BoardProps {
  userId: string;
  userName: string;
  showStandup: boolean;
  onCloseStandup: () => void;
  onSignOut?: () => void;
  sprintId: string | null;
  sprints: BoardType[];
  sprintsLoading: boolean;
  onSelectSprint: (id: string | null) => void;
  onCreateSprint: (title?: string) => Promise<void>;
  onRenameSprint: (id: string, title: string) => Promise<void>;
  onArchiveSprint: (id: string, archived: boolean) => Promise<void>;
}

export function Board({
  userId,
  userName,
  showStandup: showStandupProp,
  onCloseStandup,
  onSignOut,
  sprintId,
  sprints,
  sprintsLoading,
  onSelectSprint,
  onCreateSprint,
  onRenameSprint,
  onArchiveSprint,
}: BoardProps) {
  const { board, loading: boardLoading, addColumn, updateColumn, deleteColumn, toggleColumnCollapsed } = useBoard(sprintId);
  const columnIds = board?.columns.map((c) => c.id) ?? [];
  const { tasks, loading: tasksLoading, addTask, updateTask, deleteTask, moveTask, filterTasks } = useTasks(
    board?.id ?? '',
    columnIds
  );

  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showAddTask, setShowAddTask] = useState(false);
  const [addTaskColumnId, setAddTaskColumnId] = useState<string | undefined>();
  const [showAddColumn, setShowAddColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState('');
  const [filters, setFilters] = useState<FilterState>({ search: '', priority: '', assignee: '', label: '' });
  const [showStandupLocal, setShowStandupLocal] = useState(false);
  const showStandup = showStandupProp || showStandupLocal;
  const handleCloseStandup = () => { setShowStandupLocal(false); onCloseStandup(); };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const filteredTasks = filterTasks(filters);

  const allLabels = Array.from(new Set(tasks.flatMap((t) => t.labels.map((l) => l.text))));

  const getTasksForColumn = useCallback(
    (columnId: string) => filteredTasks.filter((t) => t.columnId === columnId),
    [filteredTasks]
  );

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id);
    if (task) setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || !board) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeTask = tasks.find((t) => t.id === activeId);
    if (!activeTask) return;

    // Dropped over a column
    const overColumn = board.columns.find((c) => c.id === overId);
    if (overColumn && activeTask.columnId !== overId) {
      moveTask(activeId, overId, Date.now());
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over || !board) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeTask = tasks.find((t) => t.id === activeId);
    if (!activeTask) return;

    // Check if dropped over a column
    const overColumn = board.columns.find((c) => c.id === overId);
    if (overColumn) {
      await moveTask(activeId, overColumn.id, Date.now());
      return;
    }

    // Dropped over another task
    const overTask = tasks.find((t) => t.id === overId);
    if (!overTask) return;

    if (activeTask.columnId !== overTask.columnId) {
      await moveTask(activeId, overTask.columnId, overTask.order - 1);
    } else {
      // Same column reorder
      const colTasks = tasks
        .filter((t) => t.columnId === activeTask.columnId)
        .sort((a, b) => a.order - b.order);
      const oldIndex = colTasks.findIndex((t) => t.id === activeId);
      const newIndex = colTasks.findIndex((t) => t.id === overId);
      if (oldIndex !== newIndex) {
        const reordered = arrayMove(colTasks, oldIndex, newIndex);
        await Promise.all(
          reordered.map((t, i) => moveTask(t.id, t.columnId, i))
        );
      }
    }
  };

  const handleAddColumnSubmit = async () => {
    if (!newColumnTitle.trim()) return;
    await addColumn(newColumnTitle.trim());
    setNewColumnTitle('');
    setShowAddColumn(false);
  };

  const handleAddTask = (columnId?: string) => {
    setAddTaskColumnId(columnId);
    setShowAddTask(true);
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
  };

  if (boardLoading || tasksLoading || sprintsLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-dash-bg">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-dash-primary animate-spin" />
          <p className="text-sm text-dash-text-muted">Carregando board...</p>
        </div>
      </div>
    );
  }

  if (!board) {
    return (
      <div className="flex items-center justify-center h-screen bg-dash-bg p-8">
        <div className="bg-white rounded-2xl border border-dash-border shadow-sm p-8 max-w-md w-full text-center">
          <h2 className="text-lg font-semibold text-dash-text mb-2">Nenhuma sprint selecionada</h2>
          <p className="text-sm text-dash-text-muted mb-5">
            Crie sua primeira sprint para começar a organizar as tarefas.
          </p>
          <button
            onClick={() => onCreateSprint()}
            className="px-4 py-2 bg-dash-primary text-white rounded-lg text-sm font-medium hover:bg-dash-primary-hover transition-colors"
          >
            + Nova Sprint
          </button>
        </div>
      </div>
    );
  }

  const sortedColumns = [...board.columns].sort((a, b) => a.order - b.order);

  return (
    <div className="grid grid-cols-[240px_1fr] h-screen bg-dash-bg overflow-hidden">
      <Sidebar
        filters={filters}
        onFiltersChange={setFilters}
        allLabels={allLabels}
        onDailyStandup={() => setShowStandupLocal(true)}
        userName={userName}
        onSignOut={onSignOut}
      />

      <div className="flex flex-col min-w-0 overflow-hidden">
        <Header
          filters={filters}
          onFiltersChange={setFilters}
          onAddTask={() => handleAddTask()}
          activeBoard={board}
          sprints={sprints}
          onSelectSprint={onSelectSprint}
          onCreateSprint={onCreateSprint}
          onRenameSprint={onRenameSprint}
          onArchiveSprint={onArchiveSprint}
        />

        {/* Board canvas */}
        <div className="flex-1 overflow-x-auto overflow-y-hidden">
          <div className="flex items-start gap-4 p-6 h-full min-w-max">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            {sortedColumns.map((col) => (
              <Column
                key={col.id}
                column={col}
                tasks={getTasksForColumn(col.id)}
                onTaskClick={handleTaskClick}
                onAddTask={handleAddTask}
                onToggleCollapse={toggleColumnCollapsed}
                onDeleteColumn={deleteColumn}
                onRenameColumn={(id, title) => updateColumn(id, { title })}
              />
            ))}

            <DragOverlay>
              {activeTask && (
                <div className="rotate-2 opacity-90">
                  <TaskCard task={activeTask} onClick={() => {}} isDragging />
                </div>
              )}
            </DragOverlay>
          </DndContext>

          {/* Add column */}
          <div className="w-72 shrink-0">
            {showAddColumn ? (
              <div className="bg-white rounded-lg border border-notion-border p-3 shadow-card">
                <input
                  autoFocus
                  type="text"
                  value={newColumnTitle}
                  onChange={(e) => setNewColumnTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddColumnSubmit();
                    if (e.key === 'Escape') { setShowAddColumn(false); setNewColumnTitle(''); }
                  }}
                  placeholder="Nome da coluna..."
                  className="w-full text-sm px-3 py-2 border border-notion-border rounded-lg
                    focus:outline-none focus:ring-2 focus:ring-notion-blue/30 focus:border-notion-blue mb-2"
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleAddColumnSubmit}
                    className="flex-1 py-1.5 text-sm bg-notion-blue text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    Adicionar
                  </button>
                  <button
                    onClick={() => { setShowAddColumn(false); setNewColumnTitle(''); }}
                    className="flex-1 py-1.5 text-sm bg-gray-100 text-notion-text rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowAddColumn(true)}
                className="flex items-center gap-2 w-full p-3 text-sm text-notion-text-secondary
                  hover:text-notion-text bg-notion-bg/60 hover:bg-white border border-dashed border-gray-300
                  hover:border-gray-400 rounded-lg transition-all"
              >
                <Plus className="w-4 h-4" />
                Adicionar coluna
              </button>
            )}
          </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {selectedTask && (
        <TaskModal
          task={selectedTask}
          columns={sortedColumns}
          currentUserId={userId}
          currentUserName={userName}
          onClose={() => setSelectedTask(null)}
          onUpdate={async (id, updates) => {
            await updateTask(id, updates);
            setSelectedTask((prev) => prev ? { ...prev, ...updates } : null);
          }}
          onDelete={async (id) => {
            await deleteTask(id);
            setSelectedTask(null);
          }}
        />
      )}

      {showAddTask && (
        <AddTaskModal
          columns={sortedColumns}
          defaultColumnId={addTaskColumnId}
          boardId={board.id}
          onClose={() => setShowAddTask(false)}
          onAdd={addTask}
        />
      )}

      {showStandup && (
        <DailyStandup
          tasks={tasks}
          columns={sortedColumns}
          onClose={handleCloseStandup}
          onUpdateTask={updateTask}
        />
      )}
    </div>
  );
}
