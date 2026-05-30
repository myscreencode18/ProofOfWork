import React from 'react';

const LANGUAGE_COLORS = {
  JavaScript: '#f7df1e',
  TypeScript: '#3178c6',
  Python: '#3572a5',
  Rust: '#dea584',
  Go: '#00add8',
  Java: '#b07219',
  Ruby: '#701516',
  PHP: '#4f5d95',
  C: '#555555',
  'C++': '#f34b7d',
  'C#': '#178600',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Swift: '#fa7343',
  Kotlin: '#f18e33',
  Dart: '#00b4ab',
  Vue: '#41b883',
  Svelte: '#ff3e00',
  Shell: '#89e051',
  YAML: '#cb171e',
  Dockerfile: '#384d54'
};

export default function LanguageBadge({ language, showDot = true, className = '' }) {
  if (!language) return null;
  const color = LANGUAGE_COLORS[language] || '#6b7280';

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs text-surface-400 ${className}`}>
      {showDot && (
        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
      )}
      {language}
    </span>
  );
}
