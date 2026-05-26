export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type ColumnId = string;

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Label {
  id: string;
  text: string;
  color: string;
}

export interface Task {
  id: string;
  boardId: string;
  columnId: string;
  title: string;
  description: string;
  assignee: string;
  priority: Priority;
  labels: Label[];
  dueDate: string | null;
  createdAt: string;
  subtasks: Subtask[];
  commentCount: number;
  order: number;
  blockers?: string;
}

export interface Column {
  id: string;
  title: string;
  color: string;
  order: number;
  collapsed: boolean;
}

export interface Board {
  id: string;
  title: string;
  columns: Column[];
  createdAt: string;
  sprintNumber?: number;
  archived?: boolean;
  startDate?: string | null;
  endDate?: string | null;
}

export interface Comment {
  id: string;
  taskId: string;
  boardId: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: string;
}

export interface FilterState {
  search: string;
  priority: Priority | '';
  assignee: string;
  label: string;
}

export const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; bg: string; border: string }> = {
  low: {
    label: 'Baixa',
    color: '#6B7280',
    bg: 'bg-gray-100',
    border: 'border-gray-300',
  },
  medium: {
    label: 'Média',
    color: '#F59E0B',
    bg: 'bg-amber-50',
    border: 'border-amber-300',
  },
  high: {
    label: 'Alta',
    color: '#EF4444',
    bg: 'bg-red-50',
    border: 'border-red-300',
  },
  critical: {
    label: 'Crítica',
    color: '#7C3AED',
    bg: 'bg-purple-50',
    border: 'border-purple-300',
  },
};

export const DEFAULT_COLUMNS: Omit<Column, 'id'>[] = [
  { title: 'Backlog', color: '#94A3B8', order: 0, collapsed: false },
  { title: 'A Fazer', color: '#60A5FA', order: 1, collapsed: false },
  { title: 'Em Andamento', color: '#F59E0B', order: 2, collapsed: false },
  { title: 'Em Revisão', color: '#A78BFA', order: 3, collapsed: false },
  { title: 'Concluído', color: '#34D399', order: 4, collapsed: false },
];

export const TEAM_MEMBERS = [
  'Juan',
  'Jairo',
  'Ronaldo',
  'João',
];

export const LABEL_COLORS = [
  { bg: '#DBEAFE', text: '#1D4ED8', name: 'Azul' },
  { bg: '#D1FAE5', text: '#065F46', name: 'Verde' },
  { bg: '#FEE2E2', text: '#991B1B', name: 'Vermelho' },
  { bg: '#FEF3C7', text: '#92400E', name: 'Amarelo' },
  { bg: '#EDE9FE', text: '#5B21B6', name: 'Roxo' },
  { bg: '#FCE7F3', text: '#9D174D', name: 'Rosa' },
  { bg: '#F3F4F6', text: '#374151', name: 'Cinza' },
  { bg: '#FED7AA', text: '#9A3412', name: 'Laranja' },
];
