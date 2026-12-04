import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  Briefcase,
  CheckCircle2,
  Circle,
  ExternalLink,
  FolderGit2,
  Loader2,
  Map,
  Send,
  Target,
} from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { AppShell } from '../components/AppShell';
import { useWorkspace } from '../context/WorkspaceContext';
import { api } from '../lib/api';

export function DashboardPage() {
  const { workspace, setWorkspace, navigate, setGlobalError } = useWorkspace();
  const [quickQuestion, setQuickQuestion] = useState('');
  const [askingAgent, setAskingAgent] = useState(false);

  const profile = workspace?.profile;
  const milestones = workspace?.milestones ?? [];
  const skills = workspace?.skills ?? [];
  const courses = workspace?.courses ?? [];
  const projects = workspace?.projects ?? [];
  const opportunities = workspace?.opportunities ?? [];
  const bookmarks = workspace?.bookmarks ?? [];
  const weeklyPlan = workspace?.weeklyPlan ?? null;
  const chatHistory = workspace?.chatHistory ?? [];

  const metrics = useMemo(() => {
    const completedMilestones = milestones.filter((m) => m.status === 'completed').length;
    const roadmapPct =
      milestones.length > 0 ? Math.round((completedMilestones / milestones.length) * 100) : 0;

    const avgSkill =
      skills.length > 0
        ? Math.round(skills.reduce((acc, s) => acc + s.progressPct, 0) / skills.length)
        : 0;

    const activeProjects = projects.filter(
      (p) => p.status === 'in_progress' || p.status === 'completed' || p.status === 'saved'
    );
    const completedProjects = projects.filter((p) => p.status === 'completed').length;
    const completedCourses = courses.filter((c) => c.completed).length;

    const readinessPct = Math.round(
      roadmapPct * 0.45 + avgSkill * 0.35 + Math.min(100, activeProjects.length * 25) * 0.2
    );

    const stageStats = (['beginner', 'intermediate', 'advanced'] as const).map((stage) => {
      const list = milestones.filter((m) => m.stage === stage);
      const done = list.filter((m) => m.status === 'completed').length;
      return {
        stage,
        done,
        total: list.length,
        pct: list.length > 0 ? Math.round((done / list.length) * 100) : 0,
      };
    });

    const achievements: string[] = [];
    milestones
      .filter((m) => m.status === 'completed')
      .slice(-3)
      .forEach((m) => achievements.push(`Milestone completed: ${m.title}`));
    projects
      .filter((p) => p.status === 'completed')
      .forEach((p) => achievements.push(`Shipped project: ${p.title}`));
    courses
      .filter((c) => c.completed)
      .forEach((c) => achievements.push(`Finished course: ${c.title}`));
    if (profile?.onboardingCompleted && achievements.length === 0) {
      achievements.push(`Completed ${profile.educationLevel} student onboarding profile`);
    }

    return {
      completedMilestones,
      roadmapPct,
      avgSkill,
      activeProjects,
      completedProjects,
      completedCourses,
      readinessPct,
      stageStats,
      achievements,
    };
  }, [milestones, skills, projects, courses, profile]);

  const bookmarkedOpps = useMemo(() => {
    const ids = new Set(bookmarks.map((b) => b.opportunityId));
    const saved = opportunities.filter((o) => ids.has(o.id));
    if (saved.length > 0) return saved.slice(0, 3);
    const edu = profile?.educationLevel || 'Class 10';
    return opportunities
      .filter((o) => o.educationEligibility.includes(edu))
      .slice(0, 3);
  }, [bookmarks, opportunities, profile?.educationLevel]);

  if (!workspace || !profile) return null;

  const handleQuickAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickQuestion.trim();
    if (!q || askingAgent) return;
    setAskingAgent(true);
    try {
      const res = await api.sendAgentMessage(q);
      setWorkspace(res.workspace);
      setQuickQuestion('');
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : 'Unable to reach AI Career Agent.');
    } finally {
      setAskingAgent(false);
    }
  };

  const latestAgentReply = [...chatHistory].reverse().find((m) => m.role === 'assistant');

  const readinessChartData = [
    { name: 'Readiness Built', value: Math.max(4, metrics.readinessPct), color: '#7C3AED' },
    { name: 'Remaining', value: Math.max(0, 100 - metrics.readinessPct), color: '#1E293B' },
  ];

  const handleToggleWeeklyTask = async (planId: string, taskId: string, completed: boolean) => {
    try {
      const res = await api.toggleWeeklyTask(planId, taskId, completed);
      setWorkspace(res.workspace);
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : 'Unable to update task.');
    }
  };

  return (
    <AppShell>
      {/* Welcome Banner & Career Readiness Overview */}
      <section className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 grid lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-center gap-3">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.fullName}
                referrerPolicy="no-referrer"
                className="h-12 w-12 rounded-full object-cover border border-slate-700"
              />
            ) : (
              <div className="h-12 w-12 rounded-full bg-violet-900/60 border border-violet-500/30 flex items-center justify-center text-lg font-bold text-violet-200">
                {profile.fullName.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <p className="text-xs text-slate-400">
                {profile.educationLevel} · {profile.stream || 'Exploring streams'}
              </p>
              <h2 className="text-2xl font-display font-bold text-white">
                Welcome back, {profile.fullName.split(' ')[0]}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="inline-flex items-center gap-2 text-sm text-slate-200">
              <Target className="h-4 w-4 text-violet-400 shrink-0" />
              <span>
                Goal:{' '}
                <strong className="text-white">
                  {profile.selectedCareerTitle || profile.careerGoals || 'Run Career Discovery'}
                </strong>
              </span>
            </div>
            {!profile.selectedCareerTitle && (
              <button
                type="button"
                onClick={() => navigate('discovery')}
                className="text-xs font-semibold text-violet-400 hover:text-violet-300"
              >
                Take Discovery Assessment →
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-slate-800/80">
            <div>
              <p className="text-xs text-slate-400">Roadmap</p>
              <p className="text-xl font-mono font-semibold text-white tabular-nums">
                {metrics.completedMilestones}/{milestones.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Avg Skill Mastery</p>
              <p className="text-xl font-mono font-semibold text-white tabular-nums">{metrics.avgSkill}%</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Active Projects</p>
              <p className="text-xl font-mono font-semibold text-white tabular-nums">
                {metrics.activeProjects.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Courses Done</p>
              <p className="text-xl font-mono font-semibold text-white tabular-nums">
                {metrics.completedCourses}/{courses.length}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 flex items-center justify-between gap-4 border-t lg:border-t-0 lg:border-l border-slate-800/80 pt-5 lg:pt-0 lg:pl-6">
          <div className="w-28 h-28 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={readinessChartData}
                  dataKey="value"
                  innerRadius={34}
                  outerRadius={48}
                  startAngle={90}
                  endAngle={-270}
                  stroke="none"
                >
                  {readinessChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#070B19',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-slate-400">Stage Readiness Index</p>
            <p className="text-3xl font-mono font-bold text-white tabular-nums">{metrics.readinessPct}%</p>
            <p className="text-xs text-slate-400 leading-relaxed">
              Computed from completed milestones, skill mastery, and active projects.
            </p>
          </div>
        </div>
      </section>

      {/* Main Grid: Roadmap + Weekly Action Plan */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Roadmap Progress */}
        <section className="lg:col-span-6 rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Map className="h-4 w-4 text-violet-400" />
              <h3 className="text-base font-display font-semibold text-white">Roadmap Progress</h3>
            </div>
            <button
              type="button"
              onClick={() => navigate('roadmap')}
              className="text-xs font-medium text-violet-400 hover:text-violet-300 inline-flex items-center gap-1"
            >
              <span>Open Full Roadmap</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {milestones.length === 0 ? (
            <p className="text-sm text-slate-400 py-4">
              Select a career recommendation to generate your 3-stage roadmap.
            </p>
          ) : (
            <div className="space-y-4">
              {metrics.stageStats.map((st) => (
                <div key={st.stage} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="capitalize font-medium text-slate-200">{st.stage} Stage</span>
                    <span className="font-mono text-slate-400 tabular-nums">
                      {st.done}/{st.total} ({st.pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-violet-500 transition-all"
                      style={{ width: `${st.pct}%` }}
                    />
                  </div>
                </div>
              ))}

              <div className="pt-3 border-t border-slate-800/80 space-y-2">
                <p className="text-xs font-medium text-slate-400">Up Next on Your Roadmap</p>
                {milestones
                  .filter((m) => m.status !== 'completed')
                  .slice(0, 3)
                  .map((m) => (
                    <div key={m.id} className="flex items-center justify-between text-xs py-1">
                      <span className="text-slate-200 truncate pr-3">{m.title}</span>
                      <span className="text-slate-400 capitalize shrink-0">{m.stage}</span>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </section>

        {/* Weekly Action Plan */}
        <section className="lg:col-span-6 rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-violet-400" />
              <h3 className="text-base font-display font-semibold text-white">Weekly Action Plan</h3>
            </div>
            <button
              type="button"
              onClick={() => navigate('agent')}
              className="text-xs font-medium text-violet-400 hover:text-violet-300 inline-flex items-center gap-1"
            >
              <span>Open AI Agent</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {weeklyPlan ? (
            <div className="space-y-3">
              <p className="text-xs text-violet-300">{weeklyPlan.nextBestAction}</p>
              <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                {weeklyPlan.tasks.slice(0, 5).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleToggleWeeklyTask(weeklyPlan.id, t.id, !t.completed)}
                    className="w-full text-left flex items-start gap-2.5 p-2 rounded-lg hover:bg-slate-800/40 transition-colors"
                  >
                    {t.completed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p className={`text-xs font-medium ${t.completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                        {t.title}
                      </p>
                      <p className="text-[11px] text-slate-500 tabular-nums">
                        {t.day} · {t.durationMinutes} min
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-6 text-center space-y-3">
              <p className="text-sm text-slate-400">No weekly action plan generated yet.</p>
              <button
                type="button"
                onClick={() => navigate('agent')}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white"
              >
                Generate with AI Agent
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Skills, Current Projects & Courses */}
      <div className="grid lg:grid-cols-3 gap-6">
        <section className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-display font-semibold text-white">Skills Being Learned</h3>
            <button
              type="button"
              onClick={() => navigate('learn')}
              className="text-xs font-medium text-violet-400 hover:text-violet-300"
            >
              Manage →
            </button>
          </div>
          {skills.length === 0 ? (
            <p className="text-xs text-slate-400">No skills tracked yet.</p>
          ) : (
            <div className="space-y-3">
              {skills.slice(0, 5).map((sk) => (
                <div key={sk.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-200">{sk.name}</span>
                    <span className="font-mono text-slate-400 tabular-nums">{sk.progressPct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full bg-indigo-500" style={{ width: `${sk.progressPct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-violet-400" />
              <h3 className="text-base font-display font-semibold text-white">Current Projects</h3>
            </div>
            <button
              type="button"
              onClick={() => navigate('projects')}
              className="text-xs font-medium text-violet-400 hover:text-violet-300"
            >
              View All →
            </button>
          </div>
          {projects.length === 0 ? (
            <p className="text-xs text-slate-400">No projects added yet.</p>
          ) : (
            <div className="space-y-3">
              {projects.slice(0, 3).map((p) => (
                <div key={p.id} className="py-2 border-b border-slate-800/70 last:border-b-0">
                  <p className="text-xs font-semibold text-white">{p.title}</p>
                  <p className="text-[11px] text-slate-400 capitalize mt-0.5">
                    {p.difficulty} · {p.status.replace('_', ' ')} · {p.technologies.slice(0, 2).join(', ')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-violet-400" />
              <h3 className="text-base font-display font-semibold text-white">Recommended Courses</h3>
            </div>
            <button
              type="button"
              onClick={() => navigate('learn')}
              className="text-xs font-medium text-violet-400 hover:text-violet-300"
            >
              Explore →
            </button>
          </div>
          {courses.length === 0 ? (
            <p className="text-xs text-slate-400">No courses recommended yet.</p>
          ) : (
            <div className="space-y-3">
              {courses.slice(0, 3).map((c) => (
                <div key={c.id} className="py-2 border-b border-slate-800/70 last:border-b-0">
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-slate-100 hover:text-violet-300 inline-flex items-center gap-1"
                  >
                    <span>{c.title}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {c.provider} · {c.difficulty}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Upcoming Opportunities + Recent Achievements */}
      <div className="grid lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-violet-400" />
              <h3 className="text-base font-display font-semibold text-white">
                Opportunities Matched to Your Stage
              </h3>
            </div>
            <button
              type="button"
              onClick={() => navigate('opportunities')}
              className="text-xs font-medium text-violet-400 hover:text-violet-300"
            >
              Browse All →
            </button>
          </div>
          <div className="space-y-3">
            {bookmarkedOpps.map((opp) => (
              <div
                key={opp.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-2.5 border-b border-slate-800/70 last:border-b-0"
              >
                <div>
                  <p className="text-sm font-medium text-white">{opp.title}</p>
                  <p className="text-xs text-slate-400 capitalize">
                    {opp.type} · {opp.deadline} · {opp.isSample ? 'Sample Demo' : 'Official Portal'}
                  </p>
                </div>
                <a
                  href={opp.applicationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-violet-400 hover:text-violet-300 inline-flex items-center gap-1 shrink-0"
                >
                  <span>Details</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-violet-400" />
            <h3 className="text-base font-display font-semibold text-white">Recent Achievements</h3>
          </div>
          <ul className="space-y-2.5 text-xs text-slate-300">
            {metrics.achievements.map((ach) => (
              <li key={ach} className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{ach}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Inline AI Career Assistant */}
      <section className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-violet-400" />
            <h3 className="text-base font-display font-semibold text-white">Personal AI Career Assistant</h3>
          </div>
          <button
            type="button"
            onClick={() => navigate('agent')}
            className="text-xs font-medium text-violet-400 hover:text-violet-300"
          >
            Full Conversation →
          </button>
        </div>

        {latestAgentReply && (
          <p className="text-xs text-slate-300 leading-relaxed bg-[#070B19] border border-slate-800 rounded-xl p-4">
            {latestAgentReply.content}
          </p>
        )}

        <form onSubmit={handleQuickAsk} className="flex gap-2">
          <input
            type="text"
            value={quickQuestion}
            onChange={(e) => setQuickQuestion(e.target.value)}
            placeholder="Ask your Career Agent a quick question about your roadmap, skills, or stream..."
            className="flex-1 rounded-xl bg-[#070B19] border border-slate-700 px-4 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={askingAgent || !quickQuestion.trim()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white transition-colors disabled:opacity-50"
          >
            {askingAgent ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            <span>Ask</span>
          </button>
        </form>
      </section>
    </AppShell>
  );
}
