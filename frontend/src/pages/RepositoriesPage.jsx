import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Filter, GitBranch } from 'lucide-react';
import { githubAPI } from '../services/api';
import RepositoryCard from '../components/portfolio/RepositoryCard';

export default function RepositoriesPage() {
  const [search, setSearch] = useState('');
  const [showForks, setShowForks] = useState(false);
  const [sort, setSort] = useState('-impactScore');
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['repos', { search, showForks, sort }],
    queryFn: () => githubAPI.getRepos({ search, showForks: String(showForks), sort, limit: 50 }).then(r => r.data)
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...updates }) => githubAPI.updateRepo(id, updates),
    onSuccess: () => qc.invalidateQueries(['repos'])
  });

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-surface-50">Repositories</h1>
        <p className="text-surface-400 text-sm mt-1">Manage your synced GitHub repositories and generate AI narratives</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-500" />
          <input
            type="text"
            placeholder="Search repositories..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input pl-9"
          />
        </div>
        <select
          value={sort}
          onChange={e => setSort(e.target.value)}
          className="input w-full sm:w-44"
        >
          <option value="-impactScore">Impact Score</option>
          <option value="-userCommitCount">Most Commits</option>
          <option value="-stargazersCount">Most Stars</option>
          <option value="-pushedAt">Recently Updated</option>
        </select>
        <label className="flex items-center gap-2 cursor-pointer px-3 py-2 rounded-lg bg-surface-800 border border-surface-700">
          <input type="checkbox" checked={showForks} onChange={e => setShowForks(e.target.checked)} className="rounded" />
          <span className="text-sm text-surface-300">Show forks</span>
        </label>
      </div>

      {/* Stats */}
      {data && (
        <p className="text-xs text-surface-500">
          Showing {data.repos?.length} of {data.total} repositories
        </p>
      )}

      {/* Repo list */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="card p-4 h-32 skeleton" />
          ))}
        </div>
      ) : data?.repos?.length > 0 ? (
        <div className="space-y-3">
          {data.repos.map(repo => (
            <RepositoryCard
              key={repo._id}
              repo={repo}
              editable
              onToggleFeatured={(id, featured) => updateMutation.mutate({ id, featured })}
              onToggleHidden={(id, hidden) => updateMutation.mutate({ id, hidden })}
            />
          ))}
        </div>
      ) : (
        <div className="card p-12 text-center">
          <GitBranch size={40} className="text-surface-700 mx-auto mb-3" />
          <p className="text-surface-400">No repositories found</p>
          <p className="text-xs text-surface-600 mt-1">Try adjusting your filters or sync your GitHub</p>
        </div>
      )}
    </div>
  );
}
