import { useState, useEffect, useMemo } from 'react';
import { signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { auth, googleProvider, ALLOWED_EMAIL_DOMAIN, IS_FIREBASE_CONFIGURED } from './lib/firebase';
import { Board } from './components/Board';
import { Loader2 } from 'lucide-react';
import { useSprints } from './hooks/useSprints';

const LOCAL_USER_KEY = 'kanban-local-user';
const ACTIVE_SPRINT_KEY = 'kanban-active-sprint';

function getLocalUser() {
  const stored = localStorage.getItem(LOCAL_USER_KEY);
  if (stored) return JSON.parse(stored);
  const user = {
    uid: `local-${Math.random().toString(36).slice(2)}`,
    name: 'Convidado',
  };
  localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(user));
  return user;
}

export default function App() {
  const [userId, setUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>('');
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [showStandup, setShowStandup] = useState(false);
  const [activeSprintId, setActiveSprintIdState] = useState<string | null>(
    () => localStorage.getItem(ACTIVE_SPRINT_KEY)
  );
  const sprints = useSprints();

  const setActiveSprintId = (id: string | null) => {
    setActiveSprintIdState(id);
    if (id) localStorage.setItem(ACTIVE_SPRINT_KEY, id);
    else localStorage.removeItem(ACTIVE_SPRINT_KEY);
  };

  const resolvedSprintId = useMemo(() => {
    if (!IS_FIREBASE_CONFIGURED) return null;
    if (sprints.loading) return null;
    if (activeSprintId && sprints.sprints.some((s) => s.id === activeSprintId)) {
      return activeSprintId;
    }
    const firstActive = sprints.sprints.find((s) => !s.archived);
    return firstActive?.id ?? sprints.sprints[0]?.id ?? null;
  }, [activeSprintId, sprints.sprints, sprints.loading]);

  useEffect(() => {
    if (resolvedSprintId && resolvedSprintId !== activeSprintId) {
      localStorage.setItem(ACTIVE_SPRINT_KEY, resolvedSprintId);
      setActiveSprintIdState(resolvedSprintId);
    }
  }, [resolvedSprintId, activeSprintId]);

  useEffect(() => {
    if (!IS_FIREBASE_CONFIGURED) {
      const local = getLocalUser();
      setUserId(local.uid);
      setUserName(local.name);
      setAuthLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser: User | null) => {
      if (firebaseUser) {
        const email = firebaseUser.email || '';
        if (!email.toLowerCase().endsWith(ALLOWED_EMAIL_DOMAIN)) {
          setAuthError(`Acesso restrito a contas ${ALLOWED_EMAIL_DOMAIN}. Você entrou com: ${email}`);
          signOut(auth);
          setUserId(null);
          setAuthLoading(false);
          return;
        }
        setUserId(firebaseUser.uid);
        setUserName(firebaseUser.displayName || email.split('@')[0]);
        setAuthError(null);
        setAuthLoading(false);
      } else {
        setUserId(null);
        setAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('[Kanban] Sign-in error:', msg);
      setAuthError(msg);
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-notion-bg">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-notion-blue rounded-xl flex items-center justify-center shadow-lg">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="5" height="18" rx="1.5" fill="white" />
              <rect x="10" y="3" width="5" height="13" rx="1.5" fill="white" opacity="0.8" />
              <rect x="17" y="3" width="5" height="9" rx="1.5" fill="white" opacity="0.6" />
            </svg>
          </div>
          <Loader2 className="w-6 h-6 text-notion-blue animate-spin" />
          <p className="text-sm text-notion-text-secondary">Iniciando Kanban Suporte...</p>
        </div>
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="flex items-center justify-center h-screen bg-notion-bg p-8">
        <div className="bg-white rounded-2xl border border-notion-border shadow-card p-10 max-w-md w-full text-center">
          <div className="w-14 h-14 bg-notion-blue rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="5" height="18" rx="1.5" fill="white" />
              <rect x="10" y="3" width="5" height="13" rx="1.5" fill="white" opacity="0.8" />
              <rect x="17" y="3" width="5" height="9" rx="1.5" fill="white" opacity="0.6" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-notion-text mb-2">Kanban Suporte</h1>
          <p className="text-sm text-notion-text-secondary mb-8">
            Faça login com sua conta <span className="font-semibold">{ALLOWED_EMAIL_DOMAIN}</span> para continuar.
          </p>

          {authError && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-5 text-left">
              {authError}
            </div>
          )}

          <button
            onClick={handleSignIn}
            disabled={signingIn}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white border border-notion-border rounded-xl text-sm font-medium text-notion-text hover:bg-notion-bg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {signingIn ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <svg width="20" height="20" viewBox="0 0 48 48">
                <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
                <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
                <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
                <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" />
              </svg>
            )}
            <span>{signingIn ? 'Entrando...' : 'Entrar com Google'}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <Board
      userId={userId}
      userName={userName}
      showStandup={showStandup}
      onCloseStandup={() => setShowStandup(false)}
      onSignOut={IS_FIREBASE_CONFIGURED ? handleSignOut : undefined}
      sprintId={resolvedSprintId}
      sprints={sprints.sprints}
      sprintsLoading={sprints.loading}
      onSelectSprint={setActiveSprintId}
      onCreateSprint={async (title) => {
        const id = await sprints.createSprint(title);
        if (id) setActiveSprintId(id);
      }}
      onRenameSprint={sprints.renameSprint}
      onArchiveSprint={sprints.archiveSprint}
    />
  );
}
