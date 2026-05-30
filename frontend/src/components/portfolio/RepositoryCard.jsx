import React, { useState } from 'react';
import { Star, GitFork, Code, Sparkles, ChevronDown, ChevronUp, ExternalLink, Loader2 } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { githubAPI } from '../../services/api';

const LANGUAGE_COLORS = {
  JavaScript: '#f7df1e', TypeScript: '#3178c6', Python: '#3572a5',
  Rust: '#dea584', Go: '#00add8', Java: '#b07219', Ruby: '#701516',
  PHP: '#4f5d95', C: '#555555', 'C++': '#f34b7d', 'C#': '#178600',
  HTML: '#e34c26', CSS: '#563d7c', Swift: '#fa7343', Kotlin: '#f18e33',
  Dart: '#00b4ab', Vue: '#41b883', Svelte: '#ff3e00', Shell: '#89e051'
};

export default function RepositoryCard({ repo, editable = false, onToggleFeatured, onToggleHidden }) {
  const [expanded, setExpanded] = useState(false);
  const qc = useQueryClient();

  const narrativeMutation = useMutation({
    mutationFn: () => githubAPI.generateNarrative(repo._id),
    onSuccess: () => qc.invalidateQueries(['repos'])
  });

  const langColor = LANGUAGE_COLORS[repo.language] || '#6b7280';

  return (
    <div className={`card overflow-hidden transition-all duration-200 ${repo.featured ? 'ring-1 ring-brand-500/30' : ''}`}>
      {/* Header */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              {repo.featured && (
                <span className="badge-green text-[10px] px-1.5 py-0.5">⭐ Featured</span>
              )}
              {repo.isFork && <span className="badge-gray text-[10px]">Fork</span>}
              {repo.isArchived && <span className="badge-gray text-[10px]">Archived</span>}
            </div>
            <h3 className="font-semibold text-surface-100 truncate mt-1">
              <a href={repo.url} target="_blank" rel="noopener noreferrer"
                className="hover:text-brand-400 transition-colors flex items-center gap-1.5">
                {repo.name}
                <ExternalLink size={12} className="opacity-0 group-hover:opacity-100" />
              </a>
            </h3>
            {repo.description && (
              <p className="text-sm text-surface-400 mt-0.5 line-clamp-2">{repo.description}</p>
            )}
          </div>

          {/* Scores */}
          <div className="flex flex-col items-end gap-1 flex-shrink-0">
            <div className="flex items-center gap-1">
              <div className="text-right">
                <div className="text-xs text-surface-500">Impact</div>
                <div className="text-sm font-bold text-brand-400">{repo.impactScore}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-4 mt-3 text-xs text-surface-500">
          {repo.language && (
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: langColor }} />
              <span>{repo.language}</span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Star size={11} />
            <span>{repo.stargazersCount}</span>
          </div>
          <div className="flex items-center gap-1">
            <GitFork size={11} />
            <span>{repo.forksCount}</span>
          </div>
          <div className="flex items-center gap-1">
            <Code size={11} />
            <span>{repo.userCommitCount} commits</span>
          </div>
        </div>

        {/* Topics */}
        {repo.topics?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {repo.topics.slice(0, 4).map(topic => (
              <span key={topic} className="badge-blue text-[10px] px-1.5">{topic}</span>
            ))}
          </div>
        )}
      </div>

      {/* AI Narrative */}
      {repo.aiNarrative && (
        <div className="border-t border-surface-800">
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-medium text-surface-400 hover:text-surface-200 hover:bg-surface-800/50 transition-colors"
          >
            <div className="flex items-center gap-1.5">
              <Sparkles size={12} className="text-brand-400" />
              AI Narrative
            </div>
            {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>

          {expanded && (
            <div className="px-4 pb-4 space-y-3">
              <p className="text-sm text-surface-300 leading-relaxed">{repo.aiNarrative}</p>

              {repo.aiImpact && (
                <div className="flex gap-2 p-2.5 rounded-lg bg-brand-500/10 border border-brand-500/20">
                  <span className="text-xs text-brand-400">💡</span>
                  <p className="text-xs text-brand-300">{repo.aiImpact}</p>
                </div>
              )}

              {repo.aiKeyDecisions?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-surface-400 mb-1.5">Key Decisions</p>
                  <ul className="space-y-1">
                    {repo.aiKeyDecisions.map((d, i) => (
                      <li key={i} className="text-xs text-surface-300 flex gap-2">
                        <span className="text-brand-500">→</span> {d}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {repo.aiTechStack?.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {repo.aiTechStack.map(tech => (
                    <span key={tech} className="badge-purple text-[10px]">{tech}</span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Actions for editable view */}
      {editable && (
        <div className="border-t border-surface-800 px-4 py-2.5 flex items-center gap-2">
          {!repo.aiNarrative && (
            <button
              onClick={() => narrativeMutation.mutate()}
              disabled={narrativeMutation.isPending}
              className="flex items-center gap-1.5 text-xs text-surface-400 hover:text-brand-400 transition-colors disabled:opacity-50"
            >
              {narrativeMutation.isPending
                ? <><Loader2 size={11} className="animate-spin" /> Generating...</>
                : <><Sparkles size={11} /> Generate AI Narrative</>
              }
            </button>
          )}
          <div className="flex items-center gap-2 ml-auto">
            <button
              onClick={() => onToggleFeatured?.(repo._id, !repo.featured)}
              className={`text-xs px-2 py-1 rounded transition-colors ${repo.featured ? 'text-brand-400 hover:text-surface-400' : 'text-surface-500 hover:text-brand-400'}`}
            >
              {repo.featured ? '★ Featured' : '☆ Feature'}
            </button>
            <button
              onClick={() => onToggleHidden?.(repo._id, !repo.hidden)}
              className="text-xs text-surface-500 hover:text-surface-300 px-2 py-1 rounded transition-colors"
            >
              {repo.hidden ? 'Show' : 'Hide'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
