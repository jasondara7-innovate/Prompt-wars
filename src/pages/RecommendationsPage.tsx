import { useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, Info, Loader2, Target } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { StatusAlert } from '../components/StatusAlert';
import { useWorkspace } from '../context/WorkspaceContext';
import { api } from '../lib/api';

export function RecommendationsPage() {
  const { workspace, setWorkspace, navigate } = useWorkspace();
  const recs = workspace?.recommendations;
  const activeGoal = workspace?.profile.selectedCareerTitle;

  const [selectingTitle, setSelectingTitle] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSelectCareer = async (careerTitle: string) => {
    setError(null);
    setSelectingTitle(careerTitle);
    try {
      const res = await api.selectCareer(careerTitle);
      setWorkspace(res.workspace);
      navigate('roadmap');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate roadmap for selected career.');
    } finally {
      setSelectingTitle(null);
    }
  };

  return (
    <AppShell
      headerAction={
        <button
          type="button"
          onClick={() => navigate('discovery')}
          className="px-3.5 py-2 rounded-lg text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-800 whitespace-nowrap shrink-0"
        >
          Retake Discovery
        </button>
      }
    >
      {error && <StatusAlert type="error" message={error} onDismiss={() => setError(null)} />}

      {!recs ? (
        <div className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-10 text-center space-y-4">
          <Compass className="h-10 w-10 text-violet-400 mx-auto" />
          <h2 className="text-xl font-display font-bold text-white">No career recommendations yet</h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Complete the 2-minute Career Discovery assessment so Gemini AI can analyze your subjects, interests, and working style.
          </p>
          <button
            type="button"
            onClick={() => navigate('discovery')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white"
          >
            <span>Start Career Discovery</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Summary + Disclaimer */}
          <div className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-display font-bold text-white">Top 5 Recommended Career Paths</h2>
              {activeGoal && (
                <span className="text-xs font-medium text-violet-300">
                  Selected Goal: {activeGoal}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{recs.summary}</p>
            <div className="flex items-start gap-2.5 pt-3 border-t border-slate-800/80 text-xs text-slate-400">
              <Info className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
              <p>{recs.disclaimer}</p>
            </div>
          </div>

          {/* Top 5 Careers */}
          <div className="space-y-5">
            {recs.careers.map((career, index) => {
              const isSelected = activeGoal === career.title;
              const isGenerating = selectingTitle === career.title;
              return (
                <article
                  key={career.id}
                  className={`rounded-2xl border p-6 space-y-5 transition-colors ${
                    isSelected
                      ? 'border-violet-500/60 bg-[#131A35]'
                      : 'border-slate-800/80 bg-[#0F162B]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-xs font-mono text-violet-400 tabular-nums">
                        {String(index + 1).padStart(2, '0')}. Recommended Path
                      </p>
                      <h3 className="text-xl font-display font-bold text-white">{career.title}</h3>
                      <p className="text-sm text-slate-300 leading-relaxed">{career.matchReason}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectCareer(career.title)}
                      disabled={Boolean(selectingTitle)}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors disabled:opacity-60 ${
                        isSelected
                          ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-600/30'
                          : 'bg-violet-600 hover:bg-violet-500 text-white'
                      }`}
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Building Roadmap...</span>
                        </>
                      ) : isSelected ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Active Goal · Regenerate Roadmap</span>
                        </>
                      ) : (
                        <>
                          <Target className="h-3.5 w-3.5" />
                          <span>Set Goal & Generate Roadmap</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 pt-4 border-t border-slate-800/80 text-sm">
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-slate-400">Day-to-Day Work</p>
                      <p className="text-slate-200 leading-relaxed">{career.dayInLife}</p>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-slate-400">Qualifications & Stream Advice</p>
                      <p className="text-violet-200 text-xs leading-relaxed mb-1">{career.streamAdvice}</p>
                      <ul className="space-y-1 text-xs text-slate-300">
                        {career.requiredQualifications.map((q) => (
                          <li key={q}>· {q}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2">
                      <div>
                        <p className="text-xs font-medium text-slate-400">Core Skills</p>
                        <p className="text-xs text-slate-200 mt-1">{career.coreSkills.join(' · ')}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-400">Possible Growth Roles</p>
                        <p className="text-xs text-slate-300 mt-1">{career.possiblePaths.join(' · ')}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-400">Early Entry Points</p>
                        <p className="text-xs text-slate-300 mt-1">{career.entryOpportunities.join(' · ')}</p>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Alternative Suggestions */}
          {recs.alternatives.length > 0 && (
            <section className="rounded-2xl border border-slate-800/80 bg-[#0B1120] p-6 space-y-4">
              <h3 className="text-base font-display font-semibold text-white">
                Alternative Adjacent Paths Worth Exploring
              </h3>
              <div className="grid md:grid-cols-3 gap-4">
                {recs.alternatives.map((alt) => (
                  <div
                    key={alt.title}
                    className="p-4 rounded-xl border border-slate-800 bg-[#0F162B] flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-white">{alt.title}</p>
                      <p className="text-xs text-slate-400 leading-relaxed">{alt.reason}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectCareer(alt.title)}
                      disabled={Boolean(selectingTitle)}
                      className="text-left text-xs font-medium text-violet-400 hover:text-violet-300"
                    >
                      Explore Roadmap →
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </AppShell>
  );
}
