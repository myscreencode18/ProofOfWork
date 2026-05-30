import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, GitBranch, Sparkles, TrendingUp, Shield, ArrowRight, Star, Code, Users } from 'lucide-react';

const features = [
  {
    icon: GitBranch,
    title: 'Smart GitHub Sync',
    desc: 'Auto-analyze your repos for contribution depth, code complexity, and tech stack. No manual entry.'
  },
  {
    icon: Sparkles,
    title: 'AI Project Narratives',
    desc: 'Generate human-readable summaries that explain decisions, not just code. "Built scalable auth using JWT + Redis."'
  },
  {
    icon: TrendingUp,
    title: 'Work Timeline',
    desc: 'Visual timeline of commits, PRs, and features shipped. Show the journey, not just the destination.'
  },
  {
    icon: Shield,
    title: 'Proof Score',
    desc: 'Algorithmic score based on consistency, complexity, originality, and collaboration. Filters real devs.'
  },
  {
    icon: Users,
    title: 'Recruiter View',
    desc: 'Clean dashboard showing top 3 strongest projects, what you\'re actually good at, and hiring signals.'
  },
  {
    icon: Code,
    title: 'Collaboration Insights',
    desc: 'PR discussions, team contributions, and leadership signals extracted from your real work.'
  }
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-surface-950 text-surface-50">
      {/* Nav */}
      <nav className="border-b border-surface-800/60 backdrop-blur bg-surface-950/80 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-500 flex items-center justify-center">
              <Zap size={14} className="text-white" />
            </div>
            <span className="font-bold text-surface-50">ProofWork</span>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/login" className="btn-ghost text-sm">Sign in</Link>
            <Link to="/login" className="btn-primary text-sm">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-4 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-400 text-xs font-medium mb-6">
          <Zap size={11} /> AI-Powered Proof of Work Portfolio
        </div>

        <h1 className="text-5xl sm:text-6xl font-bold text-surface-50 leading-tight mb-6">
          Not "I built X."<br />
          <span className="text-brand-400">Prove it.</span>
        </h1>

        <p className="text-lg text-surface-400 max-w-2xl mx-auto mb-8 leading-relaxed">
          Turn your real GitHub contributions into a living portfolio backed by actual commits, decisions, and impact.
          Not polished lies — verified proof.
        </p>

        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Link to="/login" className="btn-primary px-6 py-2.5 text-base">
            Connect GitHub
            <ArrowRight size={16} />
          </Link>
          <a href="#how-it-works" className="btn-secondary px-6 py-2.5 text-base">See how it works</a>
        </div>

        {/* Stats */}
        <div className="flex items-center justify-center gap-8 mt-12 text-center flex-wrap">
          {[
            { value: '100%', label: 'GitHub verified' },
            { value: 'AI', label: 'Powered narratives' },
            { value: '∞', label: 'Real commits' }
          ].map(({ value, label }) => (
            <div key={label}>
              <p className="text-2xl font-bold text-brand-400">{value}</p>
              <p className="text-xs text-surface-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature grid */}
      <section id="how-it-works" className="max-w-5xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-surface-50">Everything recruiters actually care about</h2>
          <p className="text-surface-400 mt-3">No fluff. Just verified proof of your real technical work.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card p-5 hover:border-surface-700 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-brand-500/15 flex items-center justify-center mb-3">
                <Icon size={17} className="text-brand-400" />
              </div>
              <h3 className="font-semibold text-surface-100 mb-1.5">{title}</h3>
              <p className="text-sm text-surface-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Before / After */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card p-6 border-red-500/20 bg-red-500/5">
            <p className="text-xs font-semibold text-red-400 mb-3">❌ Old Way — Resumes</p>
            <div className="space-y-2">
              {[
                '"I built a full-stack application"',
                '"Led development of microservices"',
                '"Improved performance by 40%"',
                '"Collaborated with cross-functional teams"'
              ].map(text => (
                <div key={text} className="flex items-start gap-2 text-sm text-surface-400">
                  <span className="text-red-500 mt-0.5 flex-shrink-0">×</span> {text}
                </div>
              ))}
            </div>
          </div>
          <div className="card p-6 border-brand-500/20 bg-brand-500/5">
            <p className="text-xs font-semibold text-brand-400 mb-3">✓ ProofWork — Verified</p>
            <div className="space-y-2">
              {[
                '347 commits across 12 repos (verified)',
                'Built auth system — here\'s the exact PRs',
                'Commit complexity score: 87/100',
                'Code review on 23 external PRs'
              ].map(text => (
                <div key={text} className="flex items-start gap-2 text-sm text-surface-300">
                  <span className="text-brand-500 mt-0.5 flex-shrink-0">✓</span> {text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-5xl mx-auto px-4 py-16 text-center">
        <div className="card p-10 border-brand-500/20 bg-gradient-to-br from-brand-500/10 to-transparent">
          <div className="w-12 h-12 rounded-2xl bg-brand-500 flex items-center justify-center mx-auto mb-4">
            <Zap size={22} className="text-white" />
          </div>
          <h2 className="text-3xl font-bold text-surface-50 mb-3">Ready to prove your work?</h2>
          <p className="text-surface-400 mb-6">Connect GitHub and get your Proof Score in 60 seconds.</p>
          <Link to="/login" className="btn-primary px-8 py-3 text-base inline-flex">
            Get Your Proof Score
            <ArrowRight size={16} />
          </Link>
          <p className="text-xs text-surface-600 mt-4">Free forever. No credit card required.</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-surface-800 py-6">
        <div className="max-w-5xl mx-auto px-4 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-brand-500 flex items-center justify-center">
              <Zap size={10} className="text-white" />
            </div>
            <span className="text-sm font-semibold text-surface-400">ProofWork</span>
          </div>
          <p className="text-xs text-surface-600">Built for developers who ship real things.</p>
        </div>
      </footer>
    </div>
  );
}
