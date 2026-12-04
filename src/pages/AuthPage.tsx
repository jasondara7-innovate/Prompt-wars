import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Compass, Lock, Mail, User } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { api } from '../lib/api';
import { StatusAlert } from '../components/StatusAlert';

export function AuthPage() {
  const { navigate, setWorkspace } = useWorkspace();
  const [mode, setMode] = useState<'login' | 'signup'>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'signup' && name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const res =
        mode === 'signup'
          ? await api.signup({ name: name.trim(), email: email.trim(), password })
          : await api.login({ email: email.trim(), password });
      setWorkspace(res.workspace);
      navigate(res.workspace.profile.onboardingCompleted ? 'dashboard' : 'onboarding');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await api.loginDemo();
      setWorkspace(res.workspace);
      navigate('dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign into demo account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B19] text-slate-100 flex flex-col">
      <header className="px-6 py-5 flex items-center justify-between border-b border-slate-800/80">
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </button>
        <span className="font-display font-bold text-white flex items-center gap-2">
          <Compass className="h-4 w-4 text-violet-400" />
          CareerCompass AI
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-4xl grid md:grid-cols-12 gap-8 items-stretch">
          {/* Left Auth Form */}
          <div className="md:col-span-7 rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 sm:p-8 space-y-6">
            <div className="space-y-1">
              <h1 className="text-2xl font-display font-bold text-white">
                {mode === 'signup' ? 'Create your student account' : 'Sign in to CareerCompass'}
              </h1>
              <p className="text-sm text-slate-400">
                Save your career roadmap, skill progress, projects, and AI conversations persistently.
              </p>
            </div>

            <div className="grid grid-cols-2 p-1 rounded-lg bg-[#070B19] border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                }}
                className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                  mode === 'signup' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Create Account
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                  mode === 'login' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign In
              </button>
            </div>

            {error && <StatusAlert type="error" message={error} onDismiss={() => setError(null)} />}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div className="space-y-1.5">
                  <label htmlFor="auth-name" className="block text-xs font-medium text-slate-300">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="h-4 w-4 text-slate-500 absolute left-3.5 top-3" />
                    <input
                      id="auth-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Priya Nair"
                      className="w-full rounded-lg bg-[#070B19] border border-slate-700 focus:border-violet-500 focus:outline-none pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="auth-email" className="block text-xs font-medium text-slate-300">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-500 absolute left-3.5 top-3" />
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full rounded-lg bg-[#070B19] border border-slate-700 focus:border-violet-500 focus:outline-none pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="auth-password" className="block text-xs font-medium text-slate-300">
                  Password
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-500 absolute left-3.5 top-3" />
                  <input
                    id="auth-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-lg bg-[#070B19] border border-slate-700 focus:border-violet-500 focus:outline-none pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white transition-colors disabled:opacity-60"
              >
                <span>{loading ? 'Please wait...' : mode === 'signup' ? 'Create Account & Start Onboarding' : 'Sign In'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>

          {/* Right Demo Student Panel */}
          <div className="md:col-span-5 rounded-2xl border border-slate-800/80 bg-[#0B1120] p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-mono text-violet-400">Instant Demo Workspace</p>
              <h2 className="text-xl font-display font-bold text-white">
                Explore the Class 10 Student Journey
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Jump directly into Arjun Sharma’s account to inspect a complete Class 10 student profile aiming toward Software Engineering and AI.
              </p>
              <div className="space-y-2 pt-2 text-xs text-slate-400 border-t border-slate-800">
                <p>Education: Completed Class 10</p>
                <p>Interests: Mathematics, Computers, Problem Solving</p>
                <p>Active Goal: Software Engineer & AI Builder</p>
                <p className="font-mono text-slate-300 pt-1">
                  arjun.class10@careercompass.demo
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition-colors disabled:opacity-60"
            >
              <Compass className="h-4 w-4 text-violet-400" />
              <span>{loading ? 'Loading...' : 'Sign In as Class 10 Demo Student'}</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
