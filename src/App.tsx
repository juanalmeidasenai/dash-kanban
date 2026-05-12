import { useState, useEffect } from 'react';
import { signInAnonymously, onAuthStateChanged, User } from 'firebase/auth';
import { auth, IS_FIREBASE_CONFIGURED } from './lib/firebase';
import { Board } from './components/Board';
import { Loader2 } from 'lucide-react';

const LOCAL_USER_KEY = 'kanban-local-user';
const GUEST_NAMES = ['Ana Silva', 'Bruno Costa', 'Carla Mendes', 'Diego Rocha', 'Elena Ferreira', 'Felipe Santos'];

function getLocalUser() {
  const stored = localStorage.getItem(LOCAL_USER_KEY);
  if (stored) return JSON.parse(stored);
  const user = {
    uid: `local-${Math.random().toString(36).slice(2)}`,
    name: GUEST_NAMES[Math.floor(Math.random() * GUEST_NAMES.length)],
  };
  localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(user));
  return user;
}

function getOrSetUserName(uid: string): string {
  const key = `kanban-username-${uid}`;
  const stored = localStorage.getItem(key);
  if (stored) return stored;
  const name = GUEST_NAMES[Math.floor(Math.random() * GUEST_NAMES.length)];
  localStorage.setItem(key, name);
  return name;
}

export default function App() {
  const [userId, setUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>('');
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showStandup, setShowStandup] = useState(false);

  useEffect(() => {
    if (!IS_FIREBASE_CONFIGURED) {
      const local = getLocalUser();
      setUserId(local.uid);
      setUserName(local.name);
      setAuthLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: User | null) => {
      if (firebaseUser) {
        setUserId(firebaseUser.uid);
        setUserName(getOrSetUserName(firebaseUser.uid));
        setAuthLoading(false);
      } else {
        try {
          await signInAnonymously(auth);
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          console.error('[Kanban] Firebase auth error:', msg);
          setAuthError(msg);
          setAuthLoading(false);
        }
      }
    });

    return () => unsubscribe();
  }, []);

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

  if (authError) {
    return (
      <div className="flex items-center justify-center h-screen bg-notion-bg p-8">
        <div className="bg-white rounded-xl border border-red-200 shadow-card p-8 max-w-md w-full text-center">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.07 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-notion-text mb-2">Erro de Configuração</h2>
          <p className="text-sm text-notion-text-secondary mb-4">{authError}</p>
          <div className="bg-notion-bg rounded-lg p-4 text-left text-xs font-mono text-notion-text-secondary">
            <p className="font-semibold text-notion-text mb-2">Configure o arquivo .env:</p>
            <p>VITE_FIREBASE_API_KEY=...</p>
            <p>VITE_FIREBASE_AUTH_DOMAIN=...</p>
            <p>VITE_FIREBASE_PROJECT_ID=...</p>
            <p>VITE_FIREBASE_STORAGE_BUCKET=...</p>
            <p>VITE_FIREBASE_MESSAGING_SENDER_ID=...</p>
            <p>VITE_FIREBASE_APP_ID=...</p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-notion-blue text-white rounded-lg text-sm hover:bg-blue-600 transition-colors"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  if (!userId) return null;

  return (
    <Board
      userId={userId}
      userName={userName}
      showStandup={showStandup}
      onCloseStandup={() => setShowStandup(false)}
    />
  );
}
