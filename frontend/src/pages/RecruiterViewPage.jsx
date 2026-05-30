import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Star, Zap, Award, TrendingUp, GitBranch, ArrowLeft, ExternalLink, User } from 'lucide-react';
import { recruiterAPI } from '../services/api';
import { ProofScoreRing } from '../components/ui/ProofScore';
import RepositoryCard from '../components/portfolio/RepositoryCard';

const LEVEL_COLORS = {
  junior: 'badge-blue',
  mid: 'badge-green',
  senior: 'badge-purple',
  staff: 'badge-orange'
};

export default function RecruiterViewPage() {
  const { username } = useParams();

  const { data, isLoading, error } = useQuery({
    queryKey: ['recruiter-insights', username],
    queryFn: () => recruiterAPI.getInsights(username).then(r => r.data)
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface-950 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-surface-400 text-sm">Generating AI recruiter insights...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-surface-950 flex items-center justify-center">
        <div className="text-center space-y-3">
          <p className="text-surface-300">Failed to load recruiter view</p>
          <Link to={`/u/${username}`} className="btn-secondary">Back to portfolio</Link>
        </div>
      </div>
    );
  }

  const { user, topRepos, insights } = data;

  return (
    <div className="min-h-screen bg-surface-950">
      {/* Nav */}
      <nav className="border-b border-surface-800 bg-surface-900/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to={`/u/${username}`} className="btn-ghost text-xs gap-1.5">
            <ArrowLeft size={13} /> Back to Portfolio
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-xs text-surface-500 bg-surface-800 px-2 py-1 rounded-md border border-surface-700">
              🔍 Recruiter View
            </span>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">

        {/* Hero card */}
        <div className="card p-6 border-brand-500/20 bg-gradient-to-br from-brand-500/5 to-transparent">
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            <img src={user.avatar} alt={user.name} className="w-20 h-20 rounded-2xl ring-2 ring-surface-700 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <h1 className="text-xl font-bold text-surface-50">{user.name || user.username}</h1>
                  <p className="text-surface-400 text-sm">@{user.username}</p>
                  {insights?.headline && (
                    <p className="text-surface-200 text-sm mt-2 font-medium italic">"{insights.headline}"</p>
                  )}
                </div>
                <ProofScoreRing score={user.proofScore?.overall || 0} size={90} />
              </div>

              <div className="flex flex-wrap gap-2 mt-3">
                {insights?.idealRole && (
                  <span className="badge-green">{insights.idealRole}</span>
                )}
                {insights?.techLevel && (
                  <span className={LEVEL_COLORS[insights.techLevel] || 'badge-gray'}>
                    {insights.techLevel.charAt(0).toUpperCase() + insights.techLevel.slice(1)}-level
                  </span>
                )}
                {user.stats?.languages?.slice(0, 3).map(l => (
                  <span key={l.name} className="badge-gray">{l.name}</span>
                ))}
              </div>

              <div className="flex gap-3 mt-3">
                <a href={user.githubUrl} target="_blank" rel="noopener noreferrer"
                  className="btn-ghost text-xs px-2 py-1">
                  <ExternalLink size={11} /> GitHub
                </a>
                <Link to={`/u/${username}`} className="btn-ghost text-xs px-2 py-1">
                  <User size={11} /> Full Portfolio
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Commits', value: user.stats?.totalCommits?.toLocaleString() || '0', icon: GitBranch },
            { label: 'Repositories', value: user.stats?.totalRepos || 0, icon: GitBranch },
            { label: 'Stars Earned', value: user.stats?.totalStars || 0, icon: Star },
            { label: 'Proof Score', value: user.proofScore?.overall || 0, icon: Zap, accent: true }
          ].map(({ label, value, icon: Icon, accent }) => (
            <div key={label} className="card p-4 text-center">
              <Icon size={14} className={`mx-auto mb-1 ${accent ? 'text-brand-400' : 'text-surface-500'}`} />
              <p className={`text-xl font-bold ${accent ? 'text-brand-400' : 'text-surface-100'}`}>{value}</p>
              <p className="text-xs text-surface-500">{label}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Strengths */}
          {insights?.strengths?.length > 0 && (
            <div className="card p-5">
              <div className="flex items-center gap-2 mb-4">
                <Award size={15} className="text-brand-400" />
                <h2 className="text-sm font-semibold text-surface-200">Key Strengths</h2>
              </div>
              <ul className="space-y-2">
                {insights.strengths.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-surface-300">
                    <span className="text-brand-500 mt-0.5 flex-shrink-0">✓</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Hiring Signals */}
          {insights?.hiringSignals?.length > 0 && (
            <div className="card p-5">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp size={15} className="text-blue-400" />
                <h2 className="text-sm font-semibold text-surface-200">Hiring Signals</h2>
              </div>
              <ul className="space-y-2">
                {insights.hiringSignals.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-surface-300">
                    <span className="text-blue-400 mt-0.5 flex-shrink-0">→</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Standout fact */}
        {insights?.standoutFact && (
          <div className="card p-5 border-yellow-500/20 bg-yellow-500/5">
            <div className="flex items-start gap-3">
              <span className="text-2xl">⭐</span>
              <div>
                <p className="text-sm font-semibold text-yellow-300 mb-1">Standout Fact</p>
                <p className="text-surface-200 text-sm">{insights.standoutFact}</p>
              </div>
            </div>
          </div>
        )}

        {/* Top 3 Projects */}
        {topRepos?.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-surface-300 mb-3">Top Projects</h2>
            <div className="space-y-3">
              {topRepos.map(repo => <RepositoryCard key={repo._id} repo={repo} />)}
            </div>
          </div>
        )}

        {/* Proof Score detail */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-surface-200 mb-4">Proof Score Breakdown</h2>
          <div className="space-y-3">
            {[
              { key: 'consistency', label: 'Consistency', desc: 'Commit regularity and streaks' },
              { key: 'complexity', label: 'Complexity', desc: 'Technical depth and variety' },
              { key: 'collaboration', label: 'Collaboration', desc: 'PRs, community engagement' },
              { key: 'originality', label: 'Originality', desc: 'Original vs forked work' }
            ].map(({ key, label, desc }) => {
              const value = user.proofScore?.[key] || 0;
              const color = value >= 80 ? '#22c55e' : value >= 60 ? '#3b82f6' : value >= 40 ? '#f97316' : '#ef4444';
              return (
                <div key={key}>
                  <div className="flex justify-between items-center mb-1">
                    <div>
                      <span className="text-sm font-medium text-surface-200">{label}</span>
                      <p className="text-xs text-surface-500">{desc}</p>
                    </div>
                    <span className="text-sm font-bold" style={{ color }}>{value}/100</span>
                  </div>
                  <div className="h-2 bg-surface-800 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${value}%`, backgroundColor: color, transition: 'width 1s ease-out' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer note */}
        <p className="text-center text-xs text-surface-600 pb-4">
          Proof Score generated by ProofWork AI based on verified GitHub activity. Not based on self-reported claims.
        </p>
      </div>
    </div>
  );
}
