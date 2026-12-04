import React, { useState } from 'react';
import { Loader2, RotateCcw, Save, ShieldCheck } from 'lucide-react';
import type { EducationLevel, LearningStyle } from '../../shared/types';
import { AppShell } from '../components/AppShell';
import { StatusAlert } from '../components/StatusAlert';
import { useWorkspace } from '../context/WorkspaceContext';
import { api } from '../lib/api';

const EDUCATION_LEVELS: EducationLevel[] = [
  'Class 10',
  'Class 11-12 / Intermediate',
  'Undergraduate / College',
  'Graduate / Early Career',
];

const LEARNING_STYLES: LearningStyle[] = [
  'Hands-on Projects',
  'Visual & Video Courses',
  'Structured Reading & Docs',
  'Interactive Challenges',
];

export function ProfilePage() {
  const { workspace, setWorkspace, logout } = useWorkspace();
  const profile = workspace?.profile;
  const user = workspace?.user;

  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [educationLevel, setEducationLevel] = useState<EducationLevel>(
    profile?.educationLevel || 'Class 10'
  );
  const [stream, setStream] = useState(profile?.stream || '');
  const [interestsText, setInterestsText] = useState((profile?.interests || []).join(', '));
  const [subjectsText, setSubjectsText] = useState((profile?.favoriteSubjects || []).join(', '));
  const [skillsText, setSkillsText] = useState((profile?.currentSkills || []).join(', '));
  const [preferredLearningStyle, setPreferredLearningStyle] = useState<LearningStyle>(
    profile?.preferredLearningStyle || 'Hands-on Projects'
  );
  const [careerGoals, setCareerGoals] = useState(profile?.careerGoals || '');
  const [targetTimeline, setTargetTimeline] = useState(profile?.targetTimeline || '');
  const [bio, setBio] = useState(profile?.bio || '');

  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const parseCsv = (str: string) =>
    str
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    try {
      const res = await api.updateProfile({
        fullName: fullName.trim(),
        educationLevel,
        stream: stream.trim(),
        interests: parseCsv(interestsText),
        favoriteSubjects: parseCsv(subjectsText),
        currentSkills: parseCsv(skillsText),
        preferredLearningStyle,
        careerGoals: careerGoals.trim(),
        targetTimeline: targetTimeline.trim(),
        bio: bio.trim(),
        onboardingCompleted: true,
      });
      setWorkspace(res.workspace);
      setSuccess('Profile saved persistently.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDemo = async () => {
    setError(null);
    setSuccess(null);
    setResetting(true);
    try {
      const res = await api.resetDemo();
      setWorkspace(res.workspace);
      const p = res.workspace.profile;
      setFullName(p.fullName);
      setEducationLevel(p.educationLevel);
      setStream(p.stream);
      setInterestsText(p.interests.join(', '));
      setSubjectsText(p.favoriteSubjects.join(', '));
      setSkillsText(p.currentSkills.join(', '));
      setPreferredLearningStyle(p.preferredLearningStyle);
      setCareerGoals(p.careerGoals);
      setTargetTimeline(p.targetTimeline);
      setBio(p.bio);
      setSuccess('Class 10 Demo workspace restored to initial demonstration state.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset demo account.');
    } finally {
      setResetting(false);
    }
  };

  return (
    <AppShell>
      {error && <StatusAlert type="error" message={error} onDismiss={() => setError(null)} />}
      {success && <StatusAlert type="success" message={success} onDismiss={() => setSuccess(null)} />}

      <div className="grid lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSave}
          className="lg:col-span-8 rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 space-y-5"
        >
          <h2 className="text-lg font-display font-bold text-white">Student Profile & Preferences</h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="prof-name" className="text-xs font-medium text-slate-300">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg bg-[#070B19] border border-slate-700 px-3.5 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prof-edu" className="text-xs font-medium text-slate-300">
                Education Level
              </label>
              <select
                id="prof-edu"
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value as EducationLevel)}
                className="w-full rounded-lg bg-[#070B19] border border-slate-700 px-3.5 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
              >
                {EDUCATION_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="prof-stream" className="text-xs font-medium text-slate-300">
                Stream / Major
              </label>
              <input
                id="prof-stream"
                type="text"
                value={stream}
                onChange={(e) => setStream(e.target.value)}
                className="w-full rounded-lg bg-[#070B19] border border-slate-700 px-3.5 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prof-style" className="text-xs font-medium text-slate-300">
                Preferred Learning Style
              </label>
              <select
                id="prof-style"
                value={preferredLearningStyle}
                onChange={(e) => setPreferredLearningStyle(e.target.value as LearningStyle)}
                className="w-full rounded-lg bg-[#070B19] border border-slate-700 px-3.5 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
              >
                {LEARNING_STYLES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-interests" className="text-xs font-medium text-slate-300">
              Interests (comma-separated)
            </label>
            <input
              id="prof-interests"
              type="text"
              value={interestsText}
              onChange={(e) => setInterestsText(e.target.value)}
              className="w-full rounded-lg bg-[#070B19] border border-slate-700 px-3.5 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-subjects" className="text-xs font-medium text-slate-300">
              Favorite Subjects (comma-separated)
            </label>
            <input
              id="prof-subjects"
              type="text"
              value={subjectsText}
              onChange={(e) => setSubjectsText(e.target.value)}
              className="w-full rounded-lg bg-[#070B19] border border-slate-700 px-3.5 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-skills" className="text-xs font-medium text-slate-300">
              Current Skills (comma-separated)
            </label>
            <input
              id="prof-skills"
              type="text"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              className="w-full rounded-lg bg-[#070B19] border border-slate-700 px-3.5 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-goals" className="text-xs font-medium text-slate-300">
              Career Goals
            </label>
            <textarea
              id="prof-goals"
              rows={3}
              value={careerGoals}
              onChange={(e) => setCareerGoals(e.target.value)}
              className="w-full rounded-lg bg-[#070B19] border border-slate-700 px-3.5 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-timeline" className="text-xs font-medium text-slate-300">
              Target Timeline
            </label>
            <input
              id="prof-timeline"
              type="text"
              value={targetTimeline}
              onChange={(e) => setTargetTimeline(e.target.value)}
              className="w-full rounded-lg bg-[#070B19] border border-slate-700 px-3.5 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-bio" className="text-xs font-medium text-slate-300">
              Short Bio
            </label>
            <textarea
              id="prof-bio"
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-lg bg-[#070B19] border border-slate-700 px-3.5 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white transition-colors disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </form>

        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 space-y-3">
            <div className="flex items-center gap-2 text-white font-display font-semibold text-base">
              <ShieldCheck className="h-4 w-4 text-violet-400" />
              <h3>Account & Security</h3>
            </div>
            <div className="text-xs text-slate-400 space-y-1.5">
              <p>Signed in as: <span className="text-slate-200">{user?.email}</span></p>
              <p>Selected Career Goal: <span className="text-slate-200">{profile?.selectedCareerTitle || 'None set'}</span></p>
              <p>
                Gemini AI Backend:{' '}
                <span className={workspace?.aiConfigured ? 'text-emerald-400' : 'text-amber-300'}>
                  {workspace?.aiConfigured ? 'Configured on Server' : 'Requires GEMINI_API_KEY in Secrets'}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="w-full mt-2 py-2 px-4 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white"
            >
              Sign Out
            </button>
          </div>

          {user?.isDemo && (
            <div className="rounded-2xl border border-slate-800/80 bg-[#0B1120] p-6 space-y-3">
              <h3 className="text-sm font-display font-semibold text-white">Demo Workspace Controls</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Restore Arjun Sharma’s Class 10 demonstration data back to its initial state.
              </p>
              <button
                type="button"
                onClick={handleResetDemo}
                disabled={resetting}
                className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{resetting ? 'Resetting...' : 'Reset Demo Data'}</span>
              </button>
            </div>
          )}
        </aside>
      </div>
    </AppShell>
  );
}
