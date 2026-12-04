import { Loader2 } from 'lucide-react';
import { WorkspaceProvider, useWorkspace } from './context/WorkspaceContext';
import { AgentPage } from './pages/AgentPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { DiscoveryPage } from './pages/DiscoveryPage';
import { LandingPage } from './pages/LandingPage';
import { LearnPage } from './pages/LearnPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { OpportunitiesPage } from './pages/OpportunitiesPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProjectBuilderPage } from './pages/ProjectBuilderPage';
import { RecommendationsPage } from './pages/RecommendationsPage';
import { RoadmapPage } from './pages/RoadmapPage';

function AppRouter() {
  const { workspace, loadingAuth, activePage } = useWorkspace();

  if (loadingAuth) {
    return (
      <div className="min-h-screen bg-[#070B19] flex flex-col items-center justify-center gap-3 text-slate-300">
        <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
        <p className="text-sm">Loading CareerCompass AI...</p>
      </div>
    );
  }

  if (activePage === 'landing') {
    return <LandingPage />;
  }

  if (!workspace) {
    return <AuthPage />;
  }

  if (activePage === 'auth') {
    return workspace.profile.onboardingCompleted ? <DashboardPage /> : <OnboardingPage />;
  }

  switch (activePage) {
    case 'onboarding':
      return <OnboardingPage />;
    case 'discovery':
      return <DiscoveryPage />;
    case 'recommendations':
      return <RecommendationsPage />;
    case 'roadmap':
      return <RoadmapPage />;
    case 'learn':
      return <LearnPage />;
    case 'projects':
      return <ProjectBuilderPage />;
    case 'opportunities':
      return <OpportunitiesPage />;
    case 'agent':
      return <AgentPage />;
    case 'profile':
      return <ProfilePage />;
    case 'dashboard':
    default:
      return <DashboardPage />;
  }
}

export default function App() {
  return (
    <WorkspaceProvider>
      <AppRouter />
    </WorkspaceProvider>
  );
}
