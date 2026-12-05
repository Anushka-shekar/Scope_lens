import React from 'react';
import { ChevronDown, ChevronRight, FolderPlus, Menu, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { AppView } from '../../types/scope';

const VIEW_LABELS: Record<AppView, string> = {
  landing: 'Home',
  login: 'Sign In',
  register: 'Create Account',
  dashboard: 'Dashboard',
  'new-project': 'New Project',
  'request-analysis': 'Request Analysis',
  'confirmed-requirements': 'Confirmed Requirements',
  'unclear-requirements': 'Unclear Requirements',
  'missing-requirements': 'Missing Requirements',
  'vague-terms': 'Vague Term Detection',
  'risk-analysis': 'Risk Analysis',
  'clarification-questions': 'Clarification Questions',
  'project-brief': 'Project Brief Editor',
  deliverables: 'Deliverables Checklist',
  'scope-comparison': 'Scope Comparison',
  settings: 'Workspace Settings',
};

const PROJECT_SCOPED_VIEWS: AppView[] = [
  'request-analysis',
  'confirmed-requirements',
  'unclear-requirements',
  'missing-requirements',
  'vague-terms',
  'risk-analysis',
  'clarification-questions',
  'project-brief',
  'deliverables',
  'scope-comparison',
];

export const AppHeader: React.FC = () => {
  const {
    projects,
    activeProject,
    currentView,
    navigate,
    selectProject,
    setMobileSidebarOpen,
  } = useWorkspace();
  const { isDark, toggleTheme } = useTheme();

  const isProjectView = PROJECT_SCOPED_VIEWS.includes(currentView);

  return (
    <header className="no-print sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm transition-colors duration-200 sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-[#0F172A]/95">
      {/* Left: Mobile toggle + Breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400"
        >
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="hidden shrink-0 transition-colors hover:text-slate-900 sm:inline whitespace-nowrap dark:hover:text-white"
          >
            Workspace
          </button>

          {isProjectView && activeProject && (
            <>
              <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-slate-400 sm:inline dark:text-slate-600" />
              <div className="relative flex min-w-0 items-center">
                <select
                  aria-label="Switch active project"
                  value={activeProject.id}
                  onChange={(e) => selectProject(e.target.value, currentView)}
                  className="max-w-[170px] cursor-pointer appearance-none truncate rounded-md border-0 bg-transparent py-1 pr-6 pl-1.5 font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none sm:max-w-[240px] dark:bg-transparent dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                      {p.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none -ml-5 h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
              </div>
            </>
          )}

          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-600" />
          <span className="truncate font-semibold text-slate-900 dark:text-white">
            {VIEW_LABELS[currentView]}
          </span>
        </nav>
      </div>

      {/* Right: Theme Toggle + Primary Action */}
      <div className="flex shrink-0 items-center gap-2.5">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-amber-300 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-amber-200"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {currentView === 'new-project' ? (
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Back to Dashboard
          </button>
        ) : (
          <button
            type="button"
            onClick={() => navigate('new-project')}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0"
          >
            <FolderPlus className="h-3.5 w-3.5" />
            <span>New Project</span>
          </button>
        )}
      </div>
    </header>
  );
};
