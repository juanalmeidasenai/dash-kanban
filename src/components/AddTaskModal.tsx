import { useState } from 'react';
import { X, Plus } from 'lucide-react';
import { Task, Priority, PRIORITY_CONFIG, TEAM_MEMBERS, Column } from '../types';

interface AddTaskModalProps {
  columns: Column[];
  defaultColumnId?: string;
  boardId: string;
  onClose: () => void;
  onAdd: (task: Omit<Task, 'id'>) => Promise<string>;
}

export function AddTaskModal({ columns, defaultColumnId, boardId, onClose, onAdd }: AddTaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignee, setAssignee] = useState(TEAM_MEMBERS[0]);
  const [priority, setPriority] = useState<Priority>('medium');
  const [columnId, setColumnId] = useState(defaultColumnId || columns[0]?.id || '');
  const [dueDate, setDueDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { setError('O título é obrigatório.'); return; }
    if (!columnId) { setError('Selecione uma coluna.'); return; }

    setSaving(true);
    try {
      await onAdd({
        boardId,
        columnId,
        title: title.trim(),
        description,
        assignee,
        priority,
        labels: [],
        dueDate: dueDate ? new Date(dueDate + 'T12:00:00').toISOString() : null,
        createdAt: new Date().toISOString(),
        subtasks: [],
        commentCount: 0,
        order: Date.now(),
      });
      onClose();
    } catch (err) {
      setError('Erro ao criar tarefa. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 animate-fade-in"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white rounded-xl shadow-modal w-full max-w-md animate-slide-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-notion-border">
          <h2 className="font-semibold text-notion-text">Nova Tarefa</h2>
          <button onClick={onClose} className="p-2 hover:bg-notion-bg rounded-lg transition-colors">
            <X className="w-4 h-4 text-notion-text-secondary" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-notion-text-secondary mb-1.5 uppercase tracking-wide">
              Título *
            </label>
            <input
              autoFocus
              type="text"
              value={title}
              onChange={(e) => { setTitle(e.target.value); setError(''); }}
              placeholder="Digite o título da tarefa..."
              className="w-full text-sm px-3 py-2 border border-notion-border rounded-lg
                focus:outline-none focus:ring-2 focus:ring-notion-blue/30 focus:border-notion-blue
                placeholder:text-notion-text-secondary"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-notion-text-secondary mb-1.5 uppercase tracking-wide">
              Descrição
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descrição opcional..."
              rows={3}
              className="w-full text-sm px-3 py-2 border border-notion-border rounded-lg resize-none
                focus:outline-none focus:ring-2 focus:ring-notion-blue/30 focus:border-notion-blue
                placeholder:text-notion-text-secondary"
            />
          </div>

          {/* Column + Priority */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-notion-text-secondary mb-1.5 uppercase tracking-wide">
                Coluna
              </label>
              <select
                value={columnId}
                onChange={(e) => setColumnId(e.target.value)}
                className="w-full text-sm px-3 py-2 border border-notion-border rounded-lg
                  focus:outline-none focus:ring-2 focus:ring-notion-blue/30 focus:border-notion-blue bg-white"
              >
                {columns.map((col) => (
                  <option key={col.id} value={col.id}>{col.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-notion-text-secondary mb-1.5 uppercase tracking-wide">
                Prioridade
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full text-sm px-3 py-2 border border-notion-border rounded-lg
                  focus:outline-none focus:ring-2 focus:ring-notion-blue/30 focus:border-notion-blue bg-white"
              >
                {(Object.keys(PRIORITY_CONFIG) as Priority[]).map((p) => (
                  <option key={p} value={p}>{PRIORITY_CONFIG[p].label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Assignee + Due Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-notion-text-secondary mb-1.5 uppercase tracking-wide">
                Responsável
              </label>
              <select
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                className="w-full text-sm px-3 py-2 border border-notion-border rounded-lg
                  focus:outline-none focus:ring-2 focus:ring-notion-blue/30 focus:border-notion-blue bg-white"
              >
                {TEAM_MEMBERS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-notion-text-secondary mb-1.5 uppercase tracking-wide">
                Data limite
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full text-sm px-3 py-2 border border-notion-border rounded-lg
                  focus:outline-none focus:ring-2 focus:ring-notion-blue/30 focus:border-notion-blue"
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-notion-text-secondary hover:text-notion-text
                hover:bg-notion-bg rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white
                bg-notion-blue rounded-lg hover:bg-blue-600 transition-colors
                disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              {saving ? (
                <span className="animate-pulse">Criando...</span>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Criar Tarefa
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
