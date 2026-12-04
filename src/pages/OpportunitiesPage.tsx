import { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, Briefcase, ExternalLink, Search } from 'lucide-react';
import type { OpportunityType } from '../../shared/types';
import { AppShell } from '../components/AppShell';
import { StatusAlert } from '../components/StatusAlert';
import { useWorkspace } from '../context/WorkspaceContext';
import { api } from '../lib/api';

const TYPE_OPTIONS: Array<{ value: 'all' | OpportunityType; label: string }> = [
  { value: 'all', label: 'All Types' },
  { value: 'hackathon', label: 'Hackathons' },
  { value: 'internship', label: 'Internships' },
  { value: 'scholarship', label: 'Scholarships' },
  { value: 'competition', label: 'Competitions' },
  { value: 'workshop', label: 'Workshops' },
  { value: 'event', label: 'Events' },
];

export function OpportunitiesPage() {
  const { workspace, setWorkspace } = useWorkspace();
  const opportunities = workspace?.opportunities || [];
  const bookmarks = workspace?.bookmarks || [];
  const userEdu = workspace?.profile.educationLevel || 'Class 10';

  const [typeFilter, setTypeFilter] = useState<'all' | OpportunityType>('all');
  const [eduFilter, setEduFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [showSample, setShowSample] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const bookmarkMap = useMemo(() => {
    const map = new Map<string, (typeof bookmarks)[number]>();
    bookmarks.forEach((b) => map.set(b.opportunityId, b));
    return map;
  }, [bookmarks]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return opportunities.filter((opp) => {
      if (!showSample && opp.isSample) return false;
      if (typeFilter !== 'all' && opp.type !== typeFilter) return false;
      if (eduFilter !== 'all' && !opp.educationEligibility.includes(eduFilter)) return false;
      if (bookmarkedOnly && !bookmarkMap.has(opp.id)) return false;
      if (q) {
        const hay = `${opp.title} ${opp.organizer} ${opp.description} ${opp.requiredSkills.join(' ')} ${opp.location}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [opportunities, typeFilter, eduFilter, searchTerm, bookmarkedOnly, showSample, bookmarkMap]);

  const handleToggleBookmark = async (oppId: string) => {
    setError(null);
    try {
      const res = bookmarkMap.has(oppId)
        ? await api.removeBookmark(oppId)
        : await api.bookmarkOpportunity(oppId, 'saved');
      setWorkspace(res.workspace);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update bookmark.');
    }
  };

  const handleMarkApplied = async (oppId: string) => {
    setError(null);
    try {
      const current = bookmarkMap.get(oppId);
      const nextStatus = current?.status === 'applied' ? 'saved' : 'applied';
      const res = await api.bookmarkOpportunity(oppId, nextStatus);
      setWorkspace(res.workspace);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update application status.');
    }
  };

  return (
    <AppShell>
      {error && <StatusAlert type="error" message={error} onDismiss={() => setError(null)} />}

      <div className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-slate-500 absolute left-3.5 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search skills, location, or opportunity..."
              className="w-full rounded-lg bg-[#070B19] border border-slate-700 pl-10 pr-4 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={eduFilter}
              onChange={(e) => setEduFilter(e.target.value)}
              aria-label="Filter by education eligibility"
              className="rounded-lg bg-[#070B19] border border-slate-700 px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
            >
              <option value="all">All Education Levels</option>
              <option value={userEdu}>Eligible for Me ({userEdu})</option>
              <option value="Class 10">Class 10</option>
              <option value="Class 11-12 / Intermediate">Class 11-12 / Intermediate</option>
              <option value="Undergraduate / College">Undergraduate / College</option>
            </select>

            <button
              type="button"
              onClick={() => setBookmarkedOnly((b) => !b)}
              className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                bookmarkedOnly
                  ? 'bg-violet-600 border-violet-500 text-white'
                  : 'bg-[#070B19] border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              Bookmarked ({bookmarks.length})
            </button>

            <button
              type="button"
              onClick={() => setShowSample((s) => !s)}
              className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                showSample
                  ? 'bg-slate-800 border-slate-700 text-slate-200'
                  : 'bg-[#070B19] border-slate-800 text-slate-400'
              }`}
            >
              {showSample ? 'Showing Live + Sample' : 'Verified Official Only'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#070B19] border border-slate-800">
          {TYPE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setTypeFilter(opt.value)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                typeFilter === opt.value ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-10 text-center space-y-2">
          <Briefcase className="h-10 w-10 text-violet-400 mx-auto" />
          <h2 className="text-lg font-display font-bold text-white">No matching opportunities</h2>
          <p className="text-sm text-slate-400">Try broadening your type or education filters.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {filtered.map((opp) => {
            const bm = bookmarkMap.get(opp.id);
            const isEligible = opp.educationEligibility.includes(userEdu);
            return (
              <article
                key={opp.id}
                className="rounded-2xl border border-slate-800/80 bg-[#0F162B] p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs text-slate-400 capitalize">
                      {opp.type} · {opp.location} ·{' '}
                      <span className={opp.isSample ? 'text-amber-300' : 'text-emerald-400'}>
                        {opp.isSample ? 'Sample Demo Data' : 'Verified Official Portal'}
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={() => handleToggleBookmark(opp.id)}
                      aria-label={bm ? 'Remove bookmark' : 'Bookmark opportunity'}
                      className="text-slate-400 hover:text-violet-400 transition-colors shrink-0"
                    >
                      {bm ? (
                        <BookmarkCheck className="h-5 w-5 text-violet-400" />
                      ) : (
                        <Bookmark className="h-5 w-5" />
                      )}
                    </button>
                  </div>

                  <h3 className="text-lg font-display font-bold text-white">{opp.title}</h3>
                  <p className="text-xs text-slate-400">
                    {opp.organizer} · Deadline: {opp.deadline}
                    {isEligible ? ' · Matches your stage' : ''}
                  </p>
                  <p className="text-sm text-slate-300 leading-relaxed">{opp.description}</p>
                  <p className="text-xs text-slate-400">
                    Eligibility: {opp.educationEligibility.join(' · ')}
                  </p>
                  <p className="text-xs text-slate-400">
                    Skills: {opp.requiredSkills.join(' · ')}
                  </p>
                  <p className="text-[11px] text-slate-500">{opp.verificationNote}</p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => handleMarkApplied(opp.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      bm?.status === 'applied'
                        ? 'bg-emerald-600/20 border-emerald-500/40 text-emerald-300'
                        : 'bg-[#070B19] border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {bm?.status === 'applied' ? 'Applied' : 'Track as Applied'}
                  </button>

                  <a
                    href={opp.applicationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-400 hover:text-violet-300"
                  >
                    <span>Visit Official Page</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
