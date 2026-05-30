import React from 'react';
import { Link } from 'react-router-dom';
import { Zap } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-surface-800 flex items-center justify-center mx-auto">
          <Zap size={24} className="text-surface-500" />
        </div>
        <div>
          <h1 className="text-5xl font-bold text-surface-700 mb-2">404</h1>
          <p className="text-surface-300 font-semibold">Page not found</p>
          <p className="text-surface-500 text-sm mt-1">This proof doesn't exist.</p>
        </div>
        <div className="flex gap-3 justify-center">
          <Link to="/" className="btn-secondary">Home</Link>
          <Link to="/dashboard" className="btn-primary">Dashboard</Link>
        </div>
      </div>
    </div>
  );
}
