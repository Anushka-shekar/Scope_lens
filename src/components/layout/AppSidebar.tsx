import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CheckSquare,
  FileCheck2,
  FileDiff,
  FileText,
  FolderPlus,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  MessageSquareMore,
  ScanSearch,
  Settings,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { AppView } from '../../types/scope';

interface NavItem {
  view: AppView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  count?: number;
}

export const AppSidebar: React.FC = () => {
  const {
    user,
    activeProject,
    currentView,
    navigate,
    logout,
    mobileSidebarOpen,
    setMobileSidebarOpen,
  } = useWorkspace();

  const [avatarFailed, setAvatarFailed] = useState(false);

  const workspaceItems: NavItem[] = [
    { view: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { view: 'new-project', label: 'New Project', icon: FolderPlus },
    { view: 'settings', label: 'Settings', icon: Settings },
  ];

  const analysisItems: NavItem[] = activeProject
    ? [
        { view: 'request-analysis', label: 'Request Analysis', icon: ScanSearch },
        {
          view: 'confirmed-requirements',
          label: 'Confirmed',
          icon: CheckCircle2,
          count: activeProject.analysis.confirmedRequirements.length,
        },
        {
          view: 'unclear-requirements',
          label: 'Unclear',
          icon: HelpCircle,
          count: activeProject.analysis.unclearRequirements.length,
        },
        {
          view: 'missing-requirements',
          label: 'Missing',
          icon: AlertTriangle,
          count: activeProject.analysis.missingRequirements.length,
        },
        {
          view: 'vague-terms',
          label: 'Vague Terms',
          icon: Sparkles,
          count: activeProject.analysis.vagueTerms.length,
        },
        {
          view: 'risk-analysis',
          label: 'Risk Analysis',
          icon: ShieldAlert,
          count: activeProject.analysis.risks.length,
        },
        {
          view: 'clarification-questions',
          label: 'Clarifications',
          icon: MessageSquareMore,
          count: activeProject.analysis.clarificationQuestions.length,
        },
      ]
    : [];

  const outputItems: NavItem[] = activeProject
    ? [
        { view: 'project-brief', label: 'Project Brief', icon: FileText },
        {
          view: 'deliverables',
          label: 'Deliverables',
          icon: CheckSquare,
          count: activeProject.deliverables.length,
        },
        {
          view: 'scope-comparison',
          label: 'Scope Comparison',
          icon: FileDiff,
          count: activeProject.briefVersions.length,
        },
      ]
    : [];

  const renderNavButton = (item: NavItem) => {
    const Icon = item.icon;
    const isActive = currentView === item.view;
    return (
      <button
        key={item.view}
        type="button"
        onClick={() => navigate(item.view)}
        className={`group flex w-full items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors whitespace-nowrap ${
          isActive
            ? 'bg-blue-600/20 text-white ring-1 ring-inset ring-blue-400/30'
            : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
        }`}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <Icon
            className={`h-4 w-4 shrink-0 ${
              isActive ? 'text-blue-400' : 'text-slate-400 group-hover:text-slate-200'
            }`}
          />
          <span className="truncate">{item.label}</span>
        </span>
        {typeof item.count === 'number' && (
          <span
            className={`font-mono text-xs tabular-nums ${
              isActive ? 'text-blue-200' : 'text-slate-500 group-hover:text-slate-300'
            }`}
          >
            {item.count}
          </span>
        )}
      </button>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0B1220] text-slate-100 select-none transition-colors duration-200 dark:bg-[#070B14]">
      {/* Brand header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800/90 px-5">
        <button
          type="button"
          onClick={() => navigate('dashboard')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 text-white shadow-sm">
            <FileCheck2 className="h-4 w-4" />
          </span>
          <span className="font-display text-base font-bold tracking-tight text-white whitespace-nowrap">
            ScopeLens AI
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable Navigation */}
      <div className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        <div>
          <p className="mb-2 px-3 text-xs font-medium text-slate-500">Workspace</p>
          <nav className="space-y-1">{workspaceItems.map(renderNavButton)}</nav>
        </div>

        {activeProject && (
          <>
            <div className="border-t border-slate-800/80 pt-5">
              <div className="mb-2.5 px-3">
                <p className="text-xs font-medium text-slate-500">Active Engagement</p>
                <p className="mt-0.5 truncate text-sm font-semibold text-slate-100">
                  {activeProject.name}
                </p>
                <p className="truncate text-xs text-slate-400">
                  {activeProject.clientOrganization}
                </p>
              </div>
              <nav className="space-y-1">{analysisItems.map(renderNavButton)}</nav>
            </div>

            <div className="border-t border-slate-800/80 pt-5">
              <p className="mb-2 px-3 text-xs font-medium text-slate-500">Brief & Delivery</p>
              <nav className="space-y-1">{outputItems.map(renderNavButton)}</nav>
            </div>
          </>
        )}
      </div>

      {/* User Footer */}
      {user && (
        <div className="shrink-0 border-t border-slate-800/90 p-3">
          <div className="flex items-center justify-between gap-2 rounded-lg px-2 py-2">
            <div className="flex min-w-0 items-center gap-2.5">
              {!avatarFailed && user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="h-8 w-8 shrink-0 rounded-full object-cover ring-1 ring-slate-700"
                />
              ) : (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-semibold text-blue-200 ring-1 ring-slate-700">
                  {user.fullName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-100">{user.fullName}</p>
                <p className="truncate text-[11px] text-slate-400">{user.organization}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              title="Sign out"
              className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="no-print hidden w-[264px] shrink-0 border-r border-slate-800 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileSidebarOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px]"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative z-10 h-full w-[276px] max-w-[85vw] shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
