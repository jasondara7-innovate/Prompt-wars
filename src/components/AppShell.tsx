import React, { useState } from 'react';
import {
  BookOpen,
  Bot,
  Briefcase,
  Compass,
  FolderGit2,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Sparkles,
  Target,
  UserCircle,
  X,
} from 'lucide-react';
import { useWorkspace, type AppPage } from '../context/WorkspaceContext';
import { StatusAlert } from './StatusAlert';

interface NavItem {
  id: AppPage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'discovery', label: 'Career Discovery', icon: Compass },
  { id: 'recommendations', label: 'Recommendations', icon: Target },
  { id: 'roadmap', label: 'Roadmap', icon: Map },
  { id: 'learn', label: 'Learn & Upskill', icon: BookOpen },
  { id: 'projects', label: 'Project Builder', icon: FolderGit2 },
  { id: 'opportunities', label: 'Opportunities', icon: Briefcase },
  { id: 'agent', label: 'AI Career Agent', icon: Bot },
  { id: 'profile', label: 'Profile & Settings', icon: UserCircle },
];

const PAGE_TITLES: Record<AppPage, string> = {
  landing: 'Home',
  auth: 'Sign In',
  onboarding: 'Student Onboarding',
  dashboard: 'Student Dashboard',
  discovery: 'Career Discovery Assessment',
  recommendations: 'Career Recommendations',
  roadmap: 'Personalized Roadmap',
  learn: 'Learn & Upskill',
  projects: 'Project Builder',
  opportunities: 'Opportunities',
  agent: 'Personal AI Career Agent',
  profile: 'Profile & Settings',
};

export function AppShell({
  children,
  headerAction,
}: {
  children: React.ReactNode;
  headerAction?: React.ReactNode;
}) {
  const { workspace, activePage, navigate, globalError, setGlobalError, logout } = useWorkspace();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const profile = workspace?.profile;
  const user = workspace?.user;

  return (
    <div className="min-h-screen bg-[#070B19] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-800/80 bg-[#0B1120]">
        <div className="flex items-center justify-between px-5 h-16 border-b border-slate-800/80">
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="flex items-center gap-2.5 text-left font-display font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 text-white">
              <Compass className="h-4 w-4" />
            </span>
            <span className="text-base">CareerCompass AI</span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Primary Workspace Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-violet-600/20 text-violet-200 border border-violet-500/30'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-violet-400' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800/80 space-y-3">
          {profile && (
            <div className="flex items-center gap-3">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.fullName}
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 rounded-full object-cover border border-slate-700 shrink-0"
                />
              ) : (
                <div className="h-9 w-9 rounded-full bg-violet-900/60 border border-violet-500/30 flex items-center justify-center text-sm font-semibold text-violet-200 shrink-0">
                  {profile.fullName.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-100 truncate">{profile.fullName}</p>
                <p className="text-xs text-slate-400 truncate">
                  {profile.educationLevel}
                  {user?.isDemo ? ' · Demo' : ''}
                </p>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 bg-slate-900/80 hover:bg-slate-800 border border-slate-800 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] bg-[#0B1120] border-r border-slate-800 flex flex-col z-10">
            <div className="flex items-center justify-between px-5 h-14 border-b border-slate-800">
              <span className="font-display font-bold text-white flex items-center gap-2">
                <Compass className="h-4 w-4 text-violet-400" />
                CareerCompass AI
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-white"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      navigate(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-violet-600/20 text-violet-200 border border-violet-500/30'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 bg-slate-900 border border-slate-800"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-14 lg:h-16 bg-[#070B19]/90 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-300 hover:bg-slate-800/70"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-slate-400 truncate hidden sm:block">
                Workspace / {PAGE_TITLES[activePage]}
              </p>
              <h1 className="text-base sm:text-lg font-display font-semibold text-white truncate">
                {PAGE_TITLES[activePage]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {headerAction}
            {activePage !== 'agent' && (
              <button
                type="button"
                onClick={() => navigate('agent')}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white transition-colors whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Ask AI Agent</span>
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto space-y-6">
          {workspace && !workspace.aiConfigured && (
            <StatusAlert
              type="info"
              message="Gemini AI key is not currently set in Settings > Secrets. Saved workspace features work normally; configure GEMINI_API_KEY to run live AI discovery, roadmap generation, and agent chat."
            />
          )}
          {globalError && (
            <StatusAlert type="error" message={globalError} onDismiss={() => setGlobalError(null)} />
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
