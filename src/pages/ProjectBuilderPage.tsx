import { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FolderGit2,
  GitBranch,
  Loader2,
  Play,
  Sparkles,
} from 'lucide-react';
import type { ProjectDifficulty, ProjectStatus } from '../../shared/types';
import { AppShell } from '../components/AppShell';
import { StatusAlert } from '../components/StatusAlert';
import { useWorkspace } from '../context/WorkspaceContext';
import { api } from '../lib/api';

export function ProjectBuilderPage() {
  const { workspace, setWorkspace } = useWorkspace();
  const projects = workspace?.projects || [];

  const [difficultyFilter, setDifficultyFilter] = useState<'all' | ProjectDifficulty>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [expandedId, setExpandedId] = useState<string | null>(projects[0]?.id || null);
  const [repoDrafts, setRepoDrafts] = useState<Record<string, string>>({});
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      return true;
    });
  }, [projects, difficultyFilter, statusFilter]);

  const handleGenerate = async () => {
    setError(null);
    setSuccessMsg(null);
    setGenerating(true);
    try {
      const res = await api.generateProjects();
      setWorkspace(res.workspace);
      setSuccessMsg('Generated fresh AI project ideas tailored to your career goal and skills.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate projects.');
    } finally {
      setGenerating(false);
    }
  };

  const handleStatusChange = async (id: string, status: ProjectStatus) => {
    setError(null);
    try {
      const res = await api.updateProject(id, { status });
      setWorkspace(res.workspace);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update project status.');
    }
  };

  const handleSaveRepo = async (id: string) => {
    setError(null);
    setSuccessMsg(null);
    const repoUrl = (repoDrafts[id] ?? '').trim();
    try {
      const res = await api.updateProject(id, { repoUrl });
      setWorkspace(res.workspace);
      setSuccessMsg('Repository link saved to your portfolio.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid repository URL.');
    }
  };

  return (
    <AppShell
      headerAction={
        <button
          type="button"
          onClick={handleGenerate}
          disabled={generating}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-800 whitespace-nowrap shrink-0 disabled:opacity-60"
        >
          {generating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 text-violet-400" />}
          <span>{generating ? 'Generating...' : 'Generate AI Projects'}</span>
        </button>
      }
    >
      {error && <StatusAlert type="error" message={error} onDismiss={() => setError(null)} />}
      {successMsg && <StatusAlert type="success" message={successMsg} onDismiss={() => setSuccessMsg(null)} />}

      {/* Filter Bar */}
      <div className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#070B19] border border-slate-800">
          {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDifficultyFilter(d)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                difficultyFilter === d ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {d === 'all' ? 'All Levels' : d}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#070B19] border border-slate-800">
          {(['all', 'saved', 'in_progress', 'completed', 'recommended'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                statusFilter === st ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {st === 'all' ? 'All Statuses' : st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Project List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-10 text-center space-y-4">
          <FolderGit2 className="h-10 w-10 text-violet-400 mx-auto" />
          <h2 className="text-lg font-display font-bold text-white">
            {projects.length === 0 ? 'No projects generated yet' : 'No projects match this filter'}
          </h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            {projects.length === 0
              ? 'Generate Beginner, Intermediate, and Advanced portfolio projects tailored to your selected career goal.'
              : 'Clear your filter or ask Gemini AI to generate new beginner, intermediate, and advanced project ideas.'}
          </p>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white disabled:opacity-60"
          >
            {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            <span>{generating ? 'Generating Projects...' : 'Generate AI Projects'}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((prj) => {
            const isExpanded = expandedId === prj.id;
            const draftUrl = repoDrafts[prj.id] ?? prj.repoUrl;
            return (
              <article
                key={prj.id}
                className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="text-xs text-slate-400 capitalize">
                      {prj.difficulty} · {prj.estimatedDuration} · {prj.technologies.join(', ')} ·{' '}
                      <span className="text-violet-300">{prj.status.replace('_', ' ')}</span>
                    </p>
                    <h3 className="text-lg font-display font-bold text-white">{prj.title}</h3>
                    <p className="text-sm text-slate-300 leading-relaxed">{prj.description}</p>
                    <p className="text-xs text-slate-400">
                      <span className="text-slate-300 font-medium">Expected Outcome:</span> {prj.expectedOutcome}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleStatusChange(prj.id, 'saved')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        prj.status === 'saved'
                          ? 'bg-violet-600/20 border-violet-500 text-violet-200'
                          : 'bg-[#070B19] border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      <span>Save</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStatusChange(prj.id, 'in_progress')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        prj.status === 'in_progress'
                          ? 'bg-amber-600/20 border-amber-500 text-amber-200'
                          : 'bg-[#070B19] border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>Start</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStatusChange(prj.id, 'completed')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        prj.status === 'completed'
                          ? 'bg-emerald-600/20 border-emerald-500 text-emerald-200'
                          : 'bg-[#070B19] border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Complete</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : prj.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-900 border border-slate-800 hover:text-white"
                    >
                      <span>{isExpanded ? 'Hide Plan' : 'Implementation Plan'}</span>
                      {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="pt-4 border-t border-slate-800/80 grid md:grid-cols-2 gap-6">
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-semibold text-white uppercase tracking-wider">
                        Step-by-Step Implementation Plan
                      </h4>
                      <ol className="space-y-2 text-xs text-slate-300">
                        {prj.implementationPlan.map((step, i) => (
                          <li key={step} className="flex gap-2.5 leading-relaxed">
                            <span className="font-mono text-violet-400 tabular-nums">{i + 1}.</span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-xs font-semibold text-white uppercase tracking-wider">
                        GitHub Portfolio Checklist
                      </h4>
                      <ul className="space-y-1.5 text-xs text-slate-300">
                        {prj.githubChecklist.map((item) => (
                          <li key={item}>· {item}</li>
                        ))}
                      </ul>

                      <div className="pt-2 space-y-1.5">
                        <label htmlFor={`repo-${prj.id}`} className="text-xs font-medium text-slate-400 block">
                          GitHub Repository Link
                        </label>
                        <div className="flex gap-2">
                          <input
                            id={`repo-${prj.id}`}
                            type="url"
                            value={draftUrl}
                            onChange={(e) => setRepoDrafts((prev) => ({ ...prev, [prj.id]: e.target.value }))}
                            placeholder="https://github.com/username/project-repo"
                            className="flex-1 rounded-lg bg-[#070B19] border border-slate-700 px-3 py-1.5 text-xs text-white focus:border-violet-500 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveRepo(prj.id)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white"
                          >
                            Save URL
                          </button>
                        </div>
                        {prj.repoUrl && (
                          <a
                            href={prj.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300 pt-1"
                          >
                            <span>Open Repository</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* GitHub Portfolio Guidance */}
      <section className="rounded-2xl border border-slate-800/80 bg-[#0B1120] p-6 space-y-3">
        <div className="flex items-center gap-2 text-white font-display font-semibold text-base">
          <GitBranch className="h-4 w-4 text-violet-400" />
          <h3>GitHub Portfolio Standards for Students</h3>
        </div>
        <div className="grid md:grid-cols-3 gap-5 text-xs text-slate-400 leading-relaxed">
          <p>
            <strong className="text-slate-200 block mb-1">1. Lead with a Real README</strong>
            Explain the problem, how to run it locally, and include 1–2 screenshots or terminal captures so reviewers understand it in 15 seconds.
          </p>
          <p>
            <strong className="text-slate-200 block mb-1">2. Commit Progress Incrementally</strong>
            Avoid uploading a finished zip at the end. Commit small logical milestones with descriptive messages showing how you build and debug.
          </p>
          <p>
            <strong className="text-slate-200 block mb-1">3. Keep Secrets Out of Git</strong>
            Always keep API keys in `.env` (listed in `.gitignore`) and share `.env.example` so collaborators know what variables are required.
          </p>
        </div>
      </section>
    </AppShell>
  );
}
