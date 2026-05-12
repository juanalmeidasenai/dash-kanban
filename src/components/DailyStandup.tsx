import { useState } from 'react';
import { X, Printer, Users, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Task, Column, PRIORITY_CONFIG } from '../types';

interface DailyStandupProps {
  tasks: Task[];
  columns: Column[];
  onClose: () => void;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => Promise<void>;
}

function getInitials(name: string): string {
  return name.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase();
}

function getAvatarColor(name: string): string {
  const colors = ['bg-blue-400', 'bg-emerald-400', 'bg-violet-400', 'bg-amber-400', 'bg-rose-400', 'bg-cyan-400'];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

export function DailyStandup({ tasks, columns, onClose, onUpdateTask }: DailyStandupProps) {
  const [blockers, setBlockers] = useState<Record<string, string>>({});

  // Get "Em Andamento" column
  const inProgressCol = columns.find((c) => c.title === 'Em Andamento');
  const inProgressTasks = inProgressCol
    ? tasks.filter((t) => t.columnId === inProgressCol.id)
    : [];

  // Also include tasks from "Em Revisão"
  const inReviewCol = columns.find((c) => c.title === 'Em Revisão');
  const inReviewTasks = inReviewCol
    ? tasks.filter((t) => t.columnId === inReviewCol.id)
    : [];

  const activeTasks = [...inProgressTasks, ...inReviewTasks];

  // Group by assignee
  const byAssignee: Record<string, Task[]> = {};
  activeTasks.forEach((task) => {
    if (!byAssignee[task.assignee]) byAssignee[task.assignee] = [];
    byAssignee[task.assignee].push(task);
  });

  const handleBlockerChange = (taskId: string, value: string) => {
    setBlockers((prev) => ({ ...prev, [taskId]: value }));
  };

  const handleBlockerSave = async (taskId: string) => {
    if (blockers[taskId] !== undefined) {
      await onUpdateTask(taskId, { blockers: blockers[taskId] });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const today = format(new Date(), "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR });
  const todayCapitalized = today.charAt(0).toUpperCase() + today.slice(1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 animate-fade-in"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white rounded-xl shadow-modal w-full max-w-3xl max-h-[90vh] flex flex-col animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-notion-border shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-notion-blue" />
              <h2 className="font-bold text-lg text-notion-text">Daily Standup</h2>
            </div>
            <p className="text-sm text-notion-text-secondary mt-0.5">{todayCapitalized}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-notion-text
                bg-notion-bg border border-notion-border rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Printer className="w-4 h-4" />
              Imprimir
            </button>
            <button onClick={onClose} className="p-2 hover:bg-notion-bg rounded-lg transition-colors">
              <X className="w-4 h-4 text-notion-text-secondary" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Summary bar */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <div className="text-2xl font-bold text-amber-600">{inProgressTasks.length}</div>
              <div className="text-xs text-amber-700 font-medium mt-0.5">Em Andamento</div>
            </div>
            <div className="bg-violet-50 border border-violet-200 rounded-lg p-3">
              <div className="text-2xl font-bold text-violet-600">{inReviewTasks.length}</div>
              <div className="text-xs text-violet-700 font-medium mt-0.5">Em Revisão</div>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="text-2xl font-bold text-notion-blue">{Object.keys(byAssignee).length}</div>
              <div className="text-xs text-blue-700 font-medium mt-0.5">Membros Ativos</div>
            </div>
          </div>

          {/* No tasks state */}
          {activeTasks.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-notion-text-secondary">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mb-3" />
              <p className="font-medium">Nenhuma tarefa em andamento</p>
              <p className="text-sm mt-1">Todas as tarefas estão no backlog ou concluídas.</p>
            </div>
          )}

          {/* Tasks by assignee */}
          {Object.entries(byAssignee).map(([assignee, assigneeTasks]) => (
            <div key={assignee} className="border border-notion-border rounded-xl overflow-hidden">
              {/* Assignee header */}
              <div className="flex items-center gap-3 px-4 py-3 bg-notion-bg border-b border-notion-border">
                <div
                  className={`w-8 h-8 rounded-full ${getAvatarColor(assignee)}
                    flex items-center justify-center text-white text-sm font-semibold shrink-0`}
                >
                  {getInitials(assignee)}
                </div>
                <div>
                  <div className="font-semibold text-notion-text text-sm">{assignee}</div>
                  <div className="text-xs text-notion-text-secondary">
                    {assigneeTasks.length} {assigneeTasks.length === 1 ? 'tarefa ativa' : 'tarefas ativas'}
                  </div>
                </div>
              </div>

              {/* Tasks */}
              <div className="divide-y divide-notion-border">
                {assigneeTasks.map((task) => {
                  const priority = PRIORITY_CONFIG[task.priority];
                  const col = columns.find((c) => c.id === task.columnId);
                  const taskBlocker = blockers[task.id] !== undefined ? blockers[task.id] : (task.blockers || '');

                  return (
                    <div key={task.id} className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            {/* Status badge */}
                            {col && (
                              <span
                                className="text-xs px-2 py-0.5 rounded-full font-medium text-white"
                                style={{ backgroundColor: col.color }}
                              >
                                {col.title}
                              </span>
                            )}
                            {/* Priority */}
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full font-medium ${priority.bg}`}
                              style={{ color: priority.color }}
                            >
                              {priority.label}
                            </span>
                          </div>
                          <p className="font-medium text-notion-text text-sm">{task.title}</p>
                          {task.description && (
                            <p className="text-xs text-notion-text-secondary mt-1 line-clamp-2">
                              {task.description}
                            </p>
                          )}

                          {/* Subtask progress */}
                          {task.subtasks.length > 0 && (
                            <div className="flex items-center gap-2 mt-2">
                              <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden max-w-[120px]">
                                <div
                                  className="h-full bg-notion-blue rounded-full"
                                  style={{
                                    width: `${(task.subtasks.filter((s) => s.completed).length / task.subtasks.length) * 100}%`,
                                  }}
                                />
                              </div>
                              <span className="text-xs text-notion-text-secondary">
                                {task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length} subtarefas
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Blocker field */}
                      <div className="mt-3">
                        <label className="flex items-center gap-1 text-xs font-medium text-notion-text-secondary mb-1">
                          <AlertTriangle className="w-3 h-3 text-amber-500" />
                          Impedimentos
                        </label>
                        <textarea
                          value={taskBlocker}
                          onChange={(e) => handleBlockerChange(task.id, e.target.value)}
                          onBlur={() => handleBlockerSave(task.id)}
                          placeholder="Algum impedimento? (ex: aguardando aprovação, dependência externa...)"
                          rows={2}
                          className={`w-full text-xs px-3 py-2 border rounded-lg resize-none
                            focus:outline-none focus:ring-2 focus:ring-notion-blue/30 focus:border-notion-blue
                            placeholder:text-notion-text-secondary transition-colors
                            ${taskBlocker
                              ? 'border-amber-300 bg-amber-50 text-amber-800'
                              : 'border-notion-border bg-notion-bg text-notion-text'
                            }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
