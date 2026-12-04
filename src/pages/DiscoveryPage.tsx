import React, { useState } from 'react';
import { Compass, Loader2, Sparkles } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { StatusAlert } from '../components/StatusAlert';
import { useWorkspace } from '../context/WorkspaceContext';
import { api } from '../lib/api';

const ACTIVITY_OPTIONS = [
  'Solving math & logic puzzles',
  'Building small scripts or web pages',
  'Understanding how AI tools work',
  'Designing posters, interfaces, or layouts',
  'Analyzing spreadsheets, trends, or markets',
  'Helping friends debug or learn concepts',
  'Conducting science experiments or prototypes',
  'Writing stories, articles, or presentations',
];

const SUBJECT_OPTIONS = [
  'Mathematics',
  'Computer Applications',
  'Physics',
  'Chemistry',
  'Biology',
  'Economics',
  'Business Studies',
  'English',
];

const WORK_STYLE_OPTIONS = [
  'Mix of independent deep focus and small collaborative team builds',
  'Mostly independent deep research and problem solving',
  'Fast-paced team collaboration with frequent discussion',
  'Structured mentoring and step-by-step guided projects',
];

const PROBLEM_OPTIONS = [
  'Breaking complex systems into logical step-by-step solutions',
  'Creating visual, intuitive experiences people enjoy using',
  'Investigating data patterns to explain why something happens',
  'Organizing people, plans, and resources to ship an outcome',
];

const IMPACT_OPTIONS = [
  'Build software and intelligent tools that help everyday users',
  'Advance scientific research, healthcare, or sustainability',
  'Launch products, startups, or financial solutions',
  'Protect digital systems, privacy, and critical infrastructure',
];

export function DiscoveryPage() {
  const { workspace, setWorkspace, navigate } = useWorkspace();
  const prev = workspace?.latestAssessment?.answers;
  const profile = workspace?.profile;

  const [enjoyedActivities, setEnjoyedActivities] = useState<string[]>(
    prev?.enjoyedActivities || ['Solving math & logic puzzles', 'Building small scripts or web pages']
  );
  const [favoriteSubjects, setFavoriteSubjects] = useState<string[]>(
    prev?.favoriteSubjects || profile?.favoriteSubjects || ['Mathematics', 'Computer Applications']
  );
  const [workStyle, setWorkStyle] = useState(prev?.workStyle || WORK_STYLE_OPTIONS[0]);
  const [problemPreference, setProblemPreference] = useState(
    prev?.problemPreference || PROBLEM_OPTIONS[0]
  );
  const [impactGoal, setImpactGoal] = useState(prev?.impactGoal || IMPACT_OPTIONS[0]);
  const [weeklyHours, setWeeklyHours] = useState(prev?.weeklyHours || '6–8 hours outside school');
  const [additionalNotes, setAdditionalNotes] = useState(prev?.additionalNotes || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = (arr: string[], setArr: (v: string[]) => void, val: string) => {
    setArr(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (enjoyedActivities.length === 0 || favoriteSubjects.length === 0) {
      setError('Please select at least one enjoyed activity and one favorite subject.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.runDiscovery({
        enjoyedActivities,
        favoriteSubjects,
        workStyle,
        problemPreference,
        impactGoal,
        weeklyHours,
        additionalNotes,
      });
      setWorkspace(res.workspace);
      navigate('recommendations');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze assessment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <div className="max-w-4xl space-y-6">
        <div className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 space-y-2">
          <div className="flex items-center gap-2 text-violet-400 text-xs font-medium">
            <Compass className="h-4 w-4" />
            <span>Exploratory Interest Assessment · {profile?.educationLevel}</span>
          </div>
          <h2 className="text-xl font-display font-bold text-white">
            Discover career paths aligned with how you think and learn
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Your responses are analyzed alongside your profile to surface 5 well-matched career paths and 3 alternatives. These suggestions are exploratory starting points—not fixed aptitude tests or guarantees.
          </p>
        </div>

        {error && <StatusAlert type="error" message={error} onDismiss={() => setError(null)} />}

        <form onSubmit={handleSubmit} className="space-y-6">
          <section className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 space-y-4">
            <h3 className="text-base font-display font-semibold text-white">
              01. Which activities do you naturally lose track of time doing?
            </h3>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {ACTIVITY_OPTIONS.map((item) => {
                const active = enjoyedActivities.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggle(enjoyedActivities, setEnjoyedActivities, item)}
                    className={`text-left px-4 py-3 rounded-xl border text-sm transition-colors ${
                      active
                        ? 'bg-violet-600/20 border-violet-500 text-white'
                        : 'bg-[#070B19] border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 space-y-4">
            <h3 className="text-base font-display font-semibold text-white">
              02. Which school or college subjects feel most engaging?
            </h3>
            <div className="flex flex-wrap gap-2">
              {SUBJECT_OPTIONS.map((subj) => {
                const active = favoriteSubjects.includes(subj);
                return (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => toggle(favoriteSubjects, setFavoriteSubjects, subj)}
                    className={`px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors ${
                      active
                        ? 'bg-indigo-600 border-indigo-500 text-white'
                        : 'bg-[#070B19] border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {subj}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 space-y-5">
            <div className="space-y-2">
              <label htmlFor="disc-work" className="text-sm font-display font-semibold text-white block">
                03. Preferred working environment
              </label>
              <select
                id="disc-work"
                value={workStyle}
                onChange={(e) => setWorkStyle(e.target.value)}
                className="w-full rounded-lg bg-[#070B19] border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
              >
                {WORK_STYLE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="disc-prob" className="text-sm font-display font-semibold text-white block">
                04. How do you prefer solving challenges?
              </label>
              <select
                id="disc-prob"
                value={problemPreference}
                onChange={(e) => setProblemPreference(e.target.value)}
                className="w-full rounded-lg bg-[#070B19] border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
              >
                {PROBLEM_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="disc-impact" className="text-sm font-display font-semibold text-white block">
                05. What kind of real-world impact excites you most?
              </label>
              <select
                id="disc-impact"
                value={impactGoal}
                onChange={(e) => setImpactGoal(e.target.value)}
                className="w-full rounded-lg bg-[#070B19] border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
              >
                {IMPACT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="disc-hours" className="text-xs font-medium text-slate-300 block">
                  Weekly extra learning hours
                </label>
                <input
                  id="disc-hours"
                  type="text"
                  value={weeklyHours}
                  onChange={(e) => setWeeklyHours(e.target.value)}
                  className="w-full rounded-lg bg-[#070B19] border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="disc-notes" className="text-xs font-medium text-slate-300 block">
                  Specific questions or constraints (optional)
                </label>
                <input
                  id="disc-notes"
                  type="text"
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="e.g. Comparing PCM vs Commerce with Math"
                  className="w-full rounded-lg bg-[#070B19] border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                />
              </div>
            </div>
          </section>

          <div className="flex items-center justify-between gap-4">
            {workspace?.recommendations && (
              <button
                type="button"
                onClick={() => navigate('recommendations')}
                className="px-4 py-2.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-900 border border-slate-800 hover:text-white"
              >
                View Previous Recommendations
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              className="ml-auto inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white transition-colors disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Analyzing with Gemini AI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Analyze & Recommend Careers</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
