import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Save, User, Globe, Lock } from 'lucide-react';
import useAuthStore from '../store/authStore';
import { usersAPI } from '../services/api';

export default function SettingsPage() {
  const { user, updateUser } = useAuthStore();
  const [form, setForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    location: user?.location || '',
    website: user?.website || '',
    company: user?.company || '',
    isPublic: user?.isPublic ?? true
  });
  const [saved, setSaved] = useState(false);

  const mutation = useMutation({
    mutationFn: (data) => usersAPI.updateMe(data),
    onSuccess: (res) => {
      updateUser(res.data.user);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate(form);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-surface-50">Settings</h1>
        <p className="text-surface-400 text-sm mt-1">Manage your profile and portfolio preferences</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Profile */}
        <div className="card p-5 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <User size={16} className="text-surface-400" />
            <h2 className="text-sm font-semibold text-surface-200">Profile Information</h2>
          </div>

          <div className="flex items-center gap-4">
            <img src={user?.avatar} alt="avatar" className="w-16 h-16 rounded-full ring-2 ring-surface-700" />
            <div>
              <p className="text-sm font-medium text-surface-200">@{user?.username}</p>
              <p className="text-xs text-surface-500">GitHub avatar is synced automatically</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-surface-400 mb-1 block">Display Name</label>
              <input className="input" name="name" value={form.name} onChange={handleChange} placeholder="Your full name" />
            </div>
            <div>
              <label className="text-xs text-surface-400 mb-1 block">Company</label>
              <input className="input" name="company" value={form.company} onChange={handleChange} placeholder="Company or school" />
            </div>
            <div>
              <label className="text-xs text-surface-400 mb-1 block">Location</label>
              <input className="input" name="location" value={form.location} onChange={handleChange} placeholder="City, Country" />
            </div>
            <div>
              <label className="text-xs text-surface-400 mb-1 block">Website</label>
              <input className="input" name="website" value={form.website} onChange={handleChange} placeholder="https://yoursite.com" />
            </div>
          </div>

          <div>
            <label className="text-xs text-surface-400 mb-1 block">Bio</label>
            <textarea
              className="input resize-none"
              name="bio"
              value={form.bio}
              onChange={handleChange}
              rows={3}
              placeholder="Brief description about yourself..."
              maxLength={500}
            />
            <p className="text-xs text-surface-600 mt-1">{form.bio.length}/500</p>
          </div>
        </div>

        {/* Privacy */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Globe size={16} className="text-surface-400" />
            <h2 className="text-sm font-semibold text-surface-200">Privacy</h2>
          </div>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              name="isPublic"
              checked={form.isPublic}
              onChange={handleChange}
              className="mt-0.5 w-4 h-4 accent-brand-500"
            />
            <div>
              <span className="text-sm text-surface-200 font-medium">Public Portfolio</span>
              <p className="text-xs text-surface-500 mt-0.5">
                Allow anyone to view your portfolio at proofwork.io/u/{user?.username}
              </p>
            </div>
          </label>
        </div>

        {/* GitHub Info */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Lock size={16} className="text-surface-400" />
            <h2 className="text-sm font-semibold text-surface-200">GitHub Connection</h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-surface-800 flex items-center justify-center">
              <svg viewBox="0 0 24 24" width="18" fill="currentColor" className="text-surface-300">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-surface-200">Connected as <span className="font-semibold">@{user?.username}</span></p>
              <p className="text-xs text-surface-500">{user?.githubUrl}</p>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={mutation.isPending}
          className="btn-primary"
        >
          <Save size={14} />
          {mutation.isPending ? 'Saving...' : saved ? '✓ Saved!' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
