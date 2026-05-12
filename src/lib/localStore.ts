import { Board, Task, Comment, Column, DEFAULT_COLUMNS } from '../types';
import { v4 as uuidv4 } from 'uuid';

const KEYS = {
  board: 'kanban-board',
  tasks: 'kanban-tasks',
  comments: 'kanban-comments',
};

function makeDefaultBoard(): Board {
  const columns: Column[] = DEFAULT_COLUMNS.map((col) => ({ ...col, id: uuidv4() }));
  return {
    id: 'main-board',
    title: 'Kanban Suporte',
    columns,
    createdAt: new Date().toISOString(),
  };
}

function makeSampleTasks(columnIds: string[]): Task[] {
  const id = () => uuidv4();
  const now = () => new Date().toISOString();
  const days = (n: number) => new Date(Date.now() + n * 86400000).toISOString();

  return [
    {
      id: id(), boardId: 'main-board', columnId: columnIds[0],
      title: 'Configurar ambiente de produção',
      description: 'Realizar o setup completo do ambiente incluindo variáveis de ambiente e certificados SSL.',
      assignee: 'Ana Silva', priority: 'high',
      labels: [{ id: id(), text: 'Infraestrutura', color: '#DBEAFE' }],
      dueDate: days(7), createdAt: now(), commentCount: 2, order: 0, blockers: '',
      subtasks: [
        { id: id(), title: 'Configurar variáveis de ambiente', completed: true },
        { id: id(), title: 'Instalar certificado SSL', completed: false },
        { id: id(), title: 'Testar conectividade', completed: false },
      ],
    },
    {
      id: id(), boardId: 'main-board', columnId: columnIds[1],
      title: 'Investigar bug de login no mobile',
      description: 'Usuários relatam que não conseguem fazer login no app mobile após a última atualização.',
      assignee: 'Bruno Costa', priority: 'critical',
      labels: [{ id: id(), text: 'Bug', color: '#FEE2E2' }, { id: id(), text: 'Mobile', color: '#EDE9FE' }],
      dueDate: days(2), createdAt: now(), commentCount: 5, order: 0, blockers: '',
      subtasks: [
        { id: id(), title: 'Reproduzir o erro', completed: true },
        { id: id(), title: 'Identificar causa raiz', completed: false },
      ],
    },
    {
      id: id(), boardId: 'main-board', columnId: columnIds[2],
      title: 'Implementar notificações push',
      description: 'Adicionar suporte a notificações push para alertar usuários sobre eventos importantes.',
      assignee: 'Diego Rocha', priority: 'medium',
      labels: [{ id: id(), text: 'Feature', color: '#FEF3C7' }, { id: id(), text: 'Mobile', color: '#EDE9FE' }],
      dueDate: days(10), createdAt: now(), commentCount: 3, order: 0, blockers: '',
      subtasks: [
        { id: id(), title: 'Configurar Firebase Cloud Messaging', completed: true },
        { id: id(), title: 'Implementar handler no backend', completed: true },
        { id: id(), title: 'Testar no iOS e Android', completed: false },
      ],
    },
    {
      id: id(), boardId: 'main-board', columnId: columnIds[2],
      title: 'Documentar API de pagamentos',
      description: 'Criar documentação completa da API com exemplos de uso e casos de erro.',
      assignee: 'Carla Mendes', priority: 'medium',
      labels: [{ id: id(), text: 'Documentação', color: '#D1FAE5' }],
      dueDate: days(14), createdAt: now(), commentCount: 1, order: 1, blockers: '',
      subtasks: [],
    },
    {
      id: id(), boardId: 'main-board', columnId: columnIds[3],
      title: 'Migrar banco de dados para PostgreSQL',
      description: 'Migrar o banco legado MySQL para PostgreSQL para melhor performance.',
      assignee: 'Elena Ferreira', priority: 'high',
      labels: [{ id: id(), text: 'Banco de Dados', color: '#FCE7F3' }],
      dueDate: days(21), createdAt: now(), commentCount: 0, order: 0, blockers: '',
      subtasks: [
        { id: id(), title: 'Criar script de migração', completed: false },
        { id: id(), title: 'Testar em staging', completed: false },
      ],
    },
    {
      id: id(), boardId: 'main-board', columnId: columnIds[4],
      title: 'Relatório de performance do Q1',
      description: 'Compilar e analisar métricas de performance do primeiro trimestre.',
      assignee: 'Felipe Santos', priority: 'low',
      labels: [{ id: id(), text: 'Relatório', color: '#F3F4F6' }],
      dueDate: days(-2), createdAt: now(), commentCount: 2, order: 0, blockers: '',
      subtasks: [
        { id: id(), title: 'Coletar dados de uptime', completed: true },
        { id: id(), title: 'Analisar tempo de resposta', completed: true },
        { id: id(), title: 'Criar apresentação', completed: true },
      ],
    },
  ];
}

export const localStore = {
  getBoard(): Board {
    const raw = localStorage.getItem(KEYS.board);
    if (raw) return JSON.parse(raw);
    const board = makeDefaultBoard();
    localStorage.setItem(KEYS.board, JSON.stringify(board));
    return board;
  },

  saveBoard(board: Board): void {
    localStorage.setItem(KEYS.board, JSON.stringify(board));
  },

  getTasks(): Task[] {
    const raw = localStorage.getItem(KEYS.tasks);
    if (raw) return JSON.parse(raw);
    return [];
  },

  saveTasks(tasks: Task[]): void {
    localStorage.setItem(KEYS.tasks, JSON.stringify(tasks));
  },

  seedTasksIfEmpty(columnIds: string[]): Task[] {
    const existing = this.getTasks();
    if (existing.length > 0) return existing;
    const tasks = makeSampleTasks(columnIds);
    this.saveTasks(tasks);
    return tasks;
  },

  getComments(): Comment[] {
    const raw = localStorage.getItem(KEYS.comments);
    if (raw) return JSON.parse(raw);
    return [];
  },

  saveComments(comments: Comment[]): void {
    localStorage.setItem(KEYS.comments, JSON.stringify(comments));
  },
};
