import { useMemo, useState } from 'react';
import { CheckCircle2, Circle, Clock, Loader2, Map, RefreshCw } from 'lucide-react';
import type { MilestoneCategory, MilestoneStage, MilestoneStatus } from '../../shared/types';
import { AppShell } from '../components/AppShell';
import { StatusAlert } from '../components/StatusAlert';
import { useWorkspace } from '../context/WorkspaceContext';
import { api } from '../lib/api';

const STAGE_LABELS: Record<MilestoneStage, { title: string; subtitle: string }> = {
  beginner: { title: 'Stage 01 · Beginner Foundation', subtitle: 'Stream choices, core fundamentals & first tools' },
  intermediate: { title: 'Stage 02 · Intermediate Mastery', subtitle: 'Structured courses, projects & university prep' },
  advanced: { title: 'Stage 03 · Advanced & Job Ready', subtitle: 'Capstones, hackathons, internships & placement prep' },
};

const CATEGORY_OPTIONS: Array<{ value: 'all' | MilestoneCategory; label: string }> = [
  { value: 'all', label: 'All Types' },
  { value: 'education', label: 'Education' },
  { value: 'skills', label: 'Skills' },
  { value: 'certification', label: 'Certifications' },
  { value: 'project', label: 'Projects' },
  { value: 'internship', label: 'Internships' },
  { value: 'career', label: 'Career' },
];

export function RoadmapPage() {
  const { workspace, setWorkspace, navigate } = useWorkspace();
  const roadmap = workspace?.roadmap;
  const milestones = workspace?.milestones || [];

  const [stageFilter, setStageFilter] = useState<'all' | MilestoneStage>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | MilestoneCategory>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [regenerating, setRegenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stats = useMemo(() => {
    const total = milestones.length;
    const completed = milestones.filter((m) => m.status === 'completed').length;
    const inProgress = milestones.filter((m) => m.status === 'in_progress').length;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, inProgress, pct };
  }, [milestones]);

  const filteredMilestones = useMemo(() => {
    return milestones.filter((m) => {
      if (stageFilter !== 'all' && m.stage !== stageFilter) return false;
      if (categoryFilter !== 'all' && m.category !== categoryFilter) return false;
      return true;
    });
  }, [milestones, stageFilter, categoryFilter]);

  const handleStatusChange = async (id: string, nextStatus: MilestoneStatus) => {
    setError(null);
    setUpdatingId(id);
    try {
      const res = await api.updateMilestoneStatus(id, nextStatus);
      setWorkspace(res.workspace);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update milestone.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRegenerate = async () => {
    setError(null);
    setRegenerating(true);
    try {
      const res = await api.regenerateRoadmap();
      setWorkspace(res.workspace);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to adapt roadmap with AI.');
    } finally {
      setRegenerating(false);
    }
  };

  return (
    <AppShell
      headerAction={
        roadmap ? (
          <button
            type="button"
            onClick={handleRegenerate}
            disabled={regenerating}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-800 whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            {regenerating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
            <span>{regenerating ? 'Adapting...' : 'Adapt with AI'}</span>
          </button>
        ) : undefined
      }
    >
      {error && <StatusAlert type="error" message={error} onDismiss={() => setError(null)} />}

      {!roadmap ? (
        <div className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-10 text-center space-y-4">
          <Map className="h-10 w-10 text-violet-400 mx-auto" />
          <h2 className="text-xl font-display font-bold text-white">No active career roadmap yet</h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Select a career goal from your Career Discovery recommendations to generate a personalized 3-stage roadmap.
          </p>
          <button
            type="button"
            onClick={() => navigate('recommendations')}
            className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white"
          >
            Choose a Career Goal
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Overview Card */}
          <div className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-mono text-violet-400">Active Roadmap · {roadmap.educationLevel}</p>
                <h2 className="text-2xl font-display font-bold text-white">{roadmap.careerTitle}</h2>
                <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">{roadmap.summary}</p>
              </div>
              <div className="shrink-0 text-left md:text-right">
                <p className="text-3xl font-mono font-semibold text-white tabular-nums">{stats.pct}%</p>
                <p className="text-xs text-slate-400 tabular-nums">
                  {stats.completed} of {stats.total} milestones completed
                </p>
              </div>
            </div>

            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-violet-600 to-indigo-400 transition-all duration-300"
                style={{ width: `${stats.pct}%` }}
              />
            </div>

            {/* Stage + Category Filters */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#070B19] border border-slate-800">
                {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStageFilter(st)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                      stageFilter === st ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {st === 'all' ? 'All Stages' : st}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#070B19] border border-slate-800">
                {CATEGORY_OPTIONS.map((cat) => (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setCategoryFilter(cat.value)}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      categoryFilter === cat.value
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Milestones Grouped by Stage */}
          {(['beginner', 'intermediate', 'advanced'] as MilestoneStage[]).map((stage) => {
            if (stageFilter !== 'all' && stageFilter !== stage) return null;
            const stageItems = filteredMilestones.filter((m) => m.stage === stage);
            if (stageItems.length === 0) return null;

            const stageCompleted = milestones.filter(
              (m) => m.stage === stage && m.status === 'completed'
            ).length;
            const stageTotal = milestones.filter((m) => m.stage === stage).length;

            return (
              <section key={stage} className="space-y-3">
                <div className="flex items-baseline justify-between px-1">
                  <div>
                    <h3 className="text-base font-display font-semibold text-white">
                      {STAGE_LABELS[stage].title}
                    </h3>
                    <p className="text-xs text-slate-400">{STAGE_LABELS[stage].subtitle}</p>
                  </div>
                  <span className="text-xs font-mono text-slate-400 tabular-nums">
                    {stageCompleted}/{stageTotal} done
                  </span>
                </div>

                <div className="rounded-2xl border border-slate-800/80 bg-[#0F162B] divide-y divide-slate-800/70">
                  {stageItems.map((ms) => {
                    const isBusy = updatingId === ms.id;
                    return (
                      <div
                        key={ms.id}
                        className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleStatusChange(
                                ms.id,
                                ms.status === 'completed' ? 'pending' : 'completed'
                              )
                            }
                            aria-label={`Toggle completion for ${ms.title}`}
                            className="mt-0.5 shrink-0 text-slate-400 hover:text-violet-400 transition-colors"
                          >
                            {ms.status === 'completed' ? (
                              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                            ) : ms.status === 'in_progress' ? (
                              <Clock className="h-5 w-5 text-amber-400" />
                            ) : (
                              <Circle className="h-5 w-5 text-slate-500" />
                            )}
                          </button>

                          <div className="space-y-1 min-w-0">
                            <p
                              className={`text-sm font-semibold ${
                                ms.status === 'completed'
                                  ? 'text-slate-400 line-through'
                                  : 'text-white'
                              }`}
                            >
                              {ms.title}
                            </p>
                            <p className="text-xs text-slate-400 leading-relaxed">{ms.description}</p>
                            <p className="text-xs text-slate-500 capitalize">
                              {ms.category} · {ms.estimatedDuration} ·{' '}
                              <span
                                className={
                                  ms.status === 'completed'
                                    ? 'text-emerald-400'
                                    : ms.status === 'in_progress'
                                      ? 'text-amber-300'
                                      : 'text-slate-400'
                                }
                              >
                                {ms.status.replace('_', ' ')}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                          {(['pending', 'in_progress', 'completed'] as MilestoneStatus[]).map((st) => (
                            <button
                              key={st}
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleStatusChange(ms.id, st)}
                              className={`px-2.5 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                                ms.status === st
                                  ? st === 'completed'
                                    ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40'
                                    : st === 'in_progress'
                                      ? 'bg-amber-600/20 text-amber-200 border border-amber-500/40'
                                      : 'bg-slate-800 text-white border border-slate-700'
                                  : 'text-slate-400 hover:text-white bg-[#070B19] border border-slate-800'
                              }`}
                            >
                              {st.replace('_', ' ')}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
