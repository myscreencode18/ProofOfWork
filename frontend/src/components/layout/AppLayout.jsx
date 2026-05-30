import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, GitBranch, Clock, BarChart3, Settings,
  LogOut, Menu, X, ExternalLink, RefreshCw, Zap
} from 'lucide-react';
import useAuthStore from '../../store/authStore';
import { githubAPI } from '../../services/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/repositories', icon: GitBranch, label: 'Repositories' },
  { to: '/timeline', icon: Clock, label: 'Timeline' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/settings', icon: Settings, label: 'Settings' }
];

export default function AppLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const qc = useQueryClient();

  const { data: syncStatus } = useQuery({
    queryKey: ['syncStatus'],
    queryFn: () => githubAPI.syncStatus().then(r => r.data),
    refetchInterval: (data) => data?.syncStatus === 'syncing' ? 3000 : false
  });

  const syncMutation = useMutation({
    mutationFn: () => githubAPI.sync(),
    onSuccess: () => {
      qc.invalidateQueries(['syncStatus']);
      // Poll until done
      const interval = setInterval(async () => {
        const { data } = await githubAPI.syncStatus();
        if (data.syncStatus !== 'syncing') {
          clearInterval(interval);
          qc.invalidateQueries();
        }
      }, 3000);
    }
  });

  const isSyncing = syncStatus?.syncStatus === 'syncing';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const Sidebar = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-5 border-b border-surface-800">
        <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
          <Zap size={16} className="text-white" />
        </div>
        <span className="font-bold text-surface-50 tracking-tight">ProofWork</span>
      </div>

      {/* User info */}
      <div className="px-3 py-4 border-b border-surface-800">
        <div className="flex items-center gap-3">
          <img
            src={user?.avatar || `https://avatars.dicebear.com/api/identicon/${user?.username}.svg`}
            alt="avatar"
            className="w-9 h-9 rounded-full ring-2 ring-surface-700"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-surface-100 truncate">{user?.name || user?.username}</p>
            <p className="text-xs text-surface-500 truncate">@{user?.username}</p>
          </div>
        </div>

        {/* Proof Score pill */}
        {user?.proofScore?.overall > 0 && (
          <div className="mt-3 flex items-center justify-between px-3 py-2 rounded-lg bg-brand-500/10 border border-brand-500/20">
            <span className="text-xs text-brand-400 font-medium">Proof Score</span>
            <span className="text-sm font-bold text-brand-400">{user.proofScore.overall}</span>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-0.5">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-brand-500/15 text-brand-400 border border-brand-500/20'
                  : 'text-surface-400 hover:text-surface-100 hover:bg-surface-800'
              }`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Actions */}
      <div className="px-2 py-3 border-t border-surface-800 space-y-1">
        <button
          onClick={() => syncMutation.mutate()}
          disabled={isSyncing}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-surface-400 hover:text-surface-100 hover:bg-surface-800 transition-all disabled:opacity-50"
        >
          <RefreshCw size={16} className={isSyncing ? 'animate-spin' : ''} />
          {isSyncing ? 'Syncing...' : 'Sync GitHub'}
        </button>

        <a
          href={`/u/${user?.username}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-surface-400 hover:text-surface-100 hover:bg-surface-800 transition-all"
        >
          <ExternalLink size={16} />
          View Portfolio
        </a>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-surface-400 hover:text-red-400 hover:bg-red-400/10 transition-all"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-surface-950 overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-60 bg-surface-900 border-r border-surface-800 flex-col flex-shrink-0">
        <Sidebar />
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-64 bg-surface-900 border-r border-surface-800 flex flex-col">
            <button onClick={() => setSidebarOpen(false)} className="absolute top-3 right-3 p-1 rounded text-surface-400 hover:text-surface-100">
              <X size={18} />
            </button>
            <Sidebar />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile header */}
        <header className="md:hidden flex items-center gap-3 px-4 py-3 border-b border-surface-800 bg-surface-900">
          <button onClick={() => setSidebarOpen(true)} className="p-1.5 rounded text-surface-400">
            <Menu size={18} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-brand-500 flex items-center justify-center">
              <Zap size={12} className="text-white" />
            </div>
            <span className="font-bold text-sm text-surface-50">ProofWork</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-6xl mx-auto px-4 py-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
