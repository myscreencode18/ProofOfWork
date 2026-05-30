import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { GitCommit, GitPullRequest, AlertCircle, Clock } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import useAuthStore from '../store/authStore';
import { portfolioAPI } from '../services/api';

const typeConfig = {
  commit: { icon: GitCommit, color: 'text-brand-400', bg: 'bg-brand-500/15', label: 'Commit' },
  pull_request: { icon: GitPullRequest, color: 'text-blue-400', bg: 'bg-blue-500/15', label: 'Pull Request' },
  issue: { icon: AlertCircle, color: 'text-orange-400', bg: 'bg-orange-500/15', label: 'Issue' }
};

const ActivityItem = ({ activity }) => {
  const cfg = typeConfig[activity.type] || typeConfig.commit;
  const Icon = cfg.icon;

  return (
    <div className="flex gap-3 group">
      <div className="flex flex-col items-center flex-shrink-0">
        <div className={`w-8 h-8 rounded-full ${cfg.bg} flex items-center justify-center flex-shrink-0`}>
          <Icon size={14} className={cfg.color} />
        </div>
        <div className="w-px flex-1 bg-surface-800 mt-2" />
      </div>
      <div className="pb-5 min-w-0 flex-1">
        <div className="card p-3 group-hover:border-surface-700 transition-colors">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm text-surface-200 font-medium truncate">
                {activity.message || activity.prTitle || activity.issueTitle || 'Activity'}
              </p>
              <p className="text-xs text-surface-500 mt-0.5">{activity.repoName}</p>
            </div>
            <span className="text-xs text-surface-600 flex-shrink-0 flex items-center gap-1">
              <Clock size={10} />
              {formatDistanceToNow(new Date(activity.date), { addSuffix: true })}
            </span>
          </div>
          {(activity.additions > 0 || activity.deletions > 0) && (
            <div className="flex items-center gap-3 mt-2 text-xs">
              <span className="text-green-400">+{activity.additions}</span>
              <span className="text-red-400">-{activity.deletions}</span>
              {activity.filesChanged > 0 && (
                <span className="text-surface-500">{activity.filesChanged} file{activity.filesChanged !== 1 ? 's' : ''}</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default function TimelinePage() {
  const { user } = useAuthStore();

  const { data, isLoading } = useQuery({
    queryKey: ['timeline', user?.username],
    queryFn: () => portfolioAPI.getTimeline(user?.username, { limit: 50 }).then(r => r.data),
    enabled: !!user?.username
  });

  // Group by date
  const grouped = {};
  data?.activities?.forEach(act => {
    const day = format(new Date(act.date), 'yyyy-MM-dd');
    if (!grouped[day]) grouped[day] = [];
    grouped[day].push(act);
  });

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-surface-50">Work Timeline</h1>
        <p className="text-surface-400 text-sm mt-1">A chronological proof of your contributions</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(8)].map((_, i) => <div key={i} className="h-16 skeleton rounded-lg" />)}
        </div>
      ) : Object.entries(grouped).length > 0 ? (
        <div>
          {Object.entries(grouped).sort(([a], [b]) => b.localeCompare(a)).map(([date, activities]) => (
            <div key={date} className="mb-6">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xs font-semibold text-surface-400 bg-surface-800 px-2 py-1 rounded">
                  {format(new Date(date), 'EEEE, MMMM d, yyyy')}
                </span>
                <div className="flex-1 h-px bg-surface-800" />
                <span className="text-xs text-surface-600">{activities.length} activities</span>
              </div>
              <div>
                {activities.map(act => (
                  <ActivityItem key={act._id} activity={act} />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card p-12 text-center">
          <Clock size={40} className="text-surface-700 mx-auto mb-3" />
          <p className="text-surface-400">No timeline data yet</p>
          <p className="text-xs text-surface-600 mt-1">Sync your GitHub to populate your timeline</p>
        </div>
      )}
    </div>
  );
}
