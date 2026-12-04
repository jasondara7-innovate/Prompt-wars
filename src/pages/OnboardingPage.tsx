import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Compass, Plus } from 'lucide-react';
import type { EducationLevel, LearningStyle } from '../../shared/types';
import { useWorkspace } from '../context/WorkspaceContext';
import { api } from '../lib/api';
import { StatusAlert } from '../components/StatusAlert';

const EDUCATION_OPTIONS: { value: EducationLevel; detail: string }[] = [
  { value: 'Class 10', detail: 'Completed or completing Class 10; deciding on Class 11–12 stream.' },
  { value: 'Class 11-12 / Intermediate', detail: 'Choosing college degrees, entrance tracks, and early skills.' },
  { value: 'Undergraduate / College', detail: 'Building projects, hackathons, internships, and placement readiness.' },
  { value: 'Graduate / Early Career', detail: 'Transitioning into your first full-time industry or research role.' },
];

const INTEREST_PRESETS = [
  'Mathematics',
  'Computers & Coding',
  'Problem Solving',
  'Artificial Intelligence',
  'Design & UX',
  'Business & Finance',
  'Biology & Healthcare',
  'Physics & Robotics',
  'Writing & Media',
  'Cybersecurity',
];

const SUBJECT_PRESETS = [
  'Mathematics',
  'Computer Applications',
  'Physics',
  'Chemistry',
  'Biology',
  'Economics',
  'Accountancy',
  'English Literature',
  'History & Civics',
];

const LEARNING_STYLES: LearningStyle[] = [
  'Hands-on Projects',
  'Visual & Video Courses',
  'Structured Reading & Docs',
  'Interactive Challenges',
];

export function OnboardingPage() {
  const { workspace, setWorkspace, navigate } = useWorkspace();
  const profile = workspace?.profile;

  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [educationLevel, setEducationLevel] = useState<EducationLevel>(
    profile?.educationLevel || 'Class 10'
  );
  const [stream, setStream] = useState(profile?.stream || '');
  const [interests, setInterests] = useState<string[]>(profile?.interests || []);
  const [favoriteSubjects, setFavoriteSubjects] = useState<string[]>(profile?.favoriteSubjects || []);
  const [currentSkills, setCurrentSkills] = useState<string[]>(profile?.currentSkills || []);
  const [skillInput, setSkillInput] = useState('');
  const [preferredLearningStyle, setPreferredLearningStyle] = useState<LearningStyle>(
    profile?.preferredLearningStyle || 'Hands-on Projects'
  );
  const [careerGoals, setCareerGoals] = useState(profile?.careerGoals || '');
  const [targetTimeline, setTargetTimeline] = useState(profile?.targetTimeline || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const addCustomSkill = () => {
    const clean = skillInput.trim();
    if (!clean) return;
    if (!currentSkills.includes(clean)) {
      setCurrentSkills([...currentSkills, clean]);
    }
    setSkillInput('');
  };

  const handleNext = () => {
    setError(null);
    if (step === 1 && fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (step === 2 && (interests.length === 0 || favoriteSubjects.length === 0)) {
      setError('Please choose at least one interest and one favorite subject.');
      return;
    }
    setStep((s) => Math.min(4, s + 1));
  };

  const handleFinish = async () => {
    setError(null);
    if (!careerGoals.trim()) {
      setError('Please describe your current career goal or what you want to explore.');
      return;
    }
    setSaving(true);
    try {
      const res = await api.updateProfile({
        fullName: fullName.trim(),
        educationLevel,
        stream: stream.trim() || 'Exploring Options',
        interests,
        favoriteSubjects,
        currentSkills,
        preferredLearningStyle,
        careerGoals: careerGoals.trim(),
        targetTimeline: targetTimeline.trim() || 'Next 12–24 months',
        onboardingCompleted: true,
      });
      setWorkspace(res.workspace);
      navigate('discovery');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save onboarding profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B19] text-slate-100 flex flex-col">
      <header className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between">
        <span className="font-display font-bold text-white flex items-center gap-2">
          <Compass className="h-4 w-4 text-violet-400" />
          CareerCompass AI · Onboarding
        </span>
        <span className="text-xs font-mono text-slate-400 tabular-nums">Step {step} of 4</span>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-10 space-y-6">
        {/* Progress bar */}
        <div className="grid grid-cols-4 gap-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className={`h-1.5 rounded-full transition-colors ${
                n <= step ? 'bg-violet-500' : 'bg-slate-800'
              }`}
            />
          ))}
        </div>

        {error && <StatusAlert type="error" message={error} onDismiss={() => setError(null)} />}

        <div className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 sm:p-8 space-y-6">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-display font-bold text-white">Your current education stage</h1>
                <p className="text-sm text-slate-400 mt-1">
                  We calibrate stream choices, courses, and eligibility filters around where you are right now.
                </p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="onb-name" className="text-xs font-medium text-slate-300">
                  Full Name
                </label>
                <input
                  id="onb-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-lg bg-[#070B19] border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <span className="text-xs font-medium text-slate-300 block">Education Level</span>
                <div className="grid sm:grid-cols-2 gap-3">
                  {EDUCATION_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setEducationLevel(opt.value)}
                      className={`text-left p-4 rounded-xl border transition-colors ${
                        educationLevel === opt.value
                          ? 'bg-violet-600/15 border-violet-500 text-white'
                          : 'bg-[#070B19] border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <p className="text-sm font-semibold">{opt.value}</p>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{opt.detail}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="onb-stream" className="text-xs font-medium text-slate-300">
                  Current or Intended Stream / Major
                </label>
                <input
                  id="onb-stream"
                  type="text"
                  value={stream}
                  onChange={(e) => setStream(e.target.value)}
                  placeholder="e.g. Deciding between Science (PCM) + CS or Commerce with Math"
                  className="w-full rounded-lg bg-[#070B19] border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-display font-bold text-white">Interests & favorite subjects</h1>
                <p className="text-sm text-slate-400 mt-1">
                  Select topics you genuinely enjoy learning or tinkering with.
                </p>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-medium text-slate-300 block">Core Interests</span>
                <div className="flex flex-wrap gap-2">
                  {INTEREST_PRESETS.map((item) => {
                    const active = interests.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleItem(interests, setInterests, item)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                          active
                            ? 'bg-violet-600 border-violet-500 text-white'
                            : 'bg-[#070B19] border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-medium text-slate-300 block">Favorite Subjects</span>
                <div className="flex flex-wrap gap-2">
                  {SUBJECT_PRESETS.map((subj) => {
                    const active = favoriteSubjects.includes(subj);
                    return (
                      <button
                        key={subj}
                        type="button"
                        onClick={() => toggleItem(favoriteSubjects, setFavoriteSubjects, subj)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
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
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-display font-bold text-white">Current skills & learning style</h1>
                <p className="text-sm text-slate-400 mt-1">
                  Add any tools or topics you already know (even beginner basics) and how you learn fastest.
                </p>
              </div>

              <div className="space-y-2">
                <label htmlFor="skill-add" className="text-xs font-medium text-slate-300 block">
                  Current Skills
                </label>
                <div className="flex gap-2">
                  <input
                    id="skill-add"
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomSkill();
                      }
                    }}
                    placeholder="e.g. Basic Python, Algebra, Canva, Excel"
                    className="flex-1 rounded-lg bg-[#070B19] border border-slate-700 px-3.5 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addCustomSkill}
                    className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white inline-flex items-center gap-1.5"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </button>
                </div>
                {currentSkills.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {currentSkills.map((sk) => (
                      <button
                        key={sk}
                        type="button"
                        onClick={() => setCurrentSkills(currentSkills.filter((s) => s !== sk))}
                        className="px-3 py-1 rounded-lg bg-slate-800/90 border border-slate-700 text-xs text-slate-200 hover:border-rose-500/60"
                      >
                        {sk} ×
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <span className="text-xs font-medium text-slate-300 block">Preferred Learning Style</span>
                <div className="grid sm:grid-cols-2 gap-3">
                  {LEARNING_STYLES.map((style) => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setPreferredLearningStyle(style)}
                      className={`p-3.5 rounded-xl border text-left text-sm font-medium transition-colors ${
                        preferredLearningStyle === style
                          ? 'bg-violet-600/15 border-violet-500 text-white'
                          : 'bg-[#070B19] border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-display font-bold text-white">Your goals & timeline</h1>
                <p className="text-sm text-slate-400 mt-1">
                  Tell CareerCompass AI what you want to explore next—you can refine this anytime.
                </p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="onb-goals" className="text-xs font-medium text-slate-300">
                  Career Goals or Questions
                </label>
                <textarea
                  id="onb-goals"
                  rows={4}
                  value={careerGoals}
                  onChange={(e) => setCareerGoals(e.target.value)}
                  placeholder="e.g. I just finished Class 10 and want to explore software engineering and AI while deciding my Class 11 stream."
                  className="w-full rounded-lg bg-[#070B19] border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="onb-timeline" className="text-xs font-medium text-slate-300">
                  Target Horizon
                </label>
                <input
                  id="onb-timeline"
                  type="text"
                  value={targetTimeline}
                  onChange={(e) => setTargetTimeline(e.target.value)}
                  placeholder="e.g. Class 11–12 stream -> B.Tech CS -> First Internship"
                  className="w-full rounded-lg bg-[#070B19] border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-slate-800/80">
            <button
              type="button"
              onClick={() => (step === 1 ? navigate('dashboard') : setStep((s) => s - 1))}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-slate-900 border border-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{step === 1 ? 'Skip for Now' : 'Previous'}</span>
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white transition-colors"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white transition-colors disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{saving ? 'Saving Profile...' : 'Save & Start Career Discovery'}</span>
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
