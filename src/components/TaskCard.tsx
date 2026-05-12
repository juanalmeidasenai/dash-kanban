import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { MessageSquare, CheckSquare, Calendar, AlertCircle } from 'lucide-react';
import { format, isPast, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Task, PRIORITY_CONFIG } from '../types';

interface TaskCardProps {
  task: Task;
  onClick: (task: Task) => void;
  isDragging?: boolean;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

function getAvatarColor(name: string): string {
  const colors = [
    'bg-blue-400',
    'bg-emerald-400',
    'bg-violet-400',
    'bg-amber-400',
    'bg-rose-400',
    'bg-cyan-400',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

export function TaskCard({ task, onClick, isDragging }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging: isSortableDragging } =
    useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isSortableDragging ? 0.4 : 1,
  };

  const priority = PRIORITY_CONFIG[task.priority];
  const completedSubtasks = task.subtasks.filter((s) => s.completed).length;
  const totalSubtasks = task.subtasks.length;

  const dueDateObj = task.dueDate ? new Date(task.dueDate) : null;
  const isOverdue = dueDateObj && isPast(dueDateObj) && !isToday(dueDateObj);
  const isDueToday = dueDateObj && isToday(dueDateObj);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onClick(task)}
      className={`
        bg-white rounded-lg border border-notion-border shadow-card
        hover:shadow-card-hover hover:border-gray-300
        cursor-pointer transition-all duration-150 group
        ${isDragging ? 'rotate-2 shadow-modal' : ''}
        animate-fade-in
      `}
    >
      <div className="p-3">
        {/* Priority indicator + labels */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex flex-wrap gap-1 flex-1">
            {/* Priority badge */}
            <span
              className={`inline-flex items-center gap-1 text-xs font-medium px-1.5 py-0.5 rounded ${priority.bg}`}
              style={{ color: priority.color }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full inline-block"
                style={{ backgroundColor: priority.color }}
              />
              {priority.label}
            </span>

            {/* Labels */}
            {task.labels.slice(0, 2).map((label) => (
              <span
                key={label.id}
                className="text-xs px-1.5 py-0.5 rounded font-medium"
                style={{ backgroundColor: label.color, color: '#374151' }}
              >
                {label.text}
              </span>
            ))}
            {task.labels.length > 2 && (
              <span className="text-xs px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 font-medium">
                +{task.labels.length - 2}
              </span>
            )}
          </div>
        </div>

        {/* Title */}
        <h3 className="text-sm font-medium text-notion-text leading-snug mb-2 line-clamp-2 group-hover:text-notion-blue transition-colors">
          {task.title}
        </h3>

        {/* Description preview */}
        {task.description && (
          <p className="text-xs text-notion-text-secondary line-clamp-1 mb-2">
            {task.description}
          </p>
        )}

        {/* Subtasks progress */}
        {totalSubtasks > 0 && (
          <div className="mb-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-notion-text-secondary flex items-center gap-1">
                <CheckSquare className="w-3 h-3" />
                {completedSubtasks}/{totalSubtasks}
              </span>
            </div>
            <div className="w-full h-1 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-notion-blue rounded-full transition-all"
                style={{ width: `${(completedSubtasks / totalSubtasks) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between mt-2">
          {/* Assignee */}
          <div className="flex items-center gap-1.5">
            <div
              className={`w-5 h-5 rounded-full ${getAvatarColor(task.assignee)}
                flex items-center justify-center text-white text-[10px] font-semibold shrink-0`}
            >
              {getInitials(task.assignee)}
            </div>
            <span className="text-xs text-notion-text-secondary truncate max-w-[80px]">
              {task.assignee.split(' ')[0]}
            </span>
          </div>

          {/* Meta */}
          <div className="flex items-center gap-2">
            {/* Due date */}
            {dueDateObj && (
              <div
                className={`flex items-center gap-0.5 text-xs ${
                  isOverdue
                    ? 'text-red-500'
                    : isDueToday
                    ? 'text-amber-500'
                    : 'text-notion-text-secondary'
                }`}
              >
                {isOverdue && <AlertCircle className="w-3 h-3" />}
                <Calendar className="w-3 h-3" />
                {format(dueDateObj, 'dd/MM', { locale: ptBR })}
              </div>
            )}

            {/* Comments */}
            {task.commentCount > 0 && (
              <div className="flex items-center gap-0.5 text-xs text-notion-text-secondary">
                <MessageSquare className="w-3 h-3" />
                {task.commentCount}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
