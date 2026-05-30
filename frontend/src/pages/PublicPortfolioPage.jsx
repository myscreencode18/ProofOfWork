import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Globe, Building, Github, ExternalLink, Briefcase } from 'lucide-react';
import { portfolioAPI } from '../services/api';
import { ProofScoreRing, ProofScoreBreakdown } from '../components/ui/ProofScore';
import RepositoryCard from '../components/portfolio/RepositoryCard';

export default function PublicPortfolioPage() {
  const { username } = useParams();

  const { data: portfolioData, isLoading: loadingUser } = useQuery({
    queryKey: ['portfolio', username],
    queryFn: () => portfolioAPI.getUser(username).then(r => r.data.user)
  });

  const { data: reposData } = useQuery({
    queryKey: ['portfolio-repos', username],
    queryFn: () => portfolioAPI.getRepos(username).then(r => r.data.repos),
    enabled: !!portfolioData
  });

  if (loadingUser) {
    return (
      <div className="min-h-screen bg-surface-950 flex items-center justify-center">
        <div className="space-y-3 w-full max-w-4xl px-4">
          <div className="h-32 skeleton rounded-xl" />
          <div className="h-64 skeleton rounded-xl" />
        </div>
      </div>
    );
  }

  if (!portfolioData) {
    return (
      <div className="min-h-screen bg-surface-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-surface-300 text-lg font-semibold">Portfolio not found</p>
          <Link to="/" className="text-brand-400 text-sm mt-2 block">← Back to home</Link>
        </div>
      </div>
    );
  }

  const user = portfolioData;
  const featuredRepos = reposData?.filter(r => r.featured) || [];
  const otherRepos = reposData?.filter(r => !r.featured) || [];

  return (
    <div className="min-h-screen bg-surface-950">
      {/* Nav */}
      <nav className="border-b border-surface-800 bg-surface-900/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="text-sm font-bold text-surface-50 flex items-center gap-1.5">
            <div className="w-5 h-5 rounded bg-brand-500 flex items-center justify-center">
              <span className="text-white text-[9px] font-bold">P</span>
            </div>
            ProofWork
          </Link>
          <Link to={`/u/${username}/recruiter`} className="btn-secondary text-xs">
            <Briefcase size={12} />
            Recruiter View
          </Link>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* Profile header */}
        <div className="flex flex-col sm:flex-row gap-6 items-start">
          <img
            src={user.avatar}
            alt={user.name}
            className="w-24 h-24 rounded-2xl ring-2 ring-surface-700 flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-surface-50">{user.name || user.username}</h1>
                <p className="text-surface-400 text-sm">@{user.username}</p>
              </div>
              <ProofScoreRing score={user.proofScore?.overall || 0} size={80} />
            </div>
            {user.bio && <p className="text-surface-300 text-sm mt-2">{user.bio}</p>}
            <div className="flex flex-wrap gap-3 mt-3">
              {user.location && (
                <span className="flex items-center gap-1.5 text-xs text-surface-500">
                  <MapPin size={11} /> {user.location}
                </span>
              )}
              {user.company && (
                <span className="flex items-center gap-1.5 text-xs text-surface-500">
                  <Building size={11} /> {user.company}
                </span>
              )}
              {user.website && (
                <a href={user.website} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-brand-400 hover:text-brand-300">
                  <Globe size={11} /> {user.website.replace(/^https?:\/\//, '')}
                </a>
              )}
              {user.githubUrl && (
                <a href={user.githubUrl} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-surface-400 hover:text-surface-200">
                  <Github size={11} /> GitHub
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {[
            { label: 'Commits', value: user.stats?.totalCommits || 0 },
            { label: 'Repos', value: user.stats?.totalRepos || 0 },
            { label: 'Stars', value: user.stats?.totalStars || 0 },
            { label: 'Proof Score', value: user.proofScore?.overall || 0, accent: true }
          ].map(stat => (
            <div key={stat.label} className="card p-3 text-center">
              <p className={`text-xl font-bold ${stat.accent ? 'text-brand-400' : 'text-surface-100'}`}>
                {stat.value.toLocaleString()}
              </p>
              <p className="text-xs text-surface-500">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Featured projects */}
        {featuredRepos.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-surface-300 mb-3">⭐ Featured Projects</h2>
            <div className="space-y-3">
              {featuredRepos.map(repo => <RepositoryCard key={repo._id} repo={repo} />)}
            </div>
          </div>
        )}

        {/* All projects */}
        {otherRepos.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-surface-300 mb-3">All Projects</h2>
            <div className="space-y-3">
              {otherRepos.map(repo => <RepositoryCard key={repo._id} repo={repo} />)}
            </div>
          </div>
        )}

        {/* Proof Score breakdown */}
        {user.proofScore?.overall > 0 && (
          <div className="card p-5">
            <h2 className="text-sm font-semibold text-surface-200 mb-4">Proof Score Breakdown</h2>
            <ProofScoreBreakdown proofScore={user.proofScore} />
          </div>
        )}
      </div>
    </div>
  );
}
