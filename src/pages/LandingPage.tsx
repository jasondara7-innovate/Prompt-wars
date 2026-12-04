import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  CheckCircle2,
  Compass,
  FolderGit2,
  Map,
  Target,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { api } from '../lib/api';

const HERO_IMAGE = '/src/assets/images/hero_career_compass_1796358799706.jpg';
const PATHWAY_IMAGE = '/src/assets/images/pathway_software_ai_1796358799737.jpg';

const JOURNEY_STEPS = [
  'Create student account & complete Class 10 onboarding',
  'Run AI Career Discovery across interests & preferred subjects',
  'Compare top 5 matching paths and pick Software & AI',
  'Generate a 3-stage Beginner, Intermediate & Advanced roadmap',
  'Build core Python, Git & Math habits via free verified courses',
  'Ship portfolio projects & track weekly AI action plans',
];

export function LandingPage() {
  const { workspace, navigate, setWorkspace, setGlobalError } = useWorkspace();
  const [demoLoading, setDemoLoading] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [pathwayImgFailed, setPathwayImgFailed] = useState(false);

  const handleLaunchDemo = async () => {
    setDemoLoading(true);
    try {
      const res = await api.loginDemo();
      setWorkspace(res.workspace);
      navigate('dashboard');
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : 'Unable to start demo session.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B19] text-slate-100">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070B19]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="text-lg font-display font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            CareerCompass AI
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <a href="#pathways" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Pathways
            </a>
            <a href="#capabilities" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Capabilities
            </a>
            <a href="#demo-journey" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Demo Journey
            </a>
            <a href="#standards" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Standards
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => navigate(workspace ? 'dashboard' : 'auth')}
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white transition-colors whitespace-nowrap shrink-0"
            >
              {workspace ? 'Open Workspace' : 'Get Started'}
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Split Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-sm font-medium text-violet-300 tracking-wide">
                Class 10 · Intermediate · College · First Career
              </p>

              <h1
                className="font-display font-bold tracking-tight text-white leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
              >
                Your Personal AI Career Operating System
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                CareerCompass AI maps your interests, subjects, and current education stage into a living roadmap—connecting stream choices, free verified courses, portfolio projects, and real opportunities in one workspace.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => navigate(workspace ? 'dashboard' : 'auth')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{workspace ? 'Go to Dashboard' : 'Start Free Account'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={handleLaunchDemo}
                  disabled={demoLoading}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-medium text-slate-200 bg-[#0F162B] hover:bg-[#16203B] border border-slate-800 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  <Compass className="h-4 w-4 text-violet-400" />
                  <span>{demoLoading ? 'Loading Demo...' : 'Try Class 10 Demo'}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] sm:min-h-[360px] rounded-2xl overflow-hidden border border-slate-800/80 bg-[#0F162B]">
                {!heroImgFailed ? (
                  <img
                    src={HERO_IMAGE}
                    alt="Students studying in a modern architectural engineering studio at twilight"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#0F162B] to-[#1A1438]">
                    <Compass className="h-12 w-12 text-violet-400 mb-3" />
                    <p className="font-display font-semibold text-white">Structured Career Guidance Studio</p>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#070B19]/90 via-[#070B19]/25 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-6">
                  <p className="text-xs text-slate-300 mb-1">Continuous Progression Tracking</p>
                  <p className="text-sm sm:text-base font-medium text-white">
                    From choosing Class 11 subjects to shipping GitHub projects and preparing for your first engineering internship.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 3-Stage Progression Strip */}
          <div id="pathways" className="grid md:grid-cols-3 gap-6 mt-14 pt-12 border-t border-slate-800/80">
            <div className="space-y-2">
              <p className="text-xs font-mono text-violet-400">01. After Class 10</p>
              <h2 className="text-lg font-display font-semibold text-white">Stream & Subject Clarity</h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                Evaluate Science, Commerce, Humanities, and interdisciplinary tracks against concrete careers before locking your Class 11–12 subjects.
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-mono text-violet-400">02. Intermediate & Pre-College</p>
              <h2 className="text-lg font-display font-semibold text-white">Degrees & Foundation Skills</h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                Pair board preparation with verified free courses, beginner projects, and early competitions without overwhelming your school schedule.
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-mono text-violet-400">03. College & Early Career</p>
              <h2 className="text-lg font-display font-semibold text-white">Projects, Internships & Placements</h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                Close skill gaps with weekly AI action plans, build a documented GitHub portfolio, and track hackathons and internship deadlines.
              </p>
            </div>
          </div>
        </section>

        {/* Capabilities Bento Grid */}
        <section id="capabilities" className="border-t border-slate-800/80 bg-[#0B1120]/60 py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-2xl space-y-3">
              <p className="text-sm font-medium text-violet-400">Platform Architecture</p>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-white" style={{ textWrap: 'balance' }}>
                Eight connected modules built around your saved progress
              </h2>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 rounded-2xl border border-slate-800/80 bg-[#0F162B] overflow-hidden grid md:grid-cols-2">
                <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
                  <div className="space-y-3">
                    <Bot className="h-6 w-6 text-violet-400" />
                    <h3 className="text-xl font-display font-semibold text-white">
                      Context-Aware Personal AI Career Agent
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      Unlike standalone chatbots, your agent reads your saved education level, completed milestones, tracked skills, active projects, and bookmarked opportunities to compute your next best weekly action.
                    </p>
                  </div>
                  <div className="text-xs text-slate-400">
                    Weekly Action Plans · Skill-Gap Analysis · Next Best Step
                  </div>
                </div>
                <div className="min-h-[220px] bg-[#0B1120]">
                  {!pathwayImgFailed ? (
                    <img
                      src={PATHWAY_IMAGE}
                      alt="Developer workstation displaying code and mathematical graphs"
                      referrerPolicy="no-referrer"
                      onError={() => setPathwayImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center p-6">
                      <Target className="h-10 w-10 text-violet-400" />
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <Target className="h-6 w-6 text-violet-400" />
                  <h3 className="text-xl font-display font-semibold text-white">Exploratory AI Career Discovery</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Answer structured questions on problem styles and subjects to inspect 5 tailored careers plus 3 alternatives—explicitly framed as guidance, never fixed predictions.
                  </p>
                </div>
                <div className="text-xs text-slate-400">Qualifications · Stream Advice · Career Paths</div>
              </div>

              <div className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 sm:p-8 space-y-3">
                <Map className="h-5 w-5 text-violet-400" />
                <h3 className="text-lg font-display font-semibold text-white">3-Stage Adaptive Roadmaps</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Beginner, Intermediate, and Advanced milestones across academics, certifications, projects, and internships with persistent progress tracking.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 sm:p-8 space-y-3">
                <BookOpen className="h-5 w-5 text-violet-400" />
                <h3 className="text-lg font-display font-semibold text-white">Verified Free Learning & Projects</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Curated links to CS50, freeCodeCamp, Khan Academy, and Kaggle paired with step-by-step project implementation plans and GitHub checklists.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 sm:p-8 space-y-3">
                <Briefcase className="h-5 w-5 text-violet-400" />
                <h3 className="text-lg font-display font-semibold text-white">Honest Opportunity Discovery</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Filter hackathons, scholarships, and internships by education eligibility and skills, with clear labels distinguishing live official portals from sample listings.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Demo Journey Section */}
        <section id="demo-journey" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 sm:p-10 grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs font-mono text-violet-400">Included End-to-End Walkthrough</p>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-white" style={{ textWrap: 'balance' }}>
                Experience the Class 10 to Software & AI Demo Journey
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Sign directly into Arjun Sharma’s Class 10 workspace (interests: Mathematics, Computers, Problem Solving) to explore every interactive page immediately, or register your own student profile.
              </p>
              <div className="pt-2 flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={handleLaunchDemo}
                  disabled={demoLoading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white transition-colors"
                >
                  <FolderGit2 className="h-4 w-4" />
                  <span>{demoLoading ? 'Starting Demo...' : 'Launch Class 10 Demo Workspace'}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-3">
              {JOURNEY_STEPS.map((step, i) => (
                <div
                  key={step}
                  className="flex items-start gap-3 py-2.5 border-b border-slate-800/70 last:border-b-0"
                >
                  <CheckCircle2 className="h-4 w-4 text-violet-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-slate-200">
                    <span className="font-mono text-xs text-slate-400 mr-2 tabular-nums">
                      {String(i + 1).padStart(2, '0')}.
                    </span>
                    {step}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Standards */}
        <section id="standards" className="border-t border-slate-800/80 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-8 text-sm">
            <div className="space-y-1.5">
              <h3 className="font-display font-semibold text-white">Student Control First</h3>
              <p className="text-slate-400 leading-relaxed">
                AI suggestions explain trade-offs and qualifications while leaving stream and career selections completely in your hands.
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="font-display font-semibold text-white">No Fabricated Deadlines</h3>
              <p className="text-slate-400 leading-relaxed">
                Official portals and verified open courseware are separated transparently from illustrative sample opportunities.
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="font-display font-semibold text-white">Server-Side AI Privacy</h3>
              <p className="text-slate-400 leading-relaxed">
                All Gemini model calls run on the backend with structured validation and isolated per-student workspace persistence.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>CareerCompass AI · Personal Student Career Operating System</p>
          <div className="flex items-center gap-6">
            <button type="button" onClick={() => navigate('auth')} className="hover:text-white transition-colors">
              Sign In
            </button>
            <button type="button" onClick={handleLaunchDemo} className="hover:text-white transition-colors">
              Class 10 Demo
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
