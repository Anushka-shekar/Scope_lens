import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_USER_SETTINGS } from '../data/mockProjects';
import { authService } from '../services/authService';
import { projectService } from '../services/projectService';
import {
  AppView,
  CreateProjectInput,
  ProjectBrief,
  ScopeProject,
  ToastMessage,
  UserProfile,
  UserSettings,
} from '../types/scope';

export interface CitationInspection {
  code: string;
  title: string;
  quote: string;
  startOffset: number;
  endOffset: number;
  verified: boolean;
  tone: 'confirmed' | 'unclear' | 'vague';
}

interface WorkspaceContextValue {
  user: UserProfile | null;
  settings: UserSettings;
  projects: ScopeProject[];
  activeProjectId: string | null;
  activeProject: ScopeProject | null;
  currentView: AppView;
  isInitializing: boolean;
  isBusy: boolean;
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  activeCitation: CitationInspection | null;
  setActiveCitation: (citation: CitationInspection | null) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  navigate: (view: AppView) => void;
  selectProject: (projectId: string, targetView?: AppView) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (params: {
    fullName: string;
    email: string;
    organization: string;
    role: string;
    password: string;
  }) => Promise<void>;
  loginDemo: () => Promise<void>;
  logout: () => Promise<void>;
  createProject: (input: CreateProjectInput) => Promise<ScopeProject>;
  updateActiveProject: (updater: (project: ScopeProject) => ScopeProject) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
  saveBriefRevision: (nextBrief: ProjectBrief, changeSummary: string) => Promise<void>;
  reanalyzeActiveProject: () => Promise<void>;
  analyzeClientFollowUp: (followUpMessage: string) => Promise<string | null>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  updateSettings: (updates: Partial<UserSettings>) => Promise<void>;
  resetDemoData: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_USER_SETTINGS);
  const [projects, setProjects] = useState<ScopeProject[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<AppView>('landing');
  const [isInitializing, setIsInitializing] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [activeCitation, setActiveCitation] = useState<CitationInspection | null>(null);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    let mounted = true;
    async function hydrate() {
      try {
        const [savedUser, savedSettings, loadedProjects] = await Promise.all([
          authService.getCurrentUser(),
          authService.getSettings(),
          projectService.listProjects(),
        ]);
        if (!mounted) return;
        setSettings(savedSettings);
        setProjects(loadedProjects);
        if (loadedProjects.length > 0) {
          setActiveProjectId(loadedProjects[0].id);
        }
        if (savedUser) {
          setUser(savedUser);
          setCurrentView('dashboard');
        }
      } finally {
        if (mounted) setIsInitializing(false);
      }
    }
    hydrate();
    return () => {
      mounted = false;
    };
  }, []);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) || projects[0] || null,
    [projects, activeProjectId]
  );

  const navigate = useCallback((view: AppView) => {
    setCurrentView(view);
    setMobileSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const selectProject = useCallback(
    (projectId: string, targetView: AppView = 'request-analysis') => {
      setActiveProjectId(projectId);
      setCurrentView(targetView);
      setMobileSidebarOpen(false);
      window.scrollTo({ top: 0, behavior: 'instant' });
    },
    []
  );

  const login = useCallback(
    async (email: string, password: string) => {
      setIsBusy(true);
      try {
        const loggedIn = await authService.login(email, password);
        const loaded = await projectService.listProjects();
        setUser(loggedIn);
        setProjects(loaded);
        if (loaded.length > 0 && !activeProjectId) setActiveProjectId(loaded[0].id);
        setCurrentView('dashboard');
        pushToast({
          title: `Welcome back, ${loggedIn.fullName}`,
          description: 'Workspace loaded with active scope analyses.',
          tone: 'success',
        });
      } finally {
        setIsBusy(false);
      }
    },
    [activeProjectId, pushToast]
  );

  const register = useCallback(
    async (params: {
      fullName: string;
      email: string;
      organization: string;
      role: string;
      password: string;
    }) => {
      setIsBusy(true);
      try {
        const createdUser = await authService.register(params);
        const loaded = await projectService.listProjects();
        setUser(createdUser);
        setProjects(loaded);
        if (loaded.length > 0) setActiveProjectId(loaded[0].id);
        setCurrentView('dashboard');
        pushToast({
          title: 'Workspace created',
          description: `Signed in as ${createdUser.fullName}.`,
          tone: 'success',
        });
      } finally {
        setIsBusy(false);
      }
    },
    [pushToast]
  );

  const loginDemo = useCallback(async () => {
    setIsBusy(true);
    try {
      const demoUser = await authService.loginDemoAccount();
      const loaded = await projectService.listProjects();
      setUser(demoUser);
      setProjects(loaded);
      if (loaded.length > 0) setActiveProjectId(loaded[0].id);
      setCurrentView('dashboard');
      pushToast({
        title: 'Demo workspace ready',
        description: 'Exploring 3 evidence-verified sample engagements.',
        tone: 'info',
      });
    } finally {
      setIsBusy(false);
    }
  }, [pushToast]);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
    setCurrentView('landing');
    pushToast({ title: 'Signed out', tone: 'info' });
  }, [pushToast]);

  const createProject = useCallback(
    async (input: CreateProjectInput) => {
      setIsBusy(true);
      try {
        const ownerId = user?.id || 'usr-architect-01';
        const author = user?.fullName || 'Claire Lin';
        const created = await projectService.createProject(input, ownerId, author);
        setProjects((prev) => [created, ...prev]);
        setActiveProjectId(created.id);
        setCurrentView('request-analysis');
        pushToast({
          title: 'Gemini evidence analysis complete',
          description: `${created.analysis.confirmedRequirements.length} confirmed, ${created.analysis.unclearRequirements.length} unclear, ${created.analysis.missingRequirements.length} missing.`,
          tone: 'success',
        });
        return created;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to analyze client request.';
        pushToast({
          title: 'Analysis failed',
          description: message,
          tone: 'error',
        });
        throw err;
      } finally {
        setIsBusy(false);
      }
    },
    [user, pushToast]
  );

  const updateActiveProject = useCallback(
    async (updater: (project: ScopeProject) => ScopeProject) => {
      if (!activeProject) return;
      const nextProject = updater(activeProject);
      setProjects((prev) => prev.map((p) => (p.id === nextProject.id ? nextProject : p)));
      await projectService.updateProject(nextProject);
    },
    [activeProject]
  );

  const deleteProject = useCallback(
    async (projectId: string) => {
      const remaining = await projectService.deleteProject(projectId);
      setProjects(remaining);
      if (activeProjectId === projectId) {
        setActiveProjectId(remaining[0]?.id || null);
        setCurrentView('dashboard');
      }
      pushToast({ title: 'Project removed from workspace', tone: 'info' });
    },
    [activeProjectId, pushToast]
  );

  const saveBriefRevision = useCallback(
    async (nextBrief: ProjectBrief, changeSummary: string) => {
      if (!activeProject) return;
      setIsBusy(true);
      try {
        const saved = await projectService.saveBriefRevision(
          activeProject,
          nextBrief,
          changeSummary,
          user?.fullName || 'Claire Lin'
        );
        setProjects((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
        pushToast({
          title: 'Brief version saved',
          description: saved.briefVersions[saved.briefVersions.length - 1]?.versionLabel,
          tone: 'success',
        });
      } finally {
        setIsBusy(false);
      }
    },
    [activeProject, user, pushToast]
  );

  const reanalyzeActiveProject = useCallback(async () => {
    if (!activeProject) return;
    setIsBusy(true);
    try {
      const updated = await projectService.reanalyzeProject(activeProject);
      setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      pushToast({
        title: 'Re-analyzed with Gemini',
        description: `Verified ${updated.analysis.evidenceVerificationRate}% of source quotations deterministically.`,
        tone: 'success',
      });
    } catch (err) {
      pushToast({
        title: 'Re-analysis error',
        description: err instanceof Error ? err.message : 'Unable to reach Gemini API.',
        tone: 'error',
      });
    } finally {
      setIsBusy(false);
    }
  }, [activeProject, pushToast]);

  const analyzeClientFollowUp = useCallback(
    async (followUpMessage: string): Promise<string | null> => {
      if (!activeProject) return null;
      setIsBusy(true);
      try {
        const { project: updated, newVersionId } = await projectService.analyzeClientFollowUp(
          activeProject,
          followUpMessage,
          user?.fullName || 'Claire Lin'
        );
        setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        pushToast({
          title: 'Follow-up analyzed & new version created',
          description: updated.briefVersions[updated.briefVersions.length - 1]?.versionLabel,
          tone: 'success',
        });
        return newVersionId;
      } catch (err) {
        pushToast({
          title: 'Follow-up diff failed',
          description: err instanceof Error ? err.message : 'Unable to compare follow-up message.',
          tone: 'error',
        });
        throw err;
      } finally {
        setIsBusy(false);
      }
    },
    [activeProject, user, pushToast]
  );

  const updateProfile = useCallback(
    async (updates: Partial<UserProfile>) => {
      const updated = await authService.updateProfile(updates);
      setUser(updated);
      pushToast({ title: 'Profile updated', tone: 'success' });
    },
    [pushToast]
  );

  const updateSettings = useCallback(
    async (updates: Partial<UserSettings>) => {
      const updated = await authService.updateSettings(updates);
      setSettings(updated);
      pushToast({ title: 'Analysis preferences saved', tone: 'success' });
    },
    [pushToast]
  );

  const resetDemoData = useCallback(async () => {
    setIsBusy(true);
    try {
      const seeded = await projectService.resetDemoWorkspace();
      setProjects(seeded);
      setActiveProjectId(seeded[0]?.id || null);
      pushToast({
        title: 'Demo dataset restored',
        description: 'All 3 sample client analyses have been reset.',
        tone: 'info',
      });
    } finally {
      setIsBusy(false);
    }
  }, [pushToast]);

  return (
    <WorkspaceContext.Provider
      value={{
        user,
        settings,
        projects,
        activeProjectId,
        activeProject,
        currentView,
        isInitializing,
        isBusy,
        mobileSidebarOpen,
        setMobileSidebarOpen,
        toasts,
        activeCitation,
        setActiveCitation,
        pushToast,
        dismissToast,
        navigate,
        selectProject,
        login,
        register,
        loginDemo,
        logout,
        createProject,
        updateActiveProject,
        deleteProject,
        saveBriefRevision,
        reanalyzeActiveProject,
        analyzeClientFollowUp,
        updateProfile,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used inside WorkspaceProvider');
  }
  return ctx;
}
