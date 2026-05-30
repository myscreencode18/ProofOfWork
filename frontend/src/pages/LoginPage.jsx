import React from 'react';
import { Zap, GitBranch, Sparkles, Shield, TrendingUp } from 'lucide-react';

const features = [
  { icon: GitBranch, text: 'Auto-sync from GitHub' },
  { icon: Sparkles, text: 'AI-generated project narratives' },
  { icon: TrendingUp, text: 'Proof Score algorithm' },
  { icon: Shield, text: 'Recruiter-verified proof' }
];

export default function LoginPage({ error }) {
  const githubLoginUrl = `${import.meta.env.VITE_API_URL || '/api'}/auth/github`;

  return (
    <div className="min-h-screen bg-surface-950 flex">
      {/* Left panel */}
      <div className="hidden lg:flex w-1/2 bg-surface-900 border-r border-surface-800 flex-col p-12 justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
            <Zap size={16} className="text-white" />
          </div>
          <span className="font-bold text-surface-50">ProofWork</span>
        </div>

        <div className="space-y-6">
          <div>
            <h2 className="text-3xl font-bold text-surface-50 leading-tight">
              Your portfolio,<br />with actual proof.
            </h2>
            <p className="text-surface-400 mt-3 text-lg">
              Not "I built X." But here's the exact commits, decisions, and impact behind X.
            </p>
          </div>
          <div className="space-y-3">
            {features.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-brand-500/15 flex items-center justify-center flex-shrink-0">
                  <Icon size={15} className="text-brand-400" />
                </div>
                <span className="text-surface-300 text-sm">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-surface-600 text-xs">ProofWork — Built for developers who ship</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm space-y-8">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
              <Zap size={16} className="text-white" />
            </div>
            <span className="font-bold text-surface-50">ProofWork</span>
          </div>

          <div>
            <h1 className="text-2xl font-bold text-surface-50">Sign in</h1>
            <p className="text-surface-400 text-sm mt-2">Connect your GitHub to build your proof of work portfolio</p>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              Authentication failed. Please try again.
            </div>
          )}

          <a
            href={githubLoginUrl}
            className="w-full flex items-center justify-center gap-3 px-5 py-3 rounded-xl bg-surface-50 hover:bg-surface-200 text-surface-900 font-semibold transition-all duration-150 active:scale-95"
          >
            <svg viewBox="0 0 24 24" width="20" fill="currentColor">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
            </svg>
            Continue with GitHub
          </a>

          <p className="text-center text-xs text-surface-600">
            By signing in, you agree to our Terms of Service. We only read your public GitHub data.
          </p>
        </div>
      </div>
    </div>
  );
}
