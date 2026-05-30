import React from 'react';

const SCORE_COLORS = {
  excellent: '#22c55e',
  good: '#3b82f6',
  average: '#f97316',
  poor: '#ef4444'
};

const getColor = (score) => {
  if (score >= 80) return SCORE_COLORS.excellent;
  if (score >= 60) return SCORE_COLORS.good;
  if (score >= 40) return SCORE_COLORS.average;
  return SCORE_COLORS.poor;
};

const getLabel = (score) => {
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Average';
  return 'Building';
};

export function ProofScoreRing({ score = 0, size = 120, showLabel = true, className = '' }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = getColor(score);

  return (
    <div className={`flex flex-col items-center gap-1 ${className}`}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg viewBox="0 0 100 100" width={size} height={size} className="rotate-[-90deg]">
          {/* Background ring */}
          <circle cx="50" cy="50" r={radius} fill="none" stroke="#27272a" strokeWidth="8" />
          {/* Score ring */}
          <circle
            cx="50" cy="50" r={radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1.5s ease-out' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-surface-50" style={{ color }}>{score}</span>
        </div>
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-surface-400">{getLabel(score)}</span>
      )}
    </div>
  );
}

export function ProofScoreBreakdown({ proofScore }) {
  const metrics = [
    { key: 'consistency', label: 'Consistency', desc: 'Commit streaks & regularity' },
    { key: 'complexity', label: 'Complexity', desc: 'Tech depth & variety' },
    { key: 'collaboration', label: 'Collaboration', desc: 'PRs, stars, community' },
    { key: 'originality', label: 'Originality', desc: 'Original vs forked work' }
  ];

  return (
    <div className="space-y-3">
      {metrics.map(({ key, label, desc }) => {
        const value = proofScore?.[key] || 0;
        const color = getColor(value);
        return (
          <div key={key}>
            <div className="flex justify-between items-center mb-1">
              <div>
                <span className="text-sm font-medium text-surface-200">{label}</span>
                <p className="text-xs text-surface-500">{desc}</p>
              </div>
              <span className="text-sm font-bold" style={{ color }}>{value}</span>
            </div>
            <div className="h-1.5 rounded-full bg-surface-800 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{ width: `${value}%`, backgroundColor: color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
