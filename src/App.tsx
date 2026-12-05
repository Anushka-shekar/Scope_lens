import React from 'react';
import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';
import { ScopeGuideChat } from './components/common/ScopeGuideChat';
import { SourceQuoteModal } from './components/common/SourceQuoteModal';
import { ToastContainer } from './components/common/ToastContainer';
import { AppHeader } from './components/layout/AppHeader';
import { AppSidebar } from './components/layout/AppSidebar';
import { ThemeProvider } from './context/ThemeContext';
import { useWorkspace, WorkspaceProvider } from './context/WorkspaceContext';
import { AuthPage } from './pages/AuthPage';
import { ClarificationQuestionsPage } from './pages/ClarificationQuestionsPage';
import { ConfirmedRequirementsPage } from './pages/ConfirmedRequirementsPage';
import { CreateProjectPage } from './pages/CreateProjectPage';
import { DashboardPage } from './pages/DashboardPage';
import { DeliverablesChecklistPage } from './pages/DeliverablesChecklistPage';
import { LandingPage } from './pages/LandingPage';
import { MissingRequirementsPage } from './pages/MissingRequirementsPage';
import { ProjectBriefEditorPage } from './pages/ProjectBriefEditorPage';
import { RequestAnalysisPage } from './pages/RequestAnalysisPage';
import { RiskAnalysisPage } from './pages/RiskAnalysisPage';
import { ScopeComparisonPage } from './pages/ScopeComparisonPage';
import { SettingsPage } from './pages/SettingsPage';
import { UnclearRequirementsPage } from './pages/UnclearRequirementsPage';
import { VagueTermsPage } from './pages/VagueTermsPage';

const AppRouter: React.FC = () => {
  const { currentView, isInitializing, user } = useWorkspace();

  if (isInitializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white dark:bg-[#0B1120]">
        <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600 dark:text-slate-300">
          <Loader2 className="h-4 w-4 animate-spin text-blue-600 dark:text-blue-400" />
          <span>Loading ScopeLens AI workspace...</span>
        </div>
      </div>
    );
  }

  if (currentView === 'landing') {
    return (
      <>
        <LandingPage />
        <ScopeGuideChat />
        <ToastContainer />
      </>
    );
  }

  if (currentView === 'login' || currentView === 'register' || !user) {
    return (
      <>
        <AuthPage mode={currentView === 'register' ? 'register' : 'login'} />
        <ToastContainer />
      </>
    );
  }

  const renderWorkspaceView = () => {
    switch (currentView) {
      case 'dashboard':
        return <DashboardPage />;
      case 'new-project':
        return <CreateProjectPage />;
      case 'request-analysis':
        return <RequestAnalysisPage />;
      case 'confirmed-requirements':
        return <ConfirmedRequirementsPage />;
      case 'unclear-requirements':
        return <UnclearRequirementsPage />;
      case 'missing-requirements':
        return <MissingRequirementsPage />;
      case 'vague-terms':
        return <VagueTermsPage />;
      case 'risk-analysis':
        return <RiskAnalysisPage />;
      case 'clarification-questions':
        return <ClarificationQuestionsPage />;
      case 'project-brief':
        return <ProjectBriefEditorPage />;
      case 'deliverables':
        return <DeliverablesChecklistPage />;
      case 'scope-comparison':
        return <ScopeComparisonPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-slate-900 transition-colors duration-200 dark:bg-[#0B1120] dark:text-slate-100">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader />
        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-7 sm:px-6 lg:px-8">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {renderWorkspaceView()}
          </motion.div>
        </main>
      </div>
      <SourceQuoteModal />
      <ScopeGuideChat />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <WorkspaceProvider>
        <AppRouter />
      </WorkspaceProvider>
    </ThemeProvider>
  );
}
