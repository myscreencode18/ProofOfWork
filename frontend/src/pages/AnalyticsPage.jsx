import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { analyticsAPI } from '../services/api';
import useAuthStore from '../store/authStore';

const LANG_COLORS = ['#22c55e', '#3b82f6', '#8b5cf6', '#f97316', '#ef4444', '#eab308', '#06b6d4', '#84cc16'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-800 border border-surface-700 rounded-lg px-3 py-2 text-xs">
      <p className="text-surface-300">{label}</p>
      <p className="text-brand-400 font-semibold">{payload[0].value} commits</p>
    </div>
  );
};

export default function AnalyticsPage() {
  const { user } = useAuthStore();

  const { data: langData } = useQuery({
    queryKey: ['lang-breakdown'],
    queryFn: () => analyticsAPI.languages().then(r => r.data)
  });

  const { data: heatmapData } = useQuery({
    queryKey: ['heatmap', new Date().getFullYear()],
    queryFn: () => analyticsAPI.heatmap(new Date().getFullYear()).then(r => r.data)
  });

  // Build contribution heatmap grid (GitHub style)
  const buildHeatmap = () => {
    if (!heatmapData?.heatmap) return [];
    const weeks = [];
    const today = new Date();
    const start = new Date(today);
    start.setDate(today.getDate() - 364);

    let week = [];
    let d = new Date(start);
    while (d <= today) {
      const key = d.toISOString().split('T')[0];
      const count = heatmapData.heatmap[key] || 0;
      week.push({ date: key, count });
      if (d.getDay() === 6) { weeks.push(week); week = []; }
      d.setDate(d.getDate() + 1);
    }
    if (week.length > 0) weeks.push(week);
    return weeks;
  };

  const getHeatColor = (count) => {
    if (count === 0) return '#1c1c1f';
    if (count <= 2) return '#166534';
    if (count <= 5) return '#16a34a';
    if (count <= 10) return '#22c55e';
    return '#4ade80';
  };

  const weeks = buildHeatmap();
  const totalContributions = Object.values(heatmapData?.heatmap || {}).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-surface-50">Analytics</h1>
        <p className="text-surface-400 text-sm mt-1">Deep dive into your coding patterns and contribution history</p>
      </div>

      {/* Contribution Heatmap */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-surface-200">Contribution Activity</h2>
          <span className="text-xs text-surface-500">{totalContributions} contributions this year</span>
        </div>
        <div className="overflow-x-auto">
          <div className="flex gap-0.5 min-w-max">
            {weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-0.5">
                {week.map((day, di) => (
                  <div
                    key={di}
                    title={`${day.date}: ${day.count} commits`}
                    className="w-3 h-3 rounded-sm cursor-pointer transition-all hover:ring-1 hover:ring-brand-400"
                    style={{ backgroundColor: getHeatColor(day.count) }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-1.5 mt-3">
          <span className="text-xs text-surface-500">Less</span>
          {[0, 2, 5, 10, 15].map(v => (
            <div key={v} className="w-3 h-3 rounded-sm" style={{ backgroundColor: getHeatColor(v) }} />
          ))}
          <span className="text-xs text-surface-500">More</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Language Breakdown */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-surface-200 mb-4">Language Breakdown</h2>
          {langData?.breakdown?.length > 0 ? (
            <div className="flex gap-4 items-center">
              <PieChart width={140} height={140}>
                <Pie data={langData.breakdown} cx={65} cy={65} innerRadius={40} outerRadius={65} dataKey="percentage" strokeWidth={0}>
                  {langData.breakdown.map((_, i) => (
                    <Cell key={i} fill={LANG_COLORS[i % LANG_COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
              <div className="flex-1 space-y-2">
                {langData.breakdown.slice(0, 6).map((lang, i) => (
                  <div key={lang.name} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: LANG_COLORS[i % LANG_COLORS.length] }} />
                    <span className="text-xs text-surface-300 flex-1">{lang.name}</span>
                    <span className="text-xs text-surface-500">{lang.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-32 flex items-center justify-center text-surface-500 text-sm">No language data yet</div>
          )}
        </div>

        {/* Proof Score breakdown */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-surface-200 mb-4">Score Dimensions</h2>
          {user?.proofScore ? (
            <ResponsiveContainer width="100%" height={160}>
              <BarChart
                data={[
                  { name: 'Consistency', value: user.proofScore.consistency || 0 },
                  { name: 'Complexity', value: user.proofScore.complexity || 0 },
                  { name: 'Collab', value: user.proofScore.collaboration || 0 },
                  { name: 'Originality', value: user.proofScore.originality || 0 }
                ]}
                margin={{ top: 0, right: 0, left: -30, bottom: 0 }}
              >
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#71717a' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#71717a' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-32 flex items-center justify-center text-surface-500 text-sm">Sync GitHub to see your scores</div>
          )}
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Commits', value: user?.stats?.totalCommits || 0 },
          { label: 'Repositories', value: user?.stats?.totalRepos || 0 },
          { label: 'Total Stars', value: user?.stats?.totalStars || 0 },
          { label: 'Languages', value: user?.stats?.languages?.length || 0 }
        ].map(stat => (
          <div key={stat.label} className="card p-4 text-center">
            <p className="text-2xl font-bold text-surface-50">{stat.value.toLocaleString()}</p>
            <p className="text-xs text-surface-500 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
