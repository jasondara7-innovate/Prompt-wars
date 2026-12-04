import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { WorkspacePayload } from '../../shared/types';
import { api, ApiError } from '../lib/api';

export type AppPage =
  | 'landing'
  | 'auth'
  | 'onboarding'
  | 'dashboard'
  | 'discovery'
  | 'recommendations'
  | 'roadmap'
  | 'learn'
  | 'projects'
  | 'opportunities'
  | 'agent'
  | 'profile';

interface WorkspaceContextValue {
  workspace: WorkspacePayload | null;
  loadingAuth: boolean;
  activePage: AppPage;
  navigate: (page: AppPage) => void;
  setWorkspace: React.Dispatch<React.SetStateAction<WorkspacePayload | null>>;
  globalError: string | null;
  setGlobalError: (msg: string | null) => void;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | undefined>(undefined);

const PAGE_TO_HASH: Record<AppPage, string> = {
  landing: '#/',
  auth: '#/auth',
  onboarding: '#/onboarding',
  dashboard: '#/dashboard',
  discovery: '#/discovery',
  recommendations: '#/recommendations',
  roadmap: '#/roadmap',
  learn: '#/learn',
  projects: '#/projects',
  opportunities: '#/opportunities',
  agent: '#/agent',
  profile: '#/profile',
};

function parsePageFromHash(): AppPage {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  const valid: AppPage[] = [
    'landing',
    'auth',
    'onboarding',
    'dashboard',
    'discovery',
    'recommendations',
    'roadmap',
    'learn',
    'projects',
    'opportunities',
    'agent',
    'profile',
  ];
  if (valid.includes(hash as AppPage)) {
    return hash as AppPage;
  }
  return 'landing';
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [workspace, setWorkspace] = useState<WorkspacePayload | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [activePage, setActivePage] = useState<AppPage>(() => parsePageFromHash());
  const [globalError, setGlobalError] = useState<string | null>(null);

  const navigate = useCallback((page: AppPage) => {
    setGlobalError(null);
    setActivePage(page);
    const nextHash = PAGE_TO_HASH[page] || '#/';
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(parsePageFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const refreshSession = useCallback(async () => {
    setLoadingAuth(true);
    try {
      const res = await api.getMe();
      setWorkspace(res.workspace);
      setActivePage((current) => {
        if (current === 'landing' || current === 'auth') {
          return res.workspace.profile.onboardingCompleted ? 'dashboard' : 'onboarding';
        }
        return current;
      });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setWorkspace(null);
      }
    } finally {
      setLoadingAuth(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } finally {
      setWorkspace(null);
      navigate('landing');
    }
  }, [navigate]);

  return (
    <WorkspaceContext.Provider
      value={{
        workspace,
        loadingAuth,
        activePage,
        navigate,
        setWorkspace,
        globalError,
        setGlobalError,
        logout,
        refreshSession,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used within WorkspaceProvider');
  }
  return ctx;
}
