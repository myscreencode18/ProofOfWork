import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { GitCommit, Star, GitBranch, Zap, ArrowRight, RefreshCw, ExternalLink } from 'lucide-react';
import useAuthStore from '../store/authStore';
import { githubAPI, portfolioAPI } from '../services/api';
import { ProofScoreRing, ProofScoreBreakdown } from '../components/ui/ProofScore';
import RepositoryCard from '../components/portfolio/RepositoryCard';

const StatCard = ({ icon: Icon, label, value, color = 'text-surface-200' }) => (
  <div className="card p-4 flex items-center gap-3">
    <div className="p-2 rounded-lg bg-surface-800">
      <Icon size={18} className="text-surface-400" />
    </div>
    <div>
      <p className="text-xs text-surface-500">{label}</p>
      <p className={`text-xl font-bold ${color}`}>{value ?? '—'}</p>
    </div>
  </div>
);

export default function DashboardPage() {
  const { user } = useAuthStore();

  const { data: repos } = useQuery({
    queryKey: ['repos-featured'],
    queryFn: () => githubAPI.getRepos({ sort: '-impactScore', limit: 3 }).then(r => r.data.repos)
  });

  const { data: syncStatus } = useQuery({
    queryKey: ['syncStatus'],
    queryFn: () => githubAPI.syncStatus().then(r => r.data),
    refetchInterval: (data) => data?.syncStatus === 'syncing' ? 3000 : false
  });

  const isSyncing = syncStatus?.syncStatus === 'syncing';
  const neverSynced = syncStatus?.syncStatus === 'never' || !user?.lastSyncedAt;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-50">
            Welcome back, {user?.name?.split(' ')[0] || user?.username} 👋
          </h1>
          <p className="text-surface-400 mt-1 text-sm">
            Your proof of work portfolio is {neverSynced ? 'ready to be built' : 'live and updated'}
          </p>
        </div>
        <a
          href={`/u/${user?.username}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary"
        >
          <ExternalLink size={14} />
          Public Portfolio
        </a>
      </div>

      {/* Sync banner */}
      {neverSynced && !isSyncing && (
        <div className="card p-4 border-brand-500/30 bg-brand-500/5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-brand-400">Sync your GitHub to get started</p>
              <p className="text-xs text-surface-400 mt-0.5">We'll analyze your repositories and generate your Proof Score</p>
            </div>
            <a href="/api/auth/github" className="btn-primary flex-shrink-0">
              <Zap size={14} />
              Sync Now
            </a>
          </div>
        </div>
      )}

      {isSyncing && (
        <div className="card p-4 border-blue-500/30 bg-blue-500/5">
          <div className="flex items-center gap-3">
            <RefreshCw size={16} className="text-blue-400 animate-spin" />
            <div>
              <p className="text-sm font-semibold text-blue-400">Syncing your GitHub data...</p>
              <p className="text-xs text-surface-400 mt-0.5">This may take a minute. We're analyzing your repositories.</p>
            </div>
          </div>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={GitCommit} label="Total Commits" value={user?.stats?.totalCommits?.toLocaleString()} />
        <StatCard icon={GitBranch} label="Repositories" value={user?.stats?.totalRepos} />
        <StatCard icon={Star} label="Total Stars" value={user?.stats?.totalStars} />
        <StatCard icon={Zap} label="Proof Score" value={user?.proofScore?.overall || 0} color="text-brand-400" />
      </div>

      {/* Main 2-column grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Proof Score card */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-surface-200 mb-4">Proof Score</h2>
          <div className="flex items-center gap-6 mb-5">
            <ProofScoreRing score={user?.proofScore?.overall || 0} size={100} />
            <div className="text-xs text-surface-400 space-y-1">
              <p>Based on your GitHub activity, code complexity, and collaboration.</p>
              {user?.proofScore?.lastCalculated && (
                <p className="text-surface-600">
                  Last updated: {new Date(user.proofScore.lastCalculated).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>
          <ProofScoreBreakdown proofScore={user?.proofScore} />
        </div>

        {/* Top Repos */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-surface-200">Top Repositories</h2>
            <Link to="/repositories" className="text-xs text-surface-500 hover:text-brand-400 flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {repos?.length > 0 ? (
            repos.map(repo => <RepositoryCard key={repo._id} repo={repo} />)
          ) : (
            <div className="card p-8 text-center">
              <GitBranch size={32} className="text-surface-700 mx-auto mb-3" />
              <p className="text-sm text-surface-400">No repositories yet. Sync your GitHub to get started.</p>
            </div>
          )}
        </div>
      </div>

      {/* Languages */}
      {user?.stats?.languages?.length > 0 && (
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-surface-200 mb-4">Language Breakdown</h2>
          <div className="space-y-2">
            {user.stats.languages.slice(0, 6).map(lang => (
              <div key={lang.name} className="flex items-center gap-3">
                <span className="text-sm text-surface-300 w-24 truncate">{lang.name}</span>
                <div className="flex-1 h-1.5 bg-surface-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-500 rounded-full"
                    style={{ width: `${lang.percentage}%` }}
                  />
                </div>
                <span className="text-xs text-surface-500 w-8 text-right">{lang.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
