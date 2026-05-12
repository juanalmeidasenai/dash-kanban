# Kanban Suporte

Kanban robusto estilo Notion para o time de suporte gerenciar tarefas do dia a dia e realizar dailies.

## Funcionalidades

- **5 colunas configuráveis**: Backlog → A Fazer → Em Andamento → Em Revisão → Concluído
- **Drag & drop** entre colunas com `@dnd-kit`
- **Cards completos**: prioridade, etiquetas, responsável, data limite, subtarefas, comentários
- **Modal de detalhe** com edição completa, blockers e comentários em tempo real
- **Busca e filtros** por prioridade, responsável e etiqueta
- **Daily Standup** — view dedicada agrupando tarefas ativas por responsável, com campo de impedimentos e botão de impressão
- **Firebase real-time** — sincronização automática entre todos os membros do time
- **Modo demo** — funciona offline com localStorage se Firebase não estiver configurado

## Stack

- React 18 + TypeScript + Vite
- Tailwind CSS
- Firebase (Firestore + Auth + Hosting)
- @dnd-kit (drag and drop)
- date-fns + lucide-react

## Setup

### 1. Instale as dependências
```bash
npm install
```

### 2. Configure o Firebase
Copie o arquivo `.env.example` para `.env` e preencha com as credenciais do seu projeto Firebase:
```bash
cp .env.example .env
```

### 3. Rode em desenvolvimento
```bash
npm run dev
```
Acesse `http://localhost:5173`

## Deploy no Firebase Hosting

```bash
# Instale o Firebase CLI (uma vez)
npm install -g firebase-tools
firebase login

# Build e deploy
npm run build
firebase deploy
```

## Estrutura

```
src/
├── components/    # Board, Column, TaskCard, TaskModal, Header, DailyStandup, AddTaskModal
├── hooks/         # useBoard, useTasks, useComments
├── lib/           # firebase.ts, localStore.ts
├── types/         # TypeScript types e constantes
├── App.tsx
└── main.tsx
```
