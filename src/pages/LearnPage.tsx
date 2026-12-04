import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Circle, ExternalLink, Loader2, Plus, Sparkles } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AppShell } from '../components/AppShell';
import { StatusAlert } from '../components/StatusAlert';
import { useWorkspace } from '../context/WorkspaceContext';
import { api } from '../lib/api';

export function LearnPage() {
  const { workspace, setWorkspace } = useWorkspace();
  const skills = workspace?.skills || [];
  const courses = workspace?.courses || [];
  const weeklyPlan = workspace?.weeklyPlan;

  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState('Programming');
  const [addingSkill, setAddingSkill] = useState(false);
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newSkillName.trim().length < 2) {
      setError('Enter a skill name (at least 2 characters).');
      return;
    }
    setError(null);
    setAddingSkill(true);
    try {
      const res = await api.addSkill(newSkillName.trim(), newSkillCategory);
      setWorkspace(res.workspace);
      setNewSkillName('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add skill.');
    } finally {
      setAddingSkill(false);
    }
  };

  const handleSkillChange = async (id: string, progressPct: number) => {
    try {
      const res = await api.updateSkill(id, { progressPct });
      setWorkspace(res.workspace);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update skill progress.');
    }
  };

  const handleToggleCourse = async (id: string, completed: boolean) => {
    try {
      const res = await api.toggleCourse(id, completed);
      setWorkspace(res.workspace);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update course.');
    }
  };

  const handleGeneratePlan = async () => {
    setError(null);
    setGeneratingPlan(true);
    try {
      const res = await api.generateWeeklyPlan();
      setWorkspace(res.workspace);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate weekly learning plan.');
    } finally {
      setGeneratingPlan(false);
    }
  };

  const handleToggleTask = async (planId: string, taskId: string, completed: boolean) => {
    try {
      const res = await api.toggleWeeklyTask(planId, taskId, completed);
      setWorkspace(res.workspace);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update task.');
    }
  };

  const chartData = skills.map((s) => ({
    name: s.name.length > 16 ? `${s.name.slice(0, 15)}…` : s.name,
    progress: s.progressPct,
  }));

  return (
    <AppShell
      headerAction={
        <button
          type="button"
          onClick={handleGeneratePlan}
          disabled={generatingPlan}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-800 whitespace-nowrap shrink-0 disabled:opacity-60"
        >
          {generatingPlan ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 text-violet-400" />}
          <span>{generatingPlan ? 'Generating Plan...' : 'New AI Weekly Plan'}</span>
        </button>
      }
    >
      {error && <StatusAlert type="error" message={error} onDismiss={() => setError(null)} />}

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Skill Progress Tracker + Chart */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-display font-bold text-white">Skill Mastery Tracker</h2>
              <p className="text-xs text-slate-400">
                Adjust mastery sliders as you complete exercises and projects.
              </p>
            </div>
          </div>

          {chartData.length > 0 && (
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#070B19',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="progress" fill="#7C3AED" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="space-y-4">
            {skills.length === 0 ? (
              <p className="text-sm text-slate-400 py-4">
                No skills tracked yet. Add one below or generate a career roadmap.
              </p>
            ) : (
              skills.map((skill) => (
                <div key={skill.id} className="space-y-1.5 pt-3 border-t border-slate-800/70 first:border-t-0 first:pt-0">
                  <div className="flex items-center justify-between text-sm">
                    <div>
                      <span className="font-medium text-white">{skill.name}</span>
                      <span className="text-xs text-slate-400 ml-2">
                        {skill.category} · {skill.currentLevel}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-violet-300 tabular-nums">{skill.progressPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={skill.progressPct}
                    onChange={(e) => handleSkillChange(skill.id, Number(e.target.value))}
                    aria-label={`${skill.name} mastery percentage`}
                    className="w-full accent-violet-500 cursor-pointer"
                  />
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleAddSkill} className="pt-4 border-t border-slate-800/80 flex flex-wrap gap-2">
            <input
              type="text"
              value={newSkillName}
              onChange={(e) => setNewSkillName(e.target.value)}
              placeholder="Add another skill (e.g. SQL, React, Statistics)"
              className="flex-1 min-w-[180px] rounded-lg bg-[#070B19] border border-slate-700 px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
            />
            <select
              value={newSkillCategory}
              onChange={(e) => setNewSkillCategory(e.target.value)}
              className="rounded-lg bg-[#070B19] border border-slate-700 px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
            >
              <option value="Programming">Programming</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Web Engineering">Web Engineering</option>
              <option value="Artificial Intelligence">Artificial Intelligence</option>
              <option value="Developer Tools">Developer Tools</option>
            </select>
            <button
              type="submit"
              disabled={addingSkill}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Skill</span>
            </button>
          </form>
        </section>

        {/* Weekly Learning Plan & Coding Challenge */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 space-y-5">
          <div>
            <p className="text-xs font-mono text-violet-400">Weekly Learning & Challenge</p>
            <h2 className="text-lg font-display font-bold text-white mt-0.5">
              {weeklyPlan?.focusTheme || 'Generate your personalized weekly plan'}
            </h2>
          </div>

          {weeklyPlan ? (
            <>
              <div className="p-4 rounded-xl bg-[#070B19] border border-slate-800 space-y-1.5">
                <p className="text-xs font-medium text-violet-300">Practical Coding Challenge</p>
                <p className="text-xs text-slate-300 leading-relaxed">{weeklyPlan.codingChallenge}</p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-400">Identified Skill Gaps</p>
                <ul className="space-y-1 text-xs text-slate-300">
                  {weeklyPlan.skillGaps.map((gap) => (
                    <li key={gap}>· {gap}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-800/80">
                <p className="text-xs font-medium text-slate-400">This Week’s Action Checklist</p>
                {weeklyPlan.tasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => handleToggleTask(weeklyPlan.id, task.id, !task.completed)}
                    className="w-full text-left flex items-start gap-2.5 p-2.5 rounded-lg hover:bg-slate-800/40 transition-colors"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p className={`text-xs font-medium ${task.completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                        {task.title}
                      </p>
                      <p className="text-[11px] text-slate-500 tabular-nums">
                        {task.day} · {task.category} · {task.durationMinutes} min
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="py-8 text-center space-y-3">
              <p className="text-sm text-slate-400">
                Ask Gemini AI to craft a 7-day learning plan and coding challenge around your current skills.
              </p>
              <button
                type="button"
                onClick={handleGeneratePlan}
                disabled={generatingPlan}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white"
              >
                {generatingPlan ? 'Generating...' : 'Generate Weekly Plan'}
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Verified Free Courses */}
      <section className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-display font-bold text-white">Verified Free Courses & Learning Resources</h2>
            <p className="text-xs text-slate-400">
              Official open courseware and free documentation matched to your target career.
            </p>
          </div>
          <BookOpen className="h-5 w-5 text-violet-400" />
        </div>

        {courses.length === 0 ? (
          <p className="text-sm text-slate-400 py-4">
            Select a career goal in Recommendations to populate verified free courses.
          </p>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {courses.map((course) => (
              <div
                key={course.id}
                className="p-5 rounded-xl border border-slate-800 bg-[#070B19] flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-sm font-semibold text-white">{course.title}</h3>
                    <button
                      type="button"
                      onClick={() => handleToggleCourse(course.id, !course.completed)}
                      className="text-xs font-medium shrink-0 text-slate-300 hover:text-white inline-flex items-center gap-1"
                    >
                      {course.completed ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          <span className="text-emerald-400">Completed</span>
                        </>
                      ) : (
                        <>
                          <Circle className="h-4 w-4 text-slate-500" />
                          <span>Mark Done</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-slate-400">
                    {course.provider} · {course.difficulty} · {course.duration} · {course.skillTag}
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed">{course.description}</p>
                </div>

                <a
                  href={course.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-400 hover:text-violet-300 w-fit"
                >
                  <span>Open Verified Resource</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );
}
