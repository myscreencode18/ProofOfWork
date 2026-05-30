/**
 * Seed script — creates a demo user + repos for local development
 * Usage: node src/scripts/seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Repository = require('../models/Repository');
const Activity = require('../models/Activity');

const DEMO_USERNAME = 'demo_dev';

const demoRepos = [
  {
    name: 'auth-microservice',
    fullName: `${DEMO_USERNAME}/auth-microservice`,
    description: 'JWT-based authentication microservice with Redis session management and OAuth2 support',
    language: 'TypeScript',
    languages: [
      { name: 'TypeScript', bytes: 45000, percentage: 75 },
      { name: 'JavaScript', bytes: 10000, percentage: 17 },
      { name: 'Shell', bytes: 5000, percentage: 8 }
    ],
    topics: ['auth', 'jwt', 'redis', 'microservices', 'typescript'],
    stargazersCount: 124,
    forksCount: 31,
    userCommitCount: 87,
    complexityScore: 88,
    impactScore: 91,
    featured: true,
    aiNarrative: 'Built a production-ready authentication microservice supporting JWT, refresh tokens, and GitHub OAuth2. Implemented Redis-backed session invalidation and rate limiting to prevent credential stuffing attacks.',
    aiKeyDecisions: [
      'Used Redis for session storage to enable instant token revocation',
      'Implemented refresh token rotation to limit exposure window',
      'Chose TypeScript for compile-time safety on security-critical code'
    ],
    aiTechStack: ['TypeScript', 'Redis', 'JWT', 'Express', 'PostgreSQL'],
    aiImpact: 'Reduced auth-related incidents by 90% in production environments using this service.',
    aiLastGenerated: new Date()
  },
  {
    name: 'react-query-builder',
    fullName: `${DEMO_USERNAME}/react-query-builder`,
    description: 'Drag-and-drop SQL query builder component for React with real-time preview',
    language: 'JavaScript',
    languages: [
      { name: 'JavaScript', bytes: 32000, percentage: 80 },
      { name: 'CSS', bytes: 8000, percentage: 20 }
    ],
    topics: ['react', 'sql', 'drag-drop', 'ui-component'],
    stargazersCount: 89,
    forksCount: 14,
    userCommitCount: 63,
    complexityScore: 74,
    impactScore: 77,
    featured: true,
    aiNarrative: 'Developed a React component library for building SQL queries visually through drag-and-drop. Supports complex WHERE clauses, JOINs, and real-time SQL preview with syntax highlighting.',
    aiKeyDecisions: [
      'Used React DnD for accessible drag-and-drop interactions',
      'Built a recursive AST to represent query trees internally',
      'Implemented real-time SQL generation with debounced preview'
    ],
    aiTechStack: ['React', 'TypeScript', 'React DnD', 'SQL Parser'],
    aiImpact: 'Used by 3 production dashboards to let non-technical users query databases safely.',
    aiLastGenerated: new Date()
  },
  {
    name: 'k8s-deploy-action',
    fullName: `${DEMO_USERNAME}/k8s-deploy-action`,
    description: 'GitHub Action for zero-downtime Kubernetes deployments with automatic rollback',
    language: 'TypeScript',
    languages: [
      { name: 'TypeScript', bytes: 18000, percentage: 72 },
      { name: 'YAML', bytes: 7000, percentage: 28 }
    ],
    topics: ['github-actions', 'kubernetes', 'devops', 'ci-cd'],
    stargazersCount: 211,
    forksCount: 58,
    userCommitCount: 42,
    complexityScore: 82,
    impactScore: 88,
    featured: false,
    aiNarrative: 'Created a GitHub Action that automates zero-downtime Kubernetes deployments using rolling updates, health checks, and automatic rollback on failure. Integrates with Slack for deployment notifications.',
    aiKeyDecisions: [
      'Implemented health probe polling to confirm deployment success before completing',
      'Used kubectl rollout undo for atomic rollback on failure detection',
      'Packaged as a composite action to avoid Docker build overhead in CI'
    ],
    aiTechStack: ['TypeScript', 'Kubernetes', 'GitHub Actions', 'Docker'],
    aiImpact: 'Reduced deployment downtime to zero and cut failed deployments reaching users by 95%.',
    aiLastGenerated: new Date()
  },
  {
    name: 'redis-cache-decorator',
    fullName: `${DEMO_USERNAME}/redis-cache-decorator`,
    description: 'TypeScript decorator for automatic Redis caching with TTL and cache invalidation',
    language: 'TypeScript',
    languages: [{ name: 'TypeScript', bytes: 12000, percentage: 100 }],
    topics: ['redis', 'typescript', 'decorators', 'caching'],
    stargazersCount: 47,
    forksCount: 9,
    userCommitCount: 28,
    complexityScore: 68,
    impactScore: 63
  }
];

const generateActivities = (userId, repos) => {
  const activities = [];
  const commitMessages = [
    'feat: add JWT refresh token rotation',
    'fix: resolve race condition in session cleanup',
    'refactor: extract auth middleware to separate module',
    'test: add integration tests for OAuth flow',
    'chore: update dependencies',
    'feat: implement rate limiting with Redis',
    'fix: correct token expiry edge case',
    'docs: update API documentation',
    'feat: add drag-and-drop query builder',
    'perf: optimize SQL AST traversal',
    'fix: handle nested WHERE clauses correctly',
    'feat: implement zero-downtime k8s deployment',
    'chore: add rollback smoke tests',
    'feat: add TypeScript decorator factory',
    'fix: handle Redis connection failure gracefully'
  ];

  for (let i = 0; i < 60; i++) {
    const daysAgo = Math.floor(Math.random() * 90);
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    const repo = repos[Math.floor(Math.random() * repos.length)];

    activities.push({
      userId,
      repositoryId: repo._id,
      repoName: repo.name,
      repoFullName: repo.fullName,
      type: 'commit',
      sha: crypto.randomUUID?.() || Math.random().toString(36).slice(2),
      message: commitMessages[Math.floor(Math.random() * commitMessages.length)],
      additions: Math.floor(Math.random() * 200) + 5,
      deletions: Math.floor(Math.random() * 80),
      filesChanged: Math.floor(Math.random() * 10) + 1,
      date
    });
  }
  return activities;
};

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/proofwork');
  console.log('✅ Connected to MongoDB');

  // Clean up existing demo data
  await User.deleteOne({ username: DEMO_USERNAME });
  const demoUser = await User.create({
    username: DEMO_USERNAME,
    name: 'Alex Chen',
    bio: 'Full-stack engineer. I build infrastructure tooling, React component libraries, and open-source dev tools.',
    location: 'San Francisco, CA',
    company: '@stripe',
    website: 'https://alexchen.dev',
    githubUrl: `https://github.com/${DEMO_USERNAME}`,
    avatar: 'https://avatars.githubusercontent.com/u/583231?v=4',
    isPublic: true,
    syncStatus: 'idle',
    lastSyncedAt: new Date(),
    stats: {
      totalCommits: 847,
      totalRepos: 23,
      totalStars: 471,
      languages: [
        { name: 'TypeScript', percentage: 52, bytes: 115000 },
        { name: 'JavaScript', percentage: 28, bytes: 62000 },
        { name: 'Python', percentage: 12, bytes: 26000 },
        { name: 'Shell', percentage: 5, bytes: 11000 },
        { name: 'YAML', percentage: 3, bytes: 7000 }
      ]
    },
    proofScore: {
      overall: 84,
      consistency: 88,
      complexity: 85,
      collaboration: 79,
      originality: 83,
      lastCalculated: new Date()
    }
  });
  console.log(`✅ Created demo user: @${DEMO_USERNAME}`);

  // Remove old demo repos
  await Repository.deleteMany({ userId: demoUser._id });
  await Activity.deleteMany({ userId: demoUser._id });

  const createdRepos = [];
  for (let i = 0; i < demoRepos.length; i++) {
    const repo = await Repository.create({
      userId: demoUser._id,
      githubId: 100000 + i,
      ...demoRepos[i],
      url: `https://github.com/${demoRepos[i].fullName}`,
      isFork: false,
      displayOrder: i,
      lastSyncedAt: new Date()
    });
    createdRepos.push(repo);
    console.log(`✅ Created repo: ${repo.name}`);
  }

  const activities = generateActivities(demoUser._id, createdRepos);
  await Activity.insertMany(activities);
  console.log(`✅ Inserted ${activities.length} activity records`);

  console.log('\n🎉 Seed complete!');
  console.log(`🌐 View portfolio at: http://localhost:3000/u/${DEMO_USERNAME}`);
  console.log(`🔍 Recruiter view at: http://localhost:3000/u/${DEMO_USERNAME}/recruiter`);

  await mongoose.disconnect();
}

seed().catch(err => { console.error('Seed failed:', err); process.exit(1); });
