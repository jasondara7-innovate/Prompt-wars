import React, { useEffect, useRef, useState } from 'react';
import { Bot, Loader2, Send, Sparkles, Trash2 } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { StatusAlert } from '../components/StatusAlert';
import { useWorkspace } from '../context/WorkspaceContext';
import { api } from '../lib/api';

const QUICK_PROMPTS = [
  'What is my single next best action this week?',
  'Which skills am I missing for my target career?',
  'Recommend a beginner project I can finish in 2 weeks.',
  'How should I plan my stream and college path from here?',
];

export function AgentPage() {
  const { workspace, setWorkspace } = useWorkspace();
  const profile = workspace?.profile;
  const milestones = workspace?.milestones || [];
  const skills = workspace?.skills || [];
  const weeklyPlan = workspace?.weeklyPlan;
  const chatHistory = workspace?.chatHistory || [];

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory.length]);

  const completedCount = milestones.filter((m) => m.status === 'completed').length;

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || sending) return;
    setError(null);
    setSending(true);
    setInput('');
    try {
      const res = await api.sendAgentMessage(clean);
      setWorkspace(res.workspace);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI Career Agent.');
      setInput(clean);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleGenerateWeeklyPlan = async () => {
    setError(null);
    setGeneratingPlan(true);
    try {
      const res = await api.generateWeeklyPlan();
      setWorkspace(res.workspace);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate weekly plan.');
    } finally {
      setGeneratingPlan(false);
    }
  };

  const handleClearChat = async () => {
    setError(null);
    try {
      const res = await api.clearAgentHistory();
      setWorkspace(res.workspace);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to clear chat history.');
    }
  };

  return (
    <AppShell
      headerAction={
        <button
          type="button"
          onClick={handleGenerateWeeklyPlan}
          disabled={generatingPlan}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white whitespace-nowrap shrink-0 disabled:opacity-60"
        >
          {generatingPlan ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
          <span>{generatingPlan ? 'Updating Plan...' : 'Refresh Weekly Plan'}</span>
        </button>
      }
    >
      {error && <StatusAlert type="error" message={error} onDismiss={() => setError(null)} />}

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Context Sidebar */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-5 space-y-3">
            <div className="flex items-center gap-2 text-violet-400 text-xs font-medium">
              <Bot className="h-4 w-4" />
              <span>Loaded Student Context</span>
            </div>
            <div className="space-y-2 text-xs text-slate-300">
              <p>
                <span className="text-slate-400">Student:</span> {profile?.fullName} ({profile?.educationLevel})
              </p>
              <p>
                <span className="text-slate-400">Active Goal:</span>{' '}
                {profile?.selectedCareerTitle || profile?.careerGoals || 'Exploring'}
              </p>
              <p className="tabular-nums">
                <span className="text-slate-400">Roadmap:</span> {completedCount}/{milestones.length} milestones
              </p>
              <p className="tabular-nums">
                <span className="text-slate-400">Tracked Skills:</span> {skills.length} skills
              </p>
            </div>
          </div>

          {weeklyPlan && (
            <div className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-5 space-y-3">
              <p className="text-xs font-mono text-violet-400">Next Best Action</p>
              <p className="text-sm text-white leading-relaxed">{weeklyPlan.nextBestAction}</p>
              <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
                <p className="text-xs font-medium text-slate-400">Top Missing Skill Gaps</p>
                <ul className="space-y-1 text-xs text-slate-300">
                  {weeklyPlan.skillGaps.map((g) => (
                    <li key={g}>· {g}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </aside>

        {/* Chat Area */}
        <section className="lg:col-span-8 rounded-2xl border border-slate-800/80 bg-[#0F162B] flex flex-col h-[620px]">
          <div className="px-5 py-3.5 border-b border-slate-800/80 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-display font-semibold text-white">CareerCompass Personal Agent</h2>
              <p className="text-xs text-slate-400">
                Uses your saved profile, milestones, skills, projects, and bookmarks
              </p>
            </div>
            {chatHistory.length > 0 && (
              <button
                type="button"
                onClick={handleClearChat}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white bg-[#070B19] border border-slate-800"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {chatHistory.length === 0 && (
              <div className="py-10 text-center space-y-4">
                <Bot className="h-10 w-10 text-violet-400 mx-auto" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-white">Ask your Career Agent anything</p>
                  <p className="text-xs text-slate-400 max-w-md mx-auto">
                    Get tailored weekly plans, stream advice, project feedback, or skill-gap guidance based on your saved workspace.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2 pt-2">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="px-3 py-1.5 rounded-lg text-xs text-slate-200 bg-[#070B19] border border-slate-800 hover:border-violet-500/60"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {chatHistory.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-violet-600 text-white'
                      : 'bg-[#070B19] border border-slate-800 text-slate-200'
                  }`}
                >
                  {msg.content}
                </div>
                {msg.role === 'assistant' && msg.suggestedActions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2 max-w-[85%]">
                    {msg.suggestedActions.map((act) => (
                      <button
                        key={act}
                        type="button"
                        onClick={() => sendMessage(act)}
                        disabled={sending}
                        className="px-2.5 py-1 rounded-lg text-xs text-violet-300 bg-violet-950/40 border border-violet-500/30 hover:bg-violet-900/50 transition-colors text-left"
                      >
                        {act}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin text-violet-400" />
                <span>Analyzing your workspace context...</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <form onSubmit={handleSubmit} className="p-4 border-t border-slate-800/80 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about streams, missing skills, projects, or this week's plan..."
              className="flex-1 rounded-xl bg-[#070B19] border border-slate-700 px-4 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white transition-colors disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </section>
      </div>
    </AppShell>
  );
}
