import axios from 'axios';
import useAuthStore from '../store/authStore';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 30000
});

// Request interceptor - attach token
api.interceptors.request.use(config => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor - handle 401
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const authAPI = {
  getMe: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
  githubLoginUrl: () => `${import.meta.env.VITE_API_URL || '/api'}/auth/github`
};

// GitHub
export const githubAPI = {
  sync: () => api.post('/github/sync'),
  syncStatus: () => api.get('/github/sync/status'),
  getRepos: (params) => api.get('/github/repos', { params }),
  getRepo: (id) => api.get(`/github/repos/${id}`),
  updateRepo: (id, data) => api.patch(`/github/repos/${id}`, data),
  generateNarrative: (id) => api.post(`/github/repos/${id}/generate-narrative`)
};

// Portfolio
export const portfolioAPI = {
  getUser: (username) => api.get(`/portfolio/${username}`),
  getRepos: (username) => api.get(`/portfolio/${username}/repos`),
  getTimeline: (username, params) => api.get(`/portfolio/${username}/timeline`, { params }),
  getStats: (username) => api.get(`/portfolio/${username}/stats`)
};

// Analytics
export const analyticsAPI = {
  heatmap: (year) => api.get('/analytics/contribution-heatmap', { params: { year } }),
  languages: () => api.get('/analytics/language-breakdown'),
  commitFrequency: () => api.get('/analytics/commit-frequency')
};

// Recruiter
export const recruiterAPI = {
  getInsights: (username) => api.get(`/recruiter/${username}/insights`),
  leaderboard: (params) => api.get('/recruiter/leaderboard', { params })
};

// Users
export const usersAPI = {
  updateMe: (data) => api.patch('/users/me', data),
  search: (q) => api.get('/users/search', { params: { q } })
};

export default api;
