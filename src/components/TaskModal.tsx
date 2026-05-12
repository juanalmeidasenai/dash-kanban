import { useState, useEffect, useRef } from 'react';
import {
  X, Trash2, Plus, Check, MessageSquare, Send
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Task, Priority, PRIORITY_CONFIG, TEAM_MEMBERS, LABEL_COLORS, Label, Subtask, Column } from '../types';
import { useComments } from '../hooks/useTasks';
import { v4 as uuidv4 } from 'uuid';

interface TaskModalProps {
  task: Task;
  columns: Column[];
  currentUserId: string;
  currentUserName: string;
  onClose: () => void;
  onUpdate: (taskId: string, updates: Partial<Task>) => Promise<void>;
  onDelete: (taskId: string) => Promise<void>;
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

export function TaskModal({
  task,
  columns,
  currentUserId,
  currentUserName,
  onClose,
  onUpdate,
  onDelete,
}: TaskModalProps) {
  const [localTask, setLocalTask] = useState<Task>(task);
  const [saving, setSaving] = useState(false);
  const [newSubtask, setNewSubtask] = useState('');
  const [newComment, setNewComment] = useState('');
  const [showLabelInput, setShowLabelInput] = useState(false);
  const [newLabelText, setNewLabelText] = useState('');
  const [newLabelColor, setNewLabelColor] = useState(LABEL_COLORS[0].bg);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const commentsEndRef = useRef<HTMLDivElement>(null);

  const { comments, addComment, deleteComment } = useComments(task.id);

  useEffect(() => {
    commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments]);

  const save = async (updates: Partial<Task>) => {
    setSaving(true);
    const merged = { ...localTask, ...updates };
    setLocalTask(merged);
    await onUpdate(task.id, updates);
    setSaving(false);
  };

  const handleAddSubtask = async () => {
    if (!newSubtask.trim()) return;
    const subtask: Subtask = { id: uuidv4(), title: newSubtask.trim(), completed: false };
    const updated = [...localTask.subtasks, subtask];
    setNewSubtask('');
    await save({ subtasks: updated });
  };

  const handleToggleSubtask = async (id: string) => {
    const updated = localTask.subtasks.map((s) =>
      s.id === id ? { ...s, completed: !s.completed } : s
    );
    await save({ subtasks: updated });
  };

  const handleDeleteSubtask = async (id: string) => {
    const updated = localTask.subtasks.filter((s) => s.id !== id);
    await save({ subtasks: updated });
  };

  const handleAddLabel = async () => {
    if (!newLabelText.trim()) return;
    const label: Label = { id: uuidv4(), text: newLabelText.trim(), color: newLabelColor };
    const updated = [...localTask.labels, label];
    setNewLabelText('');
    setShowLabelInput(false);
    await save({ labels: updated });
  };

  const handleRemoveLabel = async (id: string) => {
    const updated = localTask.labels.filter((l) => l.id !== id);
    await save({ labels: updated });
  };

  const handleSendComment = async () => {
    if (!newComment.trim()) return;
    await addComment(task.id, task.boardId, currentUserId, currentUserName, newComment.trim());
    setNewComment('');
  };

  const handleDelete = async () => {
    await onDelete(task.id);
    onClose();
  };

  const currentColumn = columns.find((c) => c.id === localTask.columnId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 animate-fade-in"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white rounded-xl shadow-modal w-full max-w-2xl max-h-[90vh] flex flex-col animate-slide-up">
        {/* Modal header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-notion-border shrink-0">
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: currentColumn?.color || '#94A3B8' }}
            />
            <span className="text-sm text-notion-text-secondary">{currentColumn?.title}</span>
            {saving && (
              <span className="text-xs text-notion-text-secondary animate-pulse ml-2">Salvando...</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {confirmDelete ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-red-600">Confirmar exclusão?</span>
                <button onClick={handleDelete} className="px-3 py-1 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600">
                  Excluir
                </button>
                <button onClick={() => setConfirmDelete(false)} className="px-3 py-1 text-sm bg-gray-100 rounded-lg hover:bg-gray-200">
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmDelete(true)}
                className="p-2 text-notion-text-secondary hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button onClick={onClose} className="p-2 hover:bg-notion-bg rounded-lg transition-colors">
              <X className="w-4 h-4 text-notion-text-secondary" />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-5">
            {/* Title */}
            <div>
              <textarea
                value={localTask.title}
                onChange={(e) => setLocalTask({ ...localTask, title: e.target.value })}
                onBlur={() => save({ title: localTask.title })}
                className="w-full text-xl font-bold text-notion-text resize-none border-none
                  focus:outline-none focus:ring-0 bg-transparent leading-snug"
                rows={2}
                placeholder="Título da tarefa..."
              />
            </div>

            {/* Meta grid */}
            <div className="grid grid-cols-2 gap-3">
              {/* Status / Column */}
              <div>
                <label className="block text-xs font-medium text-notion-text-secondary mb-1.5 uppercase tracking-wide">
                  Status
                </label>
                <select
                  value={localTask.columnId}
                  onChange={(e) => save({ columnId: e.target.value })}
                  className="w-full text-sm border border-notion-border rounded-lg px-3 py-2
                    bg-white focus:outline-none focus:ring-2 focus:ring-notion-blue/30 focus:border-notion-blue"
                >
                  {columns.map((col) => (
                    <option key={col.id} value={col.id}>{col.title}</option>
                  ))}
                </select>
              </div>

              {/* Priority */}
              <div>
                <label className="block text-xs font-medium text-notion-text-secondary mb-1.5 uppercase tracking-wide">
                  Prioridade
                </label>
                <select
                  value={localTask.priority}
                  onChange={(e) => save({ priority: e.target.value as Priority })}
                  className="w-full text-sm border border-notion-border rounded-lg px-3 py-2
                    bg-white focus:outline-none focus:ring-2 focus:ring-notion-blue/30 focus:border-notion-blue"
                >
                  {(Object.keys(PRIORITY_CONFIG) as Priority[]).map((p) => (
                    <option key={p} value={p}>{PRIORITY_CONFIG[p].label}</option>
                  ))}
                </select>
              </div>

              {/* Assignee */}
              <div>
                <label className="block text-xs font-medium text-notion-text-secondary mb-1.5 uppercase tracking-wide">
                  Responsável
                </label>
                <select
                  value={localTask.assignee}
                  onChange={(e) => save({ assignee: e.target.value })}
                  className="w-full text-sm border border-notion-border rounded-lg px-3 py-2
                    bg-white focus:outline-none focus:ring-2 focus:ring-notion-blue/30 focus:border-notion-blue"
                >
                  {TEAM_MEMBERS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              {/* Due Date */}
              <div>
                <label className="block text-xs font-medium text-notion-text-secondary mb-1.5 uppercase tracking-wide">
                  Data limite
                </label>
                <input
                  type="date"
                  value={localTask.dueDate ? localTask.dueDate.split('T')[0] : ''}
                  onChange={(e) =>
                    save({ dueDate: e.target.value ? new Date(e.target.value + 'T12:00:00').toISOString() : null })
                  }
                  className="w-full text-sm border border-notion-border rounded-lg px-3 py-2
                    bg-white focus:outline-none focus:ring-2 focus:ring-notion-blue/30 focus:border-notion-blue"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-medium text-notion-text-secondary mb-1.5 uppercase tracking-wide">
                Descrição
              </label>
              <textarea
                value={localTask.description}
                onChange={(e) => setLocalTask({ ...localTask, description: e.target.value })}
                onBlur={() => save({ description: localTask.description })}
                rows={4}
                placeholder="Adicione uma descrição detalhada..."
                className="w-full text-sm text-notion-text border border-notion-border rounded-lg px-3 py-2
                  resize-none focus:outline-none focus:ring-2 focus:ring-notion-blue/30 focus:border-notion-blue
                  bg-white placeholder:text-notion-text-secondary"
              />
            </div>

            {/* Labels */}
            <div>
              <label className="block text-xs font-medium text-notion-text-secondary mb-1.5 uppercase tracking-wide">
                Etiquetas
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {localTask.labels.map((label) => (
                  <div
                    key={label.id}
                    className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium"
                    style={{ backgroundColor: label.color, color: '#374151' }}
                  >
                    {label.text}
                    <button onClick={() => handleRemoveLabel(label.id)} className="ml-1 hover:opacity-70">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => setShowLabelInput(!showLabelInput)}
                  className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium
                    bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors border border-dashed border-gray-300"
                >
                  <Plus className="w-3 h-3" />
                  Adicionar
                </button>
              </div>

              {showLabelInput && (
                <div className="flex items-center gap-2 p-3 bg-notion-bg rounded-lg border border-notion-border">
                  <input
                    autoFocus
                    value={newLabelText}
                    onChange={(e) => setNewLabelText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddLabel()}
                    placeholder="Nome da etiqueta..."
                    className="flex-1 text-sm px-2 py-1 border border-notion-border rounded focus:outline-none"
                  />
                  <div className="flex gap-1 flex-wrap">
                    {LABEL_COLORS.map((c) => (
                      <button
                        key={c.bg}
                        onClick={() => setNewLabelColor(c.bg)}
                        title={c.name}
                        className={`w-5 h-5 rounded-full border-2 transition-transform
                          ${newLabelColor === c.bg ? 'border-gray-700 scale-110' : 'border-transparent'}`}
                        style={{ backgroundColor: c.bg }}
                      />
                    ))}
                  </div>
                  <button onClick={handleAddLabel} className="px-2 py-1 bg-notion-blue text-white text-xs rounded hover:bg-blue-600">
                    OK
                  </button>
                </div>
              )}
            </div>

            {/* Subtasks */}
            <div>
              <label className="block text-xs font-medium text-notion-text-secondary mb-1.5 uppercase tracking-wide">
                Subtarefas ({localTask.subtasks.filter((s) => s.completed).length}/{localTask.subtasks.length})
              </label>

              {/* Progress bar */}
              {localTask.subtasks.length > 0 && (
                <div className="w-full h-1.5 bg-gray-100 rounded-full mb-3 overflow-hidden">
                  <div
                    className="h-full bg-notion-blue rounded-full transition-all"
                    style={{
                      width: `${(localTask.subtasks.filter((s) => s.completed).length / localTask.subtasks.length) * 100}%`,
                    }}
                  />
                </div>
              )}

              <div className="space-y-2">
                {localTask.subtasks.map((subtask) => (
                  <div key={subtask.id} className="flex items-center gap-2 group">
                    <button
                      onClick={() => handleToggleSubtask(subtask.id)}
                      className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors
                        ${subtask.completed
                          ? 'bg-notion-blue border-notion-blue'
                          : 'border-gray-300 hover:border-notion-blue'
                        }`}
                    >
                      {subtask.completed && <Check className="w-2.5 h-2.5 text-white" />}
                    </button>
                    <span
                      className={`text-sm flex-1 ${
                        subtask.completed ? 'line-through text-notion-text-secondary' : 'text-notion-text'
                      }`}
                    >
                      {subtask.title}
                    </span>
                    <button
                      onClick={() => handleDeleteSubtask(subtask.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-all"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 mt-2">
                <input
                  value={newSubtask}
                  onChange={(e) => setNewSubtask(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddSubtask()}
                  placeholder="Adicionar subtarefa..."
                  className="flex-1 text-sm px-3 py-1.5 border border-notion-border rounded-lg
                    focus:outline-none focus:ring-2 focus:ring-notion-blue/30 focus:border-notion-blue
                    placeholder:text-notion-text-secondary"
                />
                <button
                  onClick={handleAddSubtask}
                  className="p-1.5 bg-notion-blue text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Blockers */}
            <div>
              <label className="block text-xs font-medium text-notion-text-secondary mb-1.5 uppercase tracking-wide">
                Impedimentos / Blockers
              </label>
              <textarea
                value={localTask.blockers || ''}
                onChange={(e) => setLocalTask({ ...localTask, blockers: e.target.value })}
                onBlur={() => save({ blockers: localTask.blockers })}
                rows={2}
                placeholder="Descreva qualquer impedimento para esta tarefa..."
                className="w-full text-sm text-notion-text border border-notion-border rounded-lg px-3 py-2
                  resize-none focus:outline-none focus:ring-2 focus:ring-notion-blue/30 focus:border-notion-blue
                  bg-white placeholder:text-notion-text-secondary"
              />
            </div>

            {/* Comments */}
            <div>
              <label className="block text-xs font-medium text-notion-text-secondary mb-3 uppercase tracking-wide flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5" />
                Comentários ({comments.length})
              </label>

              <div className="space-y-3 mb-3 max-h-48 overflow-y-auto">
                {comments.length === 0 && (
                  <p className="text-sm text-notion-text-secondary italic">Nenhum comentário ainda.</p>
                )}
                {comments.map((comment) => (
                  <div key={comment.id} className="flex gap-2.5">
                    <div
                      className={`w-7 h-7 rounded-full ${getAvatarColor(comment.authorName)}
                        flex items-center justify-center text-white text-xs font-semibold shrink-0 mt-0.5`}
                    >
                      {getInitials(comment.authorName)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-medium text-notion-text">{comment.authorName}</span>
                        <span className="text-xs text-notion-text-secondary">
                          {format(new Date(comment.createdAt), 'dd/MM HH:mm', { locale: ptBR })}
                        </span>
                        {comment.authorId === currentUserId && (
                          <button
                            onClick={() => deleteComment(comment.id, task.id)}
                            className="text-xs text-notion-text-secondary hover:text-red-500 transition-colors ml-auto"
                          >
                            Excluir
                          </button>
                        )}
                      </div>
                      <p className="text-sm text-notion-text mt-0.5 bg-notion-bg rounded-lg px-3 py-2">
                        {comment.text}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={commentsEndRef} />
              </div>

              {/* Comment input */}
              <div className="flex gap-2.5">
                <div
                  className={`w-7 h-7 rounded-full ${getAvatarColor(currentUserName)}
                    flex items-center justify-center text-white text-xs font-semibold shrink-0 mt-1`}
                >
                  {getInitials(currentUserName)}
                </div>
                <div className="flex-1 flex items-end gap-2">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendComment();
                      }
                    }}
                    placeholder="Adicionar comentário... (Enter para enviar)"
                    rows={2}
                    className="flex-1 text-sm border border-notion-border rounded-lg px-3 py-2 resize-none
                      focus:outline-none focus:ring-2 focus:ring-notion-blue/30 focus:border-notion-blue
                      placeholder:text-notion-text-secondary"
                  />
                  <button
                    onClick={handleSendComment}
                    disabled={!newComment.trim()}
                    className="p-2 bg-notion-blue text-white rounded-lg hover:bg-blue-600
                      transition-colors disabled:opacity-40 disabled:cursor-not-allowed mb-0.5"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Footer meta */}
            <div className="text-xs text-notion-text-secondary pt-2 border-t border-notion-border">
              Criado em {format(new Date(task.createdAt), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
